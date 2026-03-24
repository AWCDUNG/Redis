const mongoose = require('mongoose');

/**
 * OTP Model
 * ─────────────────────────────────────────────
 * Lưu mã OTP tạm thời. MongoDB tự động xóa document
 * sau khi `expiresAt` đến hạn nhờ TTL index.
 *
 * Flow:
 *   login thành công → tạo OTP → gửi email → lưu ở đây
 *   verifyOtp → tìm document này → so sánh → xóa → trả JWT
 */
const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      index: true,       // tìm theo email thường xuyên
    },
    code: {
      type: String,
      required: true,    // 6 chữ số dạng string, VD: "039847"
    },
    expiresAt: {
      type: Date,
      required: true,
      // TTL index: MongoDB tự xóa document khi `expiresAt` đã qua
      // Không cần cron job hay cleanup thủ công
      index: { expireAfterSeconds: 0 },
    },
  },
  { versionKey: false }
);

const OTP = mongoose.model('OTP', otpSchema);
module.exports = OTP;
