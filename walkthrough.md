# Walkthrough: Auth System với OTP Email

## Đã hoàn thành

Hệ thống đăng ký, đăng nhập với xác thực OTP qua email đã được tích hợp hoàn toàn vào dự án IoT Monitor.

---

## Files đã thay đổi / tạo mới

### Backend — `server/`

| File | Loại | Mô tả |
|------|------|-------|
| [src/model/User.js](file:///c:/Code/React/Redis/server/src/model/User.js) | **NEW** | Schema: email (unique), passwordHash, name, role |
| [src/model/OTP.js](file:///c:/Code/React/Redis/server/src/model/OTP.js) | **NEW** | Schema: email, code, expiresAt — TTL index tự xóa sau 10 phút |
| [src/config/mail.js](file:///c:/Code/React/Redis/server/src/config/mail.js) | **NEW** | Nodemailer Gmail SMTP + [sendOtpEmail()](file:///c:/Code/React/Redis/server/src/config/mail.js#23-129) với HTML template |
| [src/config/jwt.js](file:///c:/Code/React/Redis/server/src/config/jwt.js) | **NEW** | [signToken()](file:///c:/Code/React/Redis/server/src/config/jwt.js#6-14) và [verifyToken()](file:///c:/Code/React/Redis/server/src/config/jwt.js#15-22) wrapper |
| [src/controller/authController.js](file:///c:/Code/React/Redis/server/src/controller/authController.js) | **NEW** | 4 hàm: register, login, verifyOtp, getMe |
| [src/middleware/authMiddleware.js](file:///c:/Code/React/Redis/server/src/middleware/authMiddleware.js) | **NEW** | Verify JWT từ header, gán `req.user` |
| [src/router/authRoutes.js](file:///c:/Code/React/Redis/server/src/router/authRoutes.js) | **NEW** | 4 routes: POST register/login/verify-otp, GET me |
| [src/server.js](file:///c:/Code/React/Redis/server/src/server.js) | **MODIFY** | Thêm `app.use('/api/auth', authRoutes)` |
| [.env](file:///c:/Code/React/Redis/.env) / [server/.env](file:///c:/Code/React/Redis/server/.env) | **MODIFY** | Thêm JWT_SECRET, MAIL_USER, MAIL_PASS |

### Frontend — `redis/`

| File | Loại | Mô tả |
|------|------|-------|
| [src/api/authApi.js](file:///c:/Code/React/Redis/redis/src/api/authApi.js) | **NEW** | authFetch wrapper + 4 endpoints |
| [src/context/AuthContext.jsx](file:///c:/Code/React/Redis/redis/src/context/AuthContext.jsx) | **NEW** | Global auth state, persist token localStorage |
| [src/components/auth/PrivateRoute.jsx](file:///c:/Code/React/Redis/redis/src/components/auth/PrivateRoute.jsx) | **NEW** | Guard component — redirect /login nếu chưa auth |
| [src/pages/LoginPage.jsx](file:///c:/Code/React/Redis/redis/src/pages/LoginPage.jsx) | **NEW** | Form email+password → gọi apiLogin → redirect /otp |
| [src/pages/RegisterPage.jsx](file:///c:/Code/React/Redis/redis/src/pages/RegisterPage.jsx) | **NEW** | Form đăng ký + password strength indicator |
| [src/pages/OtpPage.jsx](file:///c:/Code/React/Redis/redis/src/pages/OtpPage.jsx) | **NEW** | 6 ô input OTP, countdown 10 phút, tự submit khi đủ số |
| [src/App.jsx](file:///c:/Code/React/Redis/redis/src/App.jsx) | **MODIFY** | AuthProvider + PrivateRoute + AppLayout |
| [src/components/layout/Sidebar.jsx](file:///c:/Code/React/Redis/redis/src/components/layout/Sidebar.jsx) | **MODIFY** | User panel + nút Logout ở cuối |

---

## ⚙️ Cấu hình trước khi chạy

### Bước 1 — Lấy Gmail App Password

1. Đăng nhập Google Account → **myaccount.google.com/security**
2. Bật **2-Step Verification**
3. Vào **myaccount.google.com/apppasswords**
4. Tạo App Password cho "Mail" → copy 16 ký tự

### Bước 2 — Điền vào [server/.env](file:///c:/Code/React/Redis/server/.env)

```env
MAIL_USER=your_actual_email@gmail.com
MAIL_PASS=abcd efgh ijkl mnop   # 16 ký tự App Password
JWT_SECRET=your_random_secret_string
```

---

## 🔄 Flow hoạt động

```
Register:  POST /api/auth/register
           → hash bcrypt(12) → lưu User → 201

Login:     POST /api/auth/login
           → verify pass → tạo OTP 6 số → lưu MongoDB (TTL 10p)
           → gửi email → 200 (chưa có JWT)

OTP:       POST /api/auth/verify-otp
           → tìm OTP còn hạn → xóa OTP → sign JWT → 200 { token, user }

Frontend:  loginSuccess(token, user)
           → lưu token vào localStorage
           → redirect Dashboard
           → PrivateRoute sẽ cho qua

Logout:    logout() → xóa localStorage → redirect /login
```

---

## 🚀 Chạy dự án

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend  
cd redis
npm run dev
```

Truy cập: **http://localhost:5173** → Tự redirect đến `/login`
