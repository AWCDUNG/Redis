const mongoose = require('mongoose');

/**
 * User Model
 * ─────────────────────────────────────────────
 * Lưu thông tin tài khoản người dùng.
 * password không lưu plain-text, chỉ lưu hash (bcrypt).
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,   // tự normalize về lowercase
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,    // bcrypt hash, không bao giờ lưu raw password
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'viewer'],
      default: 'viewer',  // mở rộng sau nếu cần phân quyền
    },
  },
  {
    timestamps: true,    // tự thêm createdAt, updatedAt
    versionKey: false,
  }
);

const User = mongoose.model('User', userSchema);
module.exports = User;
