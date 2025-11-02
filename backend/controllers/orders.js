const { Ticket, Showtime, Movie } = require('../models');

// @desc    Alias: Tạo đơn hàng từ yêu cầu OrderRequest
// @route   POST /api/orders/create-order
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { userId, orderDetails: orderDetailsList } = req.body;

    if (!userId || !Array.isArray(orderDetailsList) || orderDetailsList.length === 0) {
      return res.status(400).json({ message: 'Thiếu dữ liệu tạo đơn hàng' });
    }

    // Xác thực chủ thể
    if (!req.user || String(req.user.id) !== String(userId)) {
      return res.status(403).json({ message: 'Không có quyền tạo đơn cho người dùng này' });
    }

    const primary = orderDetailsList[0];
    const tickets = primary.ticketRequests || [];
    const extras = primary.extras || [];

    if (!Array.isArray(tickets) || tickets.length === 0) {
      return res.status(400).json({ message: 'Vui lòng cung cấp danh sách vé' });
    }

    // Hiện tại hỗ trợ tạo 1 ticket đầu tiên cho đơn
    const { showtimeId, seatId } = tickets[0];
    const showtime = await Showtime.findByPk(showtimeId, { include: [{ model: Movie }] });
    if (!showtime) {
      return res.status(404).json({ message: 'Không tìm thấy lịch chiếu' });
    }

    // Kiểm tra ghế
    const [rowStr, colStr] = String(seatId).split('-');
    const row = parseInt(rowStr);
    const col = parseInt(colStr);
    const seatsGrid = Array.isArray(showtime.availableSeats) ? showtime.availableSeats : [];

    if (!seatsGrid[row] || !seatsGrid[row][col] || seatsGrid[row][col] === 'booked') {
      return res.status(400).json({ message: 'Ghế đã được đặt hoặc không hợp lệ' });
    }

    const ticketSeats = [`${row}-${col}`];
    const totalPrice = Number(showtime.price) * ticketSeats.length;

    const ticket = await Ticket.create({
      userId: req.user.id,
      showtimeId: Number(showtimeId),
      movieId: Number(showtime.Movie.id),
      seats: ticketSeats,
      totalPrice,
      paymentMethod: 'momo' // mặc định
    });

    // Cập nhật ghế đã đặt
    seatsGrid[row][col] = 'booked';
    await Showtime.update({ availableSeats: seatsGrid }, { where: { id: showtimeId } });

    return res.status(201).json({
      orderId: String(ticket.id),
      totalAmount: Math.round(totalPrice),
      status: 'pending'
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};