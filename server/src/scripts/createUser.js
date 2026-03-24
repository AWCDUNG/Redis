/**
 * Script tạo tài khoản test thủ công — không cần email OTP.
 * Chạy 1 lần bằng: node src/scripts/createUser.js
 *
 * Sau khi chạy xong có thể đăng nhập tại /login bằng:
 *   Email:    admin@iot.local
 *   Password: admin123
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const EMAIL    = 'admin@iot.local';
const PASSWORD = 'admin123';
const NAME     = 'Admin';

// ── Định nghĩa schema inline để script chạy độc lập ──
const userSchema = new mongoose.Schema({
  email:        { type: String, unique: true, lowercase: true },
  passwordHash: { type: String },
  name:         { type: String, default: '' },
  role:         { type: String, default: 'admin' },
}, { timestamps: true, versionKey: false });

const User = mongoose.model('User', userSchema);

const run = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/redis_device_db';
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected');

    // Xóa user cũ (nếu có) để tránh duplicate key
    await User.deleteOne({ email: EMAIL });

    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    const user = await User.create({ email: EMAIL, passwordHash, name: NAME, role: 'admin' });

    console.log('\n🎉 Tạo tài khoản thành công!');
    console.log('─────────────────────────────');
    console.log(`  Email   : ${EMAIL}`);
    console.log(`  Password: ${PASSWORD}`);
    console.log(`  Role    : ${user.role}`);
    console.log(`  ID      : ${user._id}`);
    console.log('─────────────────────────────');
    console.log('\n⚠️  Nhớ đổi password sau khi test xong!\n');
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
  } finally {
    await mongoose.disconnect();
  }
};

run();
