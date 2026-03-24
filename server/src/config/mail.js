const nodemailer = require('nodemailer');

/**
 * Mail Config — Nodemailer với Gmail SMTP
 * ─────────────────────────────────────────────
 * Yêu cầu:
 *   MAIL_USER=your@gmail.com         (tài khoản Gmail)
 *   MAIL_PASS=xxxx xxxx xxxx xxxx    (Gmail App Password — KHÔNG phải mật khẩu thường)
 *
 * Cách tạo App Password:
 *   1. Bật 2-Step Verification tại myaccount.google.com/security
 *   2. Vào myaccount.google.com/apppasswords
 *   3. Tạo App Password cho "Mail" → copy 16 ký tự vào MAIL_PASS
 */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

/**
 * Gửi email chứa mã OTP đến địa chỉ `to`.
 * Template HTML đẹp, responsive.
 * @param {string} to   - địa chỉ email người nhận
 * @param {string} code - mã OTP 6 chữ số
 */
const sendOtpEmail = async (to, code) => {
  const mailOptions = {
    from: `"IoT Monitor 🔐" <${process.env.MAIL_USER}>`,
    to,
    subject: `Mã xác thực OTP: ${code}`,
    html: `
      <div style="
        font-family: 'Segoe UI', Arial, sans-serif;
        max-width: 480px;
        margin: 0 auto;
        background: #05070e;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.08);
      ">
        <!-- Header -->
        <div style="
          background: linear-gradient(135deg, #0d1220 0%, #0a0e1a 100%);
          padding: 32px 40px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          text-align: center;
        ">
          <div style="
            display: inline-flex;
            align-items: center;
            gap: 10px;
            background: rgba(16,185,129,0.1);
            border: 1px solid rgba(16,185,129,0.2);
            border-radius: 12px;
            padding: 8px 16px;
            margin-bottom: 16px;
          ">
            <span style="color: #10b981; font-size: 18px;">●</span>
            <span style="color: #10b981; font-size: 13px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase;">IoT Monitor</span>
          </div>
          <h1 style="color: #e2e8f0; font-size: 22px; font-weight: 800; margin: 0;">
            Xác thực đăng nhập
          </h1>
          <p style="color: #64748b; font-size: 14px; margin: 8px 0 0;">
            Nhập mã bên dưới để hoàn tất đăng nhập
          </p>
        </div>

        <!-- OTP Code -->
        <div style="padding: 40px; text-align: center;">
          <p style="color: #94a3b8; font-size: 13px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px;">
            Mã OTP của bạn
          </p>
          <div style="
            display: inline-block;
            background: rgba(16,185,129,0.08);
            border: 2px solid rgba(16,185,129,0.3);
            border-radius: 16px;
            padding: 20px 48px;
            margin-bottom: 24px;
          ">
            <span style="
              font-family: 'Courier New', monospace;
              font-size: 42px;
              font-weight: 900;
              color: #10b981;
              letter-spacing: 12px;
            ">${code}</span>
          </div>

          <div style="
            background: rgba(245,158,11,0.06);
            border: 1px solid rgba(245,158,11,0.15);
            border-radius: 10px;
            padding: 12px 20px;
            display: inline-block;
          ">
            <p style="color: #f59e0b; font-size: 13px; margin: 0;">
              ⏱ Mã có hiệu lực trong <strong>10 phút</strong>
            </p>
          </div>

          <p style="color: #475569; font-size: 12px; margin-top: 24px; line-height: 1.6;">
            Nếu bạn không yêu cầu mã này, hãy bỏ qua email này.<br/>
            Tài khoản của bạn vẫn an toàn.
          </p>
        </div>

        <!-- Footer -->
        <div style="
          background: rgba(255,255,255,0.02);
          padding: 16px 40px;
          text-align: center;
          border-top: 1px solid rgba(255,255,255,0.04);
        ">
          <p style="color: #334155; font-size: 11px; margin: 0;">
            IoT Monitor — Real-time Device Management System
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail };
