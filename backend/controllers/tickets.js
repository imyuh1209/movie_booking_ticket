const { Ticket, Showtime, User, Movie } = require('../models');

// @desc    Đặt vé mới
// @route   POST /api/tickets
// @access  Private
exports.bookTicket = async (req, res) => {
  try {
    const { showtime: showtimeId, seats, paymentMethod } = req.body;

    // Kiểm tra lịch chiếu tồn tại
    const showtime = await Showtime.findByPk(showtimeId, { include: [{ model: Movie }] });
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu'
      });
    }

    // Kiểm tra ghế có sẵn không
    const availableSeats = showtime.availableSeats;
    let isAvailable = true;
    let unavailableSeats = [];

    seats.forEach(seat => {
      const [row, col] = seat.split('-');
      const rowIndex = parseInt(row);
      const colIndex = parseInt(col);
      
      if (rowIndex >= 0 && rowIndex < availableSeats.length && 
          colIndex >= 0 && colIndex < availableSeats[rowIndex].length) {
        if (availableSeats[rowIndex][colIndex] === 'booked') {
          isAvailable = false;
          unavailableSeats.push(seat);
        }
      } else {
        isAvailable = false;
        unavailableSeats.push(seat);
      }
    });

    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Một số ghế đã được đặt hoặc không tồn tại',
        unavailableSeats
      });
    }

    // Tính tổng giá vé
    const totalPrice = showtime.price * seats.length;

    // Tạo vé mới
    const ticket = await Ticket.create({
      userId: req.user.id,
      showtimeId: showtimeId,
      movieId: showtime.Movie.id,
      seats,
      totalPrice,
      paymentMethod
    });

    // Cập nhật trạng thái ghế
    const updatedSeats = [...availableSeats];
    
    seats.forEach(seat => {
      const [row, col] = seat.split('-');
      const rowIndex = parseInt(row);
      const colIndex = parseInt(col);
      
      updatedSeats[rowIndex][colIndex] = 'booked';
    });

    await Showtime.update({ availableSeats: updatedSeats }, { where: { id: showtimeId } });

    res.status(201).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy tất cả vé của người dùng hiện tại
// @route   GET /api/tickets/mytickets
// @access  Private
exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { userId: req.user.id },
      include: [{
        model: Showtime,
        attributes: ['startTime', 'endTime', 'theaterName', 'theaterAddress', 'theaterRoom', 'price'],
        include: [{ model: Movie, attributes: ['title', 'poster', 'duration'] }]
      }],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy chi tiết vé theo ID
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [{
        model: Showtime,
        attributes: ['startTime', 'endTime', 'theaterName', 'theaterAddress', 'theaterRoom', 'price'],
        include: [{ model: Movie, attributes: ['title', 'poster', 'duration'] }]
      }]
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra quyền truy cập
    if (ticket.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền truy cập vào vé này'
      });
    }

    res.status(200).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Cập nhật trạng thái thanh toán vé
// @route   PUT /api/tickets/:id/payment
// @access  Private
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!paymentStatus) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp trạng thái thanh toán'
      });
    }

    const ticket = await Ticket.findByPk(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra quyền truy cập
    if (ticket.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền cập nhật vé này'
      });
    }

    ticket.paymentStatus = paymentStatus;
    
    // Nếu thanh toán thành công, tạo mã QR
    if (paymentStatus === 'completed') {
      ticket.qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket.bookingCode}`;
    }

    await ticket.save();

    res.status(200).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Hủy vé
// @route   DELETE /api/tickets/:id
// @access  Private
exports.cancelTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra quyền truy cập
    if (ticket.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền hủy vé này'
      });
    }

    // Kiểm tra thời gian (chỉ cho phép hủy trước khi phim chiếu)
    const showtime = await Showtime.findByPk(ticket.showtimeId);
    const now = new Date();
    
    if (now >= showtime.startTime) {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy vé sau khi phim đã bắt đầu chiếu'
      });
    }

    // Cập nhật lại trạng thái ghế
    const availableSeats = [...showtime.availableSeats];
    
    ticket.seats.forEach(seat => {
      const [row, col] = seat.split('-');
      const rowIndex = parseInt(row);
      const colIndex = parseInt(col);
      
      if (rowIndex >= 0 && rowIndex < availableSeats.length && 
          colIndex >= 0 && colIndex < availableSeats[rowIndex].length) {
        availableSeats[rowIndex][colIndex] = 'available';
      }
    });

    await Showtime.update({ availableSeats }, { where: { id: ticket.showtimeId } });

    // Xóa vé
    await ticket.destroy();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy tất cả vé (chỉ admin)
// @route   GET /api/tickets
// @access  Private/Admin
exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      include: [
        { model: User, attributes: ['name', 'email'] },
        { model: Showtime, attributes: ['startTime', 'endTime', 'theaterName', 'theaterRoom'], include: [{ model: Movie, attributes: ['title'] }] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};