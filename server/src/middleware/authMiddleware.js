const { verifyToken } = require('../config/jwt');

/**
 * Auth Middleware
 * ─────────────────────────────────────────────
 * Chạy TRƯỚC các route cần xác thực.
 * Đọc JWT từ header Authorization, verify, gán req.user.
 *
 * Cách dùng trong route:
 *   router.get('/me', authMiddleware, getMe);
 *
 * Format header:
 *   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 */
const authMiddleware = (req, res, next) => {
  try {
    // Lấy header Authorization
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ error: 'Chưa đăng nhập — thiếu token' });
    }

    // Format: "Bearer <token>" → tách lấy phần sau "Bearer "
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ error: 'Format token không hợp lệ (phải là "Bearer <token>")' });
    }

    const token = parts[1];

    // Verify token — ném lỗi nếu sai / hết hạn
    // payload trả về chứa: { userId, email, role, iat, exp }
    const payload = verifyToken(token);
    req.user = payload; // gán vào request để controller dùng sau

    next(); // tiếp tục sang controller
  } catch (err) {
    // jwt.verify ném JsonWebTokenError hoặc TokenExpiredError
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token đã hết hạn, vui lòng đăng nhập lại' });
    }
    return res.status(401).json({ error: 'Token không hợp lệ' });
  }
};

module.exports = authMiddleware;
