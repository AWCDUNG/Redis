const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'change_me_in_production_use_long_random_string';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'; // token hết hạn sau 7 ngày

/**
 * Tạo JWT token từ payload (thường là { userId, email, role }).
 * Token này được gửi về frontend, lưu ở localStorage,
 * và gửi kèm mỗi request cần xác thực.
 */
const signToken = (payload) => {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
};

/**
 * Xác minh token. Trả về payload nếu hợp lệ.
 * Ném lỗi nếu token sai / hết hạn.
 */
const verifyToken = (token) => {
  return jwt.verify(token, SECRET);
};

module.exports = { signToken, verifyToken };
