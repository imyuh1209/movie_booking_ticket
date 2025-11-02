const { Showtime, Movie } = require('../models');

// @desc    Lấy tất cả lịch chiếu
// @route   GET /api/showtimes
// @access  Public
exports.getShowtimes = async (req, res) => {
  try {
    const showtimes = await Showtime.findAll({
      include: [{ model: Movie, attributes: ['title', 'poster', 'duration'] }]
    });

    res.status(200).json({
      success: true,
      count: showtimes.length,
      data: showtimes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy lịch chiếu theo ID
// @route   GET /api/showtimes/:id
// @access  Public
exports.getShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByPk(req.params.id, { include: [{ model: Movie }] });

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu'
      });
    }

    res.status(200).json({
      success: true,
      data: showtime
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Tạo lịch chiếu mới
// @route   POST /api/showtimes
// @access  Private/Admin
exports.createShowtime = async (req, res) => {
  try {
    // Kiểm tra phim tồn tại
    const movieId = req.body.movieId || req.body.movie;
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim'
      });
    }

    const payload = {
      movieId,
      theaterName: req.body.theater?.name || req.body.theaterName,
      theaterAddress: req.body.theater?.address || req.body.theaterAddress,
      theaterRoom: req.body.theater?.room || req.body.theaterRoom,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      price: req.body.price,
      availableSeats: req.body.availableSeats
    };
    const showtime = await Showtime.create(payload);

    res.status(201).json({
      success: true,
      data: showtime
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Cập nhật lịch chiếu
// @route   PUT /api/showtimes/:id
// @access  Private/Admin
exports.updateShowtime = async (req, res) => {
  try {
    let showtime = await Showtime.findByPk(req.params.id);

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu'
      });
    }

    const payloadUpdate = {
      theaterName: req.body.theater?.name || req.body.theaterName,
      theaterAddress: req.body.theater?.address || req.body.theaterAddress,
      theaterRoom: req.body.theater?.room || req.body.theaterRoom,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      price: req.body.price,
      availableSeats: req.body.availableSeats
    };
    await Showtime.update(payloadUpdate, { where: { id: req.params.id } });
    showtime = await Showtime.findByPk(req.params.id);

    res.status(200).json({
      success: true,
      data: showtime
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Xóa lịch chiếu
// @route   DELETE /api/showtimes/:id
// @access  Private/Admin
exports.deleteShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByPk(req.params.id);

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu'
      });
    }

    await showtime.destroy();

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

// @desc    Lấy lịch chiếu theo phim
// @route   GET /api/showtimes/movie/:movieId
// @access  Public
exports.getShowtimesByMovie = async (req, res) => {
  try {
    const showtimes = await Showtime.findAll({
      where: { movieId: req.params.movieId },
      include: [{ model: Movie, attributes: ['title', 'poster', 'duration'] }],
      order: [['startTime', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: showtimes.length,
      data: showtimes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy lịch chiếu theo ngày
// @route   GET /api/showtimes/date/:date
// @access  Public
exports.getShowtimesByDate = async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);

    const { Op } = require('sequelize');
    const showtimes = await Showtime.findAll({
      where: {
        startTime: { [Op.gte]: date, [Op.lt]: nextDay }
      },
      include: [{ model: Movie, attributes: ['title', 'poster', 'duration'] }]
    });

    res.status(200).json({
      success: true,
      count: showtimes.length,
      data: showtimes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Cập nhật ghế trống
// @route   PUT /api/showtimes/:id/seats
// @access  Private
exports.updateAvailableSeats = async (req, res) => {
  try {
    const { seats } = req.body;
    
    if (!seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp danh sách ghế cần cập nhật'
      });
    }

    const showtime = await Showtime.findByPk(req.params.id);

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu'
      });
    }

    // Cập nhật trạng thái ghế
    const updatedSeats = [...showtime.availableSeats];
    
    seats.forEach(seat => {
      const [row, col] = seat.split('-');
      const rowIndex = parseInt(row);
      const colIndex = parseInt(col);
      
      if (rowIndex >= 0 && rowIndex < updatedSeats.length && 
          colIndex >= 0 && colIndex < updatedSeats[rowIndex].length) {
        updatedSeats[rowIndex][colIndex] = 'booked';
      }
    });

    await Showtime.update({ availableSeats: updatedSeats }, { where: { id: req.params.id } });
    const updatedShowtime = await Showtime.findByPk(req.params.id);

    res.status(200).json({
      success: true,
      data: updatedShowtime
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};