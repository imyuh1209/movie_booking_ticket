const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Middleware kiểm tra quyền admin
exports.requireAdmin = async (req, res, next) => {
  try {
    let token;

    // Kiểm tra header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Kiểm tra token có tồn tại không
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Không có quyền truy cập, token không hợp lệ'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Lấy thông tin user
      const user = await User.findByPk(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại'
        });
      }

      // Kiểm tra role admin
      if (user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Không có quyền truy cập. Chỉ admin mới có thể thực hiện hành động này'
        });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// Middleware kiểm tra quyền admin hoặc chính user đó
exports.requireAdminOrOwner = async (req, res, next) => {
  try {
    let token;

    // Kiểm tra header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Kiểm tra token có tồn tại không
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Không có quyền truy cập, token không hợp lệ'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Lấy thông tin user
      const user = await User.findByPk(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại'
        });
      }

      // Kiểm tra role admin hoặc chính user đó
      const targetUserId = req.params.userId || req.params.id;
      if (user.role !== 'admin' && user.id.toString() !== targetUserId) {
        return res.status(403).json({
          success: false,
          message: 'Không có quyền truy cập'
        });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};