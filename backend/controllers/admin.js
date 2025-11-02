const { User, Movie, Ticket, Showtime } = require('../models');
const { Op } = require('sequelize');

// @desc    Lấy thống kê tổng quan
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count({ where: { role: 'user' } });
    const totalMovies = await Movie.count();
    const totalTickets = await Ticket.count();
    const totalRevenue = (await Ticket.sum('totalPrice', { where: { paymentStatus: 'completed' } })) || 0;

    // Thống kê theo tháng (6 tháng gần nhất)
    const now = new Date();
    const monthlyStats = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const ticketCount = await Ticket.count({
        where: {
          createdAt: { [Op.gte]: start, [Op.lt]: end }
        }
      });
      const revenue = (await Ticket.sum('totalPrice', {
        where: {
          createdAt: { [Op.gte]: start, [Op.lt]: end },
          paymentStatus: 'completed'
        }
      })) || 0;
      monthlyStats.push({
        month: `${start.getMonth() + 1}/${start.getFullYear()}`,
        ticketCount,
        revenue
      });
    }

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalMovies,
        totalTickets,
        totalRevenue,
        monthlyStats
      },
      // Đồng thời trả về phẳng để tương thích các client khác
      totalUsers,
      totalMovies,
      totalTickets,
      totalRevenue,
      monthlyStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Tạo người dùng mới (Admin)
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, avatar, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ name, email, password, phone'
      });
    }

    // Kiểm tra email đã tồn tại
    const existed = await User.findOne({ where: { email } });
    if (existed) {
      return res.status(400).json({
        success: false,
        message: 'Email đã tồn tại'
      });
    }

    const payload = {
      name,
      email,
      password,
      phone,
      avatar: avatar || 'default-avatar.jpg',
      role: role === 'admin' ? 'admin' : 'user'
    };

    const user = await User.create(payload);

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy danh sách tất cả người dùng
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: users } = await User.findAndCountAll({
      where: { role: 'user' },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      users,
      total: count,
      page,
      limit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Xóa người dùng
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa tài khoản admin'
      });
    }

    await user.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa người dùng thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy danh sách tất cả phim
// @route   GET /api/admin/movies
// @access  Private/Admin
exports.getAllMovies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: movies } = await Movie.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      movies,
      total: count,
      page,
      limit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Xóa phim
// @route   DELETE /api/admin/movies/:id
// @access  Private/Admin
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim'
      });
    }

    await movie.destroy();

    res.status(200).json({
      success: true,
      message: 'Xóa phim thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy danh sách tất cả vé
// @route   GET /api/admin/tickets
// @access  Private/Admin
exports.getAllTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: tickets } = await Ticket.findAndCountAll({
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: Showtime,
          include: [
            {
              model: Movie,
              attributes: ['id', 'title', 'poster']
            }
          ]
        }
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    const normalizeStatus = (ps) => {
      if (ps === 'refunded') return 'refunded';
      if (ps === 'failed') return 'cancelled';
      // Treat pending/completed as booked
      return 'booked';
    };

    const normalized = tickets.map((t) => {
      const st = t.Showtime || {};
      const mv = (st.Movie) || t.Movie || {};
      return {
        id: t.id,
        user: t.User || {},
        movie: mv,
        showtime: {
          id: st.id,
          startTime: st.startTime,
          endTime: st.endTime,
          theaterName: st.theaterName,
          theaterRoom: st.theaterRoom
        },
        status: normalizeStatus(t.paymentStatus)
      };
    });

    res.status(200).json({
      tickets: normalized,
      total: count,
      page,
      limit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Cập nhật trạng thái vé
// @route   PUT /api/admin/tickets/:id/status
// @access  Private/Admin
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ['id', 'name', 'email'] },
        { model: Showtime, include: [{ model: Movie, attributes: ['id', 'title', 'poster'] }] }
      ]
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    const mapToPaymentStatus = (s) => {
      if (s === 'refunded') return 'refunded';
      if (s === 'cancelled') return 'failed';
      return 'completed';
    };

    ticket.paymentStatus = mapToPaymentStatus(status);
    await ticket.save();

    const normalizeStatus = (ps) => {
      if (ps === 'refunded') return 'refunded';
      if (ps === 'failed') return 'cancelled';
      return 'booked';
    };

    const st = ticket.Showtime || {};
    const mv = (st.Movie) || ticket.Movie || {};
    const responseTicket = {
      id: ticket.id,
      user: ticket.User || {},
      movie: mv,
      showtime: {
        id: st.id,
        startTime: st.startTime,
        endTime: st.endTime,
        theaterName: st.theaterName,
        theaterRoom: st.theaterRoom
      },
      status: normalizeStatus(ticket.paymentStatus)
    };

    res.status(200).json({
      message: 'Cập nhật trạng thái vé thành công',
      ticket: responseTicket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};