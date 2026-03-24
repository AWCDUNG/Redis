import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRegister } from '../api/authApi';

/**
 * RegisterPage
 * ─────────────────────────────────────────────
 * Đăng ký tài khoản mới.
 * Validate client-side: email format, password ≥ 6 ký tự, confirm match.
 * Submit → server hash bcrypt → lưu User → redirect Login.
 */
const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validation
    if (form.password.length < 6) {
      return setError('Mật khẩu phải có ít nhất 6 ký tự');
    }
    if (form.password !== form.confirm) {
      return setError('Mật khẩu xác nhận không khớp');
    }

    setLoading(true);
    try {
      const res = await apiRegister(form.email, form.password, form.name);
      setSuccess(res.message);
      // Chờ 1.5s để user đọc thông báo rồi redirect
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name',     label: 'Tên hiển thị',    type: 'text',     placeholder: 'Nguyễn Văn A', required: false },
    { key: 'email',    label: 'Email',            type: 'email',    placeholder: 'your@gmail.com', required: true },
    { key: 'password', label: 'Mật khẩu',         type: 'password', placeholder: '••••••••', required: true },
    { key: 'confirm',  label: 'Xác nhận mật khẩu', type: 'password', placeholder: '••••••••', required: true },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>IoT Monitor</span>
        </div>

        <h1 style={styles.title}>Tạo tài khoản</h1>
        <p style={styles.subtitle}>Đăng ký để quản lý hệ thống IoT của bạn</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {fields.map(({ key, label, type, placeholder, required }) => (
            <div key={key} style={styles.field}>
              <label style={styles.label}>
                {label}
                {!required && <span style={{ color: '#475569', fontWeight: 400 }}> (tuỳ chọn)</span>}
              </label>
              <input
                type={type}
                value={form[key]}
                onChange={set(key)}
                placeholder={placeholder}
                required={required}
                autoFocus={key === 'name'}
                style={styles.input}
                onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, styles.inputBlur)}
              />
            </div>
          ))}

          {/* Strength hint */}
          {form.password && (
            <div style={styles.hint}>
              {form.password.length < 6
                ? '🔴 Quá ngắn'
                : form.password.length < 10
                ? '🟡 Trung bình'
                : '🟢 Mạnh'}
            </div>
          )}

          {/* Error / Success */}
          {error && <div style={styles.errorBox}><span>⚠</span> {error}</div>}
          {success && <div style={styles.successBox}><span>✓</span> {success}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.btn, ...(loading ? styles.btnDisabled : {}) }}
          >
            {loading ? <span style={styles.spinner} /> : 'Đăng ký tài khoản'}
          </button>
        </form>

        <p style={styles.foot}>
          Đã có tài khoản?{' '}
          <Link to="/login" style={styles.link}>Đăng nhập</Link>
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
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 },
  logoDot: {
    display: 'block', width: 10, height: 10, borderRadius: '50%',
    background: '#10b981', boxShadow: '0 0 12px rgba(16,185,129,0.6)',
  },
  logoText: { color: '#10b981', fontSize: 14, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: '#f1f5f9', fontSize: 26, fontWeight: 800, marginBottom: 8 },
  subtitle: { color: '#64748b', fontSize: 13, marginBottom: 28, lineHeight: 1.6 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { color: '#94a3b8', fontSize: 13, fontWeight: 600 },
  input: {
    background: '#060a14',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12, padding: '12px 16px',
    color: '#e2e8f0', fontSize: 14, outline: 'none',
    width: '100%', boxSizing: 'border-box',
    transition: 'border 0.2s, boxShadow 0.2s',
  },
  inputFocus: { border: '1px solid rgba(16,185,129,0.4)', boxShadow: '0 0 0 3px rgba(16,185,129,0.08)' },
  inputBlur: { border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'none' },
  hint: { fontSize: 12, color: '#64748b' },
  errorBox: {
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: 10, padding: '10px 14px', color: '#f87171',
    fontSize: 13, display: 'flex', gap: 8, alignItems: 'center',
  },
  successBox: {
    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
    borderRadius: 10, padding: '10px 14px', color: '#34d399',
    fontSize: 13, display: 'flex', gap: 8, alignItems: 'center',
  },
  btn: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: '#fff', border: 'none', borderRadius: 12, padding: '13px',
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginTop: 6, transition: 'opacity 0.2s',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  spinner: {
    display: 'inline-block', width: 18, height: 18, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    animation: 'spin 0.7s linear infinite',
  },
  foot: { color: '#475569', fontSize: 13, textAlign: 'center', marginTop: 20 },
  link: { color: '#10b981', fontWeight: 700, textDecoration: 'none' },
};

export default RegisterPage;
