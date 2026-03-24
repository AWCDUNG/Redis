const express = require('express');
const router = express.Router();
const { register, login, verifyOtp, getMe, loginDirect, updateProfile, changePassword } = require('../controller/authController');
const authMiddleware = require('../middleware/authMiddleware');

// ── Public routes (không cần token) ─────────────────────────────
router.post('/register',      register);     // Đăng ký tài khoản mới
router.post('/login',         login);        // Đăng nhập → nhận OTP qua email
router.post('/verify-otp',    verifyOtp);    // Nhập OTP → nhận JWT token
router.post('/login-direct',  loginDirect);  // [DEV] Bypass OTP → JWT luôn

// ── Protected routes (cần token) ────────────────────────────────
router.get('/me',              authMiddleware, getMe);            // Lấy thông tin user hiện tại
router.patch('/profile',       authMiddleware, updateProfile);   // Cập nhật tên hiển thị
router.post('/change-password', authMiddleware, changePassword); // Đổi mật khẩu

module.exports = router;
