const { Showtime, Movie } = require('../models');

// Helper: format date and time strings
function formatDateTime(dt) {
  const d = new Date(dt);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const HH = String(d.getHours()).padStart(2, '0');
  const MM = String(d.getMinutes()).padStart(2, '0');
  return {
    date: `${yyyy}-${mm}-${dd}`,
    time: `${HH}:${MM}`
  };
}

// Helper: map row index to letter (0 -> A)
function rowLetter(index) {
  return String.fromCharCode('A'.charCodeAt(0) + index);
}

// @desc    Alias: Lấy lịch chiếu theo phim, chuẩn hóa cho frontend
// @route   GET /api/bookings/showtimes/:movieId
// @access  Public
exports.getShowtimesForBooking = async (req, res) => {
  try {
    const showtimes = await Showtime.findAll({
      where: { movieId: req.params.movieId },
      include: [{ model: Movie, attributes: ['title', 'poster'] }],
      order: [['startTime', 'ASC']]
    });

    const data = showtimes.map(st => {
      const { date, time } = formatDateTime(st.startTime);
      return {
        id: String(st.id),
        roomId: null,
        movieId: String(st.movieId),
        date,
        time,
        price: Number(st.price),
        roomName: st.theaterRoom,
        movieImage: st.Movie?.poster || null
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Lấy lịch chiếu thành công',
      error: null,
      page: null,
      pageSize: null,
      totalCount: data.length,
      totalPages: null,
      data
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message,
      page: null,
      pageSize: null,
      totalCount: null,
      totalPages: null,
      data: null
    });
  }
};

// @desc    Alias: Lấy danh sách ghế cho showtime
// @route   GET /api/bookings/seats/:showtimeId
// @access  Public
exports.getSeatsForShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByPk(req.params.showtimeId);
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch chiếu',
        error: 'SHOWTIME_NOT_FOUND',
        page: null,
        pageSize: null,
        totalCount: null,
        totalPages: null,
        data: null
      });
    }

    const seatsGrid = Array.isArray(showtime.availableSeats) ? showtime.availableSeats : [];
    const data = [];
    for (let r = 0; r < seatsGrid.length; r++) {
      const row = seatsGrid[r];
      for (let c = 0; c < row.length; c++) {
        const seatId = `${r}-${c}`;
        data.push({
          seatId,
          row: rowLetter(r),
          number: c + 1,
          type: 'standard',
          priceModifier: 0,
          roomName: showtime.theaterRoom
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách ghế thành công',
      error: null,
      page: null,
      pageSize: null,
      totalCount: data.length,
      totalPages: null,
      data
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message,
      page: null,
      pageSize: null,
      totalCount: null,
      totalPages: null,
      data: null
    });
  }
};

// @desc    Alias: Lấy danh sách ghế đã đặt (seatId dạng r-c)
// @route   GET /api/bookings/booked-seat/:showtimeId
// @access  Public
exports.getBookedSeatIds = async (req, res) => {
  try {
    const showtime = await Showtime.findByPk(req.params.showtimeId);
    if (!showtime) {
      return res.status(404).json([]);
    }

    const seatsGrid = Array.isArray(showtime.availableSeats) ? showtime.availableSeats : [];
    const booked = [];
    for (let r = 0; r < seatsGrid.length; r++) {
      const row = seatsGrid[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === 'booked') {
          booked.push(`${r}-${c}`);
        }
      }
    }
    return res.status(200).json(booked);
  } catch (error) {
    return res.status(500).json([]);
  }
};