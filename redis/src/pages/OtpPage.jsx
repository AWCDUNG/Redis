import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiVerifyOtp } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

/**
 * OtpPage
 * ─────────────────────────────────────────────
 * Bước 2 của flow đăng nhập.
 * Hiển thị 6 ô input OTP, tự focus ô tiếp theo khi nhập.
 * Submit → server verify OTP → nhận JWT → lưu vào AuthContext → dashboard.
 *
 * Email được lấy từ sessionStorage (set bởi LoginPage).
 */
const OTP_LENGTH = 6;

const OtpPage = () => {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(600); // 10 phút = 600 giây
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();

  // Lấy email đã lưu ở LoginPage
  const email = sessionStorage.getItem('otp_email') || '';

  // Nếu không có email → quay lại login
  useEffect(() => {
    if (!email) navigate('/login', { replace: true });
  }, [email, navigate]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleDigitChange = (index, value) => {
    // Chỉ cho nhập số, 1 ký tự mỗi ô
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    setError('');

    // Tự focus ô tiếp theo
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Nếu điền đủ 6 số → tự submit
    const fullCode = newDigits.join('');
    if (fullCode.length === OTP_LENGTH && !newDigits.includes('')) {
      setTimeout(() => submitOtp(fullCode), 100); // nhỏ delay để state update
    }
  };

  const handleKeyDown = (index, e) => {
    // Backspace: xóa rồi focus ô trước
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    // Left/Right arrow navigation
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    // Paste 6 số vào một lúc
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newDigits = [...digits];
    pasted.split('').forEach((d, i) => { if (i < OTP_LENGTH) newDigits[i] = d; });
    setDigits(newDigits);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const submitOtp = async (code) => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const data = await apiVerifyOtp(email, code || digits.join(''));
      sessionStorage.removeItem('otp_email'); // dọn dẹp
      loginSuccess(data.token, data.user);    // lưu vào AuthContext + localStorage
      navigate('/', { replace: true });       // vào dashboard
    } catch (err) {
      setError(err.message);
      setDigits(Array(OTP_LENGTH).fill('')); // reset ô input
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitOtp();
  };

  const isExpired = countdown <= 0;
  const isFilled = digits.every((d) => d !== '');

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>IoT Monitor</span>
        </div>

        {/* Header */}
        <div style={styles.lockIcon}>🔐</div>
        <h1 style={styles.title}>Xác thực OTP</h1>
        <p style={styles.subtitle}>
          Mã xác thực đã được gửi đến<br />
          <strong style={{ color: '#e2e8f0' }}>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          {/* 6 ô OTP */}
          <div style={styles.otpRow} onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputRefs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                autoFocus={i === 0}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                disabled={loading || isExpired}
                style={{
                  ...styles.otpInput,
                  ...(digit ? styles.otpInputFilled : {}),
                  ...(loading || isExpired ? styles.otpInputDisabled : {}),
                }}
              />
            ))}
          </div>

          {/* Countdown */}
          <div style={styles.countdown}>
            {isExpired ? (
              <span style={{ color: '#ef4444' }}>⏱ Mã đã hết hạn</span>
            ) : (
              <span>
                Còn lại{' '}
                <span style={{ color: countdown < 60 ? '#ef4444' : '#f59e0b', fontFamily: 'monospace', fontWeight: 700 }}>
                  {formatTime(countdown)}
                </span>
              </span>
            )}
          </div>

          {/* Error */}
          {error && (
            <div style={styles.errorBox}>
              <span>⚠</span> {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || isExpired || !isFilled}
            style={{
              ...styles.btn,
              ...(!isFilled || isExpired ? styles.btnDisabled : {}),
            }}
          >
            {loading ? <span style={styles.spinner} /> : 'Xác nhận & Đăng nhập'}
          </button>
        </form>

        {/* Back */}
        <p style={styles.foot}>
          Không nhận được mã?{' '}
          <button
            onClick={() => navigate('/login')}
            style={styles.backBtn}
          >
            Thử lại từ đầu
          </button>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    background: 'linear-gradient(135deg, #0d1220 0%, #080d18 100%)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    padding: '40px 40px 32px',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    textAlign: 'center',
  },
  logo: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 20 },
  logoDot: {
    display: 'block', width: 10, height: 10, borderRadius: '50%',
    background: '#10b981', boxShadow: '0 0 12px rgba(16,185,129,0.6)',
  },
  logoText: { color: '#10b981', fontSize: 14, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' },
  lockIcon: { fontSize: 40, marginBottom: 12 },
  title: { color: '#f1f5f9', fontSize: 24, fontWeight: 800, marginBottom: 8 },
  subtitle: { color: '#64748b', fontSize: 13, marginBottom: 28, lineHeight: 1.8 },
  otpRow: {
    display: 'flex',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 20,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.1)',
    background: '#060a14',
    color: '#e2e8f0',
    fontSize: 22,
    fontWeight: 800,
    textAlign: 'center',
    outline: 'none',
    fontFamily: 'monospace',
    transition: 'border 0.15s, transform 0.1s',
    cursor: 'text',
  },
  otpInputFilled: {
    border: '1px solid rgba(16,185,129,0.5)',
    background: 'rgba(16,185,129,0.06)',
    color: '#10b981',
    transform: 'scale(1.05)',
  },
  otpInputDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  countdown: { color: '#64748b', fontSize: 13, marginBottom: 16 },
  errorBox: {
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: 10, padding: '10px 14px', color: '#f87171',
    fontSize: 13, display: 'flex', gap: 8, alignItems: 'center',
    marginBottom: 16,
  },
  btn: {
    width: '100%',
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: '#fff', border: 'none', borderRadius: 12, padding: '13px',
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'opacity 0.2s',
  },
  btnDisabled: { opacity: 0.4, cursor: 'not-allowed' },
  spinner: {
    display: 'inline-block', width: 18, height: 18, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    animation: 'spin 0.7s linear infinite',
  },
  foot: { color: '#475569', fontSize: 13, marginTop: 20 },
  backBtn: {
    background: 'none', border: 'none', color: '#10b981',
    fontWeight: 700, cursor: 'pointer', fontSize: 13, padding: 0,
  },
};

export default OtpPage;
