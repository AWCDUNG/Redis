import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiLogin } from '../api/authApi';
import { apiLoginDirect } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

/**
 * LoginPage
 * ─────────────────────────────────────────────
 * Bước 1 của flow đăng nhập.
 * Nhập email + password → server kiểm tra → gửi OTP về email.
 * Frontend lưu email vào sessionStorage rồi chuyển sang /otp.
 */
const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingDev, setLoadingDev] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiLogin(email.trim(), password);
      // Lưu email tạm để OtpPage dùng
      sessionStorage.setItem('otp_email', email.trim().toLowerCase());
      navigate('/otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>IoT Monitor</span>
        </div>

        <h1 style={styles.title}>Đăng nhập</h1>
        <p style={styles.subtitle}>Nhập thông tin để nhận mã OTP xác thực</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Email */}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@gmail.com"
              required
              autoFocus
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
              onBlur={(e) => Object.assign(e.target.style, styles.inputBlur)}
            />
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
              onBlur={(e) => Object.assign(e.target.style, styles.inputBlur)}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={styles.errorBox}>
              <span>⚠</span> {error}
            </div>
          )}

          {/* Submit OTP */}
          <button
            type="submit"
            disabled={loading || loadingDev}
            style={{ ...styles.btn, ...(loading ? styles.btnDisabled : {}) }}
          >
            {loading ? (
              <span style={styles.spinner} />
            ) : (
              <>Tiếp tục &rarr; Nhận OTP</>
            )}
          </button>
        </form>

        {/* Dev login bypass */}
        <div style={{ margin: '16px 0 0', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16 }}>
          <p style={{ color: '#334155', fontSize: 11, textAlign: 'center', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
            ⚡ Dev Only
          </p>
          <button
            type="button"
            disabled={loading || loadingDev}
            onClick={async () => {
              setError('');
              setLoadingDev(true);
              try {
                const data = await apiLoginDirect(email.trim(), password);
                loginSuccess(data.token, data.user);
                navigate('/');
              } catch (err) {
                setError(err.message);
              } finally {
                setLoadingDev(false);
              }
            }}
            style={{
              ...styles.btn,
              background: 'rgba(59,130,246,0.12)',
              border: '1px solid rgba(59,130,246,0.2)',
              color: '#93c5fd',
              ...(loadingDev ? styles.btnDisabled : {}),
            }}
          >
            {loadingDev ? <span style={styles.spinner} /> : '⚡ Đăng nhập không cần OTP (Dev)'}
          </button>
        </div>

        <p style={styles.foot}>
          Chưa có tài khoản?{' '}
          <Link to="/register" style={styles.link}>
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────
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
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 28,
  },
  logoDot: {
    display: 'block',
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 12px rgba(16,185,129,0.6)',
    animation: 'pulse 2s infinite',
  },
  logoText: {
    color: '#10b981',
    fontSize: 14,
    fontWeight: 800,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    color: '#f1f5f9',
    fontSize: 26,
    fontWeight: 800,
    marginBottom: 8,
  },
  subtitle: {
    color: '#64748b',
    fontSize: 13,
    marginBottom: 28,
    lineHeight: 1.6,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { color: '#94a3b8', fontSize: 13, fontWeight: 600 },
  input: {
    background: '#060a14',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: '12px 16px',
    color: '#e2e8f0',
    fontSize: 14,
    outline: 'none',
    transition: 'border 0.2s, boxShadow 0.2s',
    width: '100%',
    boxSizing: 'border-box',
  },
  inputFocus: {
    border: '1px solid rgba(16,185,129,0.4)',
    boxShadow: '0 0 0 3px rgba(16,185,129,0.08)',
  },
  inputBlur: {
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: 'none',
  },
  errorBox: {
    background: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: 10,
    padding: '10px 14px',
    color: '#f87171',
    fontSize: 13,
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  btn: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '13px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'opacity 0.2s',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  spinner: {
    display: 'inline-block',
    width: 18,
    height: 18,
    borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    animation: 'spin 0.7s linear infinite',
  },
  foot: { color: '#475569', fontSize: 13, textAlign: 'center', marginTop: 20 },
  link: { color: '#10b981', fontWeight: 700, textDecoration: 'none' },
};

export default LoginPage;
