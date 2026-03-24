const bcrypt = require('bcryptjs');
const User = require('../model/User');
const OTP = require('../model/OTP');
const { signToken } = require('../config/jwt');
const { sendOtpEmail } = require('../config/mail');

// ─── Helpers ────────────────────────────────────────────────────────

/**
 * Tạo mã OTP 6 chữ số ngẫu nhiên (dạng string, có thể bắt đầu bằng 0).
 * Dùng Math.random đơn giản — đủ dùng cho OTP ngắn hạn.
 */
const generateOtpCode = () => {
  return String(Math.floor(100000 + Math.random() * 900000)); // 100000–999999
};

// ─── register ────────────────────────────────────────────────────────
/**
 * POST /api/auth/register
 * Body: { email, password, name? }
 *
 * Bước:
 *   1. Kiểm tra email chưa tồn tại
 *   2. Hash password bằng bcrypt (salt rounds = 12)
 *   3. Lưu User vào MongoDB
 *   4. Trả 201 thành công
 */
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate đầu vào
    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    // Kiểm tra email đã tồn tại chưa
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email đã được sử dụng' });
    }

    // Hash password — bcrypt với salt 12 rất chậm để crack
    // Mỗi lần hash ra kết quả khác nhau dù cùng password (random salt)
    const passwordHash = await bcrypt.hash(password, 12);

    const user = new User({ email, passwordHash, name: name || '' });
    await user.save();

    return res.status(201).json({
      success: true,
      message: 'Đăng ký thành công! Bạn có thể đăng nhập ngay.',
    });
  } catch (err) {
    console.error('❌ register error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── login ────────────────────────────────────────────────────────
/**
 * POST /api/auth/login
 * Body: { email, password }
 *
 * Bước:
 *   1. Tìm user theo email
 *   2. So sánh password với hash bằng bcrypt.compare
 *   3. Tạo OTP 6 số, set expiresAt = now + 10 phút
 *   4. Lưu OTP vào MongoDB (replace nếu đã có OTP cũ cho email này)
 *   5. Gửi email chứa OTP
 *   6. Trả 200 — KHÔNG trả JWT ở đây, phải qua bước verifyOtp
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    // Tìm user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Trả thông báo chung — không tiết lộ email có tồn tại hay không
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    // So sánh password với hash lưu trong DB
    // bcrypt.compare() tự extract salt từ hash rồi hash lại để so sánh
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    // Tạo OTP mới
    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút từ bây giờ

    // Xóa OTP cũ (nếu có) rồi lưu OTP mới
    // Tránh tích lũy OTP cũ trong DB
    await OTP.deleteOne({ email: email.toLowerCase() });
    await OTP.create({ email: email.toLowerCase(), code, expiresAt });

    // Gửi email — nếu MAIL_USER chưa config thì in OTP ra console (dev mode)
    const mailConfigured = process.env.MAIL_USER &&
      process.env.MAIL_USER !== 'your_email@gmail.com';

    if (mailConfigured) {
      await sendOtpEmail(email, code);
      console.log(`📧 OTP gửi email tới ${email}`);
    } else {
      // ⚠️ DEV MODE: in OTP ra console vì email chưa cấu hình
      console.log(`\n🔐 [DEV MODE] OTP cho ${email}: ${code}\n`);
    }

    return res.status(200).json({
      success: true,
      message: mailConfigured
        ? `Mã OTP đã gửi về ${email}. Có hiệu lực 10 phút.`
        : `[DEV] OTP đang hiển thị trong console server. Có hiệu lực 10 phút.`,
      email: email.toLowerCase(),
    });
  } catch (err) {
    console.error('❌ login error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── verifyOtp ────────────────────────────────────────────────────────
/**
 * POST /api/auth/verify-otp
 * Body: { email, code }
 *
 * Bước:
 *   1. Tìm OTP theo email + code còn hạn
 *   2. Xóa OTP khỏi DB (one-time use)
 *   3. Tìm user, tạo JWT
 *   4. Trả token + user info
 */
const verifyOtp = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email và mã OTP là bắt buộc' });
    }

    // Tìm OTP: email khớp, code khớp, chưa hết hạn
    const otpDoc = await OTP.findOne({
      email: email.toLowerCase(),
      code: String(code).trim(),
      expiresAt: { $gt: new Date() }, // còn trong thời hạn
    });

    if (!otpDoc) {
      return res.status(401).json({ error: 'Mã OTP không đúng hoặc đã hết hạn' });
    }

    // Xóa OTP — dùng 1 lần rồi bỏ
    await OTP.deleteOne({ _id: otpDoc._id });

    // Tìm user để lấy thông tin
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'Tài khoản không tồn tại' });
    }

    // Tạo JWT — payload chứa userId, email, role
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      success: true,
      token,  // frontend lưu token này vào localStorage
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('❌ verifyOtp error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── getMe ────────────────────────────────────────────────────────
/**
 * GET /api/auth/me
 * Header: Authorization: Bearer <token>
 *
 * Trả thông tin user hiện tại từ token đã decode.
 * req.user được set bởi authMiddleware.
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'Tài khoản không tồn tại' });
    }
    return res.status(200).json({ user });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── loginDirect (DEV ONLY) ──────────────────────────────────────────
/**
 * POST /api/auth/login-direct
 * Body: { email, password }
 *
 * Bỏ qua bước OTP — verify pass xong trả JWT luôn.
 * CHỈ DÙNG KHI PHÁT TRIỂN / TEST. Disable trong production!
 */
const loginDirect = async (req, res) => {
  // Chặn nếu đang chạy production
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Không khả dụng trong production' });
  }

  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    // Trả JWT luôn — không qua OTP
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    console.log(`⚡ [DEV] loginDirect: ${email}`);

    return res.status(200).json({
      success: true,
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role, createdAt: user.createdAt },
    });
  } catch (err) {
    console.error('❌ loginDirect error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── updateProfile ────────────────────────────────────────────────────────
/**
 * PATCH /api/auth/profile
 * Header: Authorization: Bearer <token>
 * Body: { name }
 *
 * Cập nhật tên hiển thị của user.
 */
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (typeof name !== 'string') {
      return res.status(400).json({ error: 'Tên không hợp lệ' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name: name.trim() },
      { new: true, select: '-passwordHash' }
    );

    if (!user) return res.status(404).json({ error: 'Tài khoản không tồn tại' });

    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error('❌ updateProfile error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

// ─── changePassword ───────────────────────────────────────────────────────
/**
 * POST /api/auth/change-password
 * Header: Authorization: Bearer <token>
 * Body: { oldPassword, newPassword }
 *
 * Bước:
 *   1. Tìm user, verify oldPassword với bcrypt
 *   2. Hash newPassword
 *   3. Cập nhật passwordHash trong DB
 */
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Thiếu mật khẩu hiện tại hoặc mật khẩu mới' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'Tài khoản không tồn tại' });

    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (err) {
    console.error('❌ changePassword error:', err.message);
    return res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, login, verifyOtp, getMe, loginDirect, updateProfile, changePassword };
