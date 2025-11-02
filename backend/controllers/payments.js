const { Ticket } = require('../models');

// @desc    Khởi tạo thanh toán
// @route   POST /api/payments/create
// @access  Private
exports.createPayment = async (req, res) => {
  try {
    const { ticketId, paymentMethod } = req.body;

    if (!ticketId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ID vé và phương thức thanh toán'
      });
    }

    const ticket = await Ticket.findByPk(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra quyền truy cập
    if (ticket.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thanh toán vé này'
      });
    }

    // Kiểm tra trạng thái thanh toán
    if (ticket.paymentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Vé này đã được thanh toán'
      });
    }

    // Cập nhật phương thức thanh toán
    ticket.paymentMethod = paymentMethod;
    await ticket.save();

    // Trong thực tế, ở đây sẽ tích hợp với cổng thanh toán thực tế
    // Ví dụ: Momo, ZaloPay, VNPay, v.v.
    // Trả về thông tin thanh toán để client có thể chuyển hướng người dùng

    // Mô phỏng thông tin thanh toán
    const paymentInfo = {
      ticketId: ticket._id,
      amount: ticket.totalPrice,
      paymentMethod,
      paymentUrl: `/api/payments/process/${ticket._id}`, // URL giả định để xử lý thanh toán
      reference: `REF-${Date.now()}`
    };

    res.status(200).json({
      success: true,
      data: paymentInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Xử lý thanh toán
// @route   POST /api/payments/process/:ticketId
// @access  Private
exports.processPayment = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra quyền truy cập
    if (ticket.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thanh toán vé này'
      });
    }

    // Trong thực tế, ở đây sẽ xử lý kết quả từ cổng thanh toán
    // Giả định thanh toán thành công
    ticket.paymentStatus = 'completed';
    
    // Tạo mã QR cho vé
    ticket.qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket.bookingCode}`;
    
    await ticket.save();

    res.status(200).json({
      success: true,
      message: 'Thanh toán thành công',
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

// @desc    Xác nhận thanh toán từ webhook
// @route   POST /api/payments/webhook
// @access  Public
exports.paymentWebhook = async (req, res) => {
  try {
    // Trong thực tế, ở đây sẽ xử lý webhook từ cổng thanh toán
    // Xác thực thông tin từ cổng thanh toán
    // Cập nhật trạng thái thanh toán của vé

    const { ticketId, status, transactionId } = req.body;

    if (!ticketId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin thanh toán'
      });
    }

    const ticket = await Ticket.findByPk(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Cập nhật trạng thái thanh toán
    ticket.paymentStatus = status === 'success' ? 'completed' : 'failed';
    
    // Nếu thanh toán thành công, tạo mã QR
    if (status === 'success') {
      ticket.qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket.bookingCode}`;
    }
    
    await ticket.save();

    res.status(200).json({
      success: true,
      message: 'Webhook xử lý thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy lịch sử thanh toán của người dùng
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
  try {
    const tickets = await Ticket.find({ 
      user: req.user.id,
      paymentStatus: { $in: ['completed', 'refunded'] }
    })
      .select('totalPrice paymentStatus paymentMethod createdAt')
      .populate({
        path: 'movie',
        select: 'title'
      })
      .sort({ createdAt: -1 });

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

// @desc    Hoàn tiền vé
// @route   POST /api/payments/refund/:ticketId
// @access  Private/Admin
exports.refundPayment = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé'
      });
    }

    // Kiểm tra trạng thái thanh toán
    if (ticket.paymentStatus !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể hoàn tiền cho vé đã thanh toán'
      });
    }

    // Trong thực tế, ở đây sẽ tích hợp với cổng thanh toán để hoàn tiền
    // Giả định hoàn tiền thành công
    ticket.paymentStatus = 'refunded';
    await ticket.save();

    res.status(200).json({
      success: true,
      message: 'Hoàn tiền thành công',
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

// ===== Alias endpoints for Flutter app =====

// @desc    Alias: Trả về URL thanh toán (giả lập)
// @route   POST /api/payments/url
// @access  Private
exports.getPaymentUrl = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ message: 'Thiếu orderId' });
    }

    const ticket = await Ticket.findByPk(orderId);
    if (!ticket) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    if (ticket.userId !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền truy cập đơn hàng này' });
    }

    const base = process.env.BASE_URL || 'http://localhost:5000';
    const url = `${base}/api/payments/payment-callback?orderId=${orderId}&success=true&message=${encodeURIComponent('Thanh toán thành công')}`;
    return res.status(200).json({ url });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Alias: Kiểm tra trạng thái thanh toán
// @route   GET /api/payments/:orderId/status
// @access  Private
exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const ticket = await Ticket.findByPk(orderId);
    if (!ticket) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    if (ticket.userId !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền truy cập đơn hàng này' });
    }
    return res.status(200).json({ status: ticket.paymentStatus });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Alias: Callback thanh toán (GET) - cập nhật vé và trả TicketData
// @route   GET /api/payments/payment-callback?orderId=...&success=...
// @access  Public
exports.paymentCallbackGet = async (req, res) => {
  try {
    const { orderId, success, message } = req.query;
    if (!orderId) {
      return res.status(400).json({ orderId: '', status: 'failed', message: 'Thiếu orderId', ticketData: null });
    }

    const ticket = await Ticket.findByPk(orderId);
    if (!ticket) {
      return res.status(404).json({ orderId: orderId, status: 'failed', message: 'Không tìm thấy đơn hàng', ticketData: null });
    }

    let status = 'failed';
    if (String(success).toLowerCase() === 'true') {
      ticket.paymentStatus = 'completed';
      ticket.qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket.bookingCode}`;
      await ticket.save();
      status = 'success';
    } else if (String(success).toLowerCase() === 'false') {
      ticket.paymentStatus = 'failed';
      await ticket.save();
      status = 'failed';
    }

    // Build TicketData
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const HH = String(d.getHours()).padStart(2, '0');
    const MM = String(d.getMinutes()).padStart(2, '0');
    const seatNumbers = Array.isArray(ticket.seats)
      ? ticket.seats.map(s => {
          const [r, c] = String(s).split('-');
          const label = String.fromCharCode('A'.charCodeAt(0) + parseInt(r)) + String(parseInt(c) + 1);
          return label;
        })
      : [];

    const ticketData = {
      ticketId: String(ticket.id),
      movieTitle: '',
      roomName: '',
      date: `${yyyy}-${mm}-${dd}`,
      time: `${HH}:${MM}`,
      seatNumbers,
      totalAmount: Number(ticket.totalPrice),
      qrCode: ticket.qrCode || ''
    };

    return res.status(200).json({
      orderId: String(ticket.id),
      status,
      message: message || (status === 'success' ? 'Thanh toán thành công' : 'Thanh toán thất bại'),
      ticketData
    });
  } catch (error) {
    return res.status(500).json({ orderId: '', status: 'failed', message: error.message, ticketData: null });
  }
};