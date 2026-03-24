import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUpdateProfile, apiChangePassword } from '../api/authApi';

// ─── Toast notification ──────────────────────────────────────────
const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const isError = type === 'error';
  return (
    <div
      style={{
        position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
        padding: '14px 20px', borderRadius: 14,
        display: 'flex', alignItems: 'center', gap: 10,
        fontSize: 14, fontWeight: 600,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(12px)',
        animation: 'fadeInUp 0.3s ease',
        ...(isError
          ? { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }
          : { background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }
        ),
      }}
    >
      <span style={{ fontSize: 18 }}>{isError ? '⚠' : '✓'}</span>
      {msg}
    </div>
  );
};

// ─── Section card wrapper ────────────────────────────────────────
const Section = ({ title, subtitle, icon, children }) => (
  <div style={{
    background: 'linear-gradient(135deg, #0d1220 0%, #080d18 100%)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 20,
    padding: '28px 32px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 24 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12, flexShrink: 0,
        background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#10b981', fontSize: 18,
      }}>
        {icon}
      </div>
      <div>
        <h2 style={{ color: '#f1f5f9', fontSize: 16, fontWeight: 800, margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ color: '#475569', fontSize: 13, margin: '4px 0 0' }}>{subtitle}</p>}
      </div>
    </div>
    {children}
  </div>
);

// ─── Reusable input field ────────────────────────────────────────
const Field = ({ label, type = 'text', value, onChange, placeholder, readOnly, hint }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
    <label style={{ color: '#94a3b8', fontSize: 13, fontWeight: 600 }}>{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      readOnly={readOnly}
      style={{
        background: readOnly ? 'rgba(255,255,255,0.02)' : '#060a14',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '12px 16px',
        color: readOnly ? '#475569' : '#e2e8f0',
        fontSize: 14, outline: 'none',
        width: '100%', boxSizing: 'border-box',
        cursor: readOnly ? 'default' : 'text',
        transition: 'border 0.2s, box-shadow 0.2s',
      }}
      onFocus={(e) => {
        if (!readOnly) {
          e.target.style.border = '1px solid rgba(16,185,129,0.4)';
          e.target.style.boxShadow = '0 0 0 3px rgba(16,185,129,0.08)';
        }
      }}
      onBlur={(e) => {
        e.target.style.border = '1px solid rgba(255,255,255,0.08)';
        e.target.style.boxShadow = 'none';
      }}
    />
    {hint && <p style={{ color: '#334155', fontSize: 11, margin: 0 }}>{hint}</p>}
  </div>
);

// ─── Submit button ───────────────────────────────────────────────
const Btn = ({ loading, children, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={loading || disabled}
    style={{
      background: loading || disabled
        ? 'rgba(16,185,129,0.3)'
        : 'linear-gradient(135deg, #10b981, #059669)',
      color: '#fff', border: 'none', borderRadius: 12,
      padding: '12px 28px', fontSize: 14, fontWeight: 700,
      cursor: loading || disabled ? 'not-allowed' : 'pointer',
      display: 'inline-flex', alignItems: 'center', gap: 8,
      transition: 'opacity 0.2s',
    }}
  >
    {loading ? (
      <span style={{
        display: 'inline-block', width: 16, height: 16,
        borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)',
        borderTopColor: '#fff', animation: 'spin 0.7s linear infinite',
      }} />
    ) : children}
  </button>
);

// ─── Info row ───────────────────────────────────────────────────
const InfoRow = ({ label, value, valueColor }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  }}>
    <span style={{ color: '#64748b', fontSize: 13 }}>{label}</span>
    <span style={{ color: valueColor || '#94a3b8', fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>
      {value}
    </span>
  </div>
);

// ─── Password strength ───────────────────────────────────────────
const PasswordStrength = ({ value }) => {
  if (!value) return null;
  const len = value.length;
  const strong = len >= 10 && /[A-Z]/.test(value) && /[0-9]/.test(value);
  const medium = len >= 6;
  const label = strong ? '🟢 Mạnh' : medium ? '🟡 Trung bình' : '🔴 Quá ngắn';
  return <p style={{ color: '#64748b', fontSize: 12, margin: '4px 0 0' }}>{label}</p>;
};

// ═══════════════════════════════════════════════════════════════════
const SettingsPage = () => {
  const { user, loginSuccess, token } = useAuth();
  const [toast, setToast] = useState({ msg: '', type: '' });

  // Profile state
  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [pwForm, setPwForm] = useState({ old: '', newPw: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  // ── Save profile ─────────────────────────────────────────────
  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await apiUpdateProfile(name);
      // Cập nhật user trong AuthContext bằng cách gọi lại loginSuccess với token cũ + user mới
      loginSuccess(token, { ...user, name: res.user.name });
      showToast('✓ Cập nhật thông tin thành công');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Change password ──────────────────────────────────────────
  const handleChangePassword = async () => {
    if (pwForm.newPw !== pwForm.confirm) {
      return showToast('Mật khẩu mới không khớp', 'error');
    }
    if (pwForm.newPw.length < 6) {
      return showToast('Mật khẩu mới phải có ít nhất 6 ký tự', 'error');
    }
    setSavingPw(true);
    try {
      await apiChangePassword(pwForm.old, pwForm.newPw);
      setPwForm({ old: '', newPw: '', confirm: '' });
      showToast('✓ Đổi mật khẩu thành công');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  // ── Role badge ────────────────────────────────────────────────
  const roleColor = user?.role === 'admin' ? '#f59e0b' : '#10b981';
  const roleLabel = user?.role === 'admin' ? '👑 ADMIN' : '👁 VIEWER';

  // ── Account creation date ─────────────────────────────────────
  const createdAt = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
      })
    : '—';

  return (
    <div className="px-8 py-6 lg:px-12 lg:py-8 space-y-6">
      {/* Toast */}
      <Toast msg={toast.msg} type={toast.type} />

      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{ color: '#334155', fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase' }}>
            Tài khoản
          </span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">Settings</h1>
        <p style={{ color: '#475569', fontSize: 13, marginTop: 6 }}>
          Quản lý thông tin cá nhân và bảo mật tài khoản
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

        {/* ── Cột trái: Profile + Account Info ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Profile */}
          <Section title="Thông tin cá nhân" subtitle="Cập nhật tên hiển thị của bạn" icon="👤">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field
                label="Email"
                value={user?.email || ''}
                readOnly
                hint="Email không thể thay đổi"
              />
              <Field
                label="Tên hiển thị"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
              />

              {/* Avatar preview */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, #10b981, #3b82f6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontSize: 18, fontWeight: 800,
                }}>
                  {(name || user?.email || '?')[0].toUpperCase()}
                </div>
                <div>
                  <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 700, margin: 0 }}>
                    {name || 'Chưa đặt tên'}
                  </p>
                  <p style={{ color: '#475569', fontSize: 12, margin: '3px 0 0' }}>{user?.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Btn
                  loading={savingProfile}
                  onClick={handleSaveProfile}
                  disabled={name === (user?.name || '')}
                >
                  Lưu thay đổi
                </Btn>
              </div>
            </div>
          </Section>

          {/* Account Info */}
          <Section title="Thông tin tài khoản" subtitle="Chi tiết về tài khoản của bạn" icon="ℹ️">
            <div>
              <InfoRow label="Email" value={user?.email || '—'} />
              <InfoRow
                label="Vai trò"
                value={roleLabel}
                valueColor={roleColor}
              />
              <InfoRow label="User ID" value={user?.id ? `${String(user.id).slice(0, 8)}…` : '—'} />
              <InfoRow label="Ngày tạo" value={createdAt} />
              <InfoRow
                label="Trạng thái"
                value="✓ Hoạt động"
                valueColor="#10b981"
              />
            </div>
          </Section>
        </div>

        {/* ── Cột phải: Bảo mật ── */}
        <Section title="Bảo mật" subtitle="Thay đổi mật khẩu đăng nhập" icon="🔐">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field
              label="Mật khẩu hiện tại"
              type="password"
              value={pwForm.old}
              onChange={(e) => setPwForm((f) => ({ ...f, old: e.target.value }))}
              placeholder="••••••••"
            />

            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '4px 0' }} />

            <Field
              label="Mật khẩu mới"
              type="password"
              value={pwForm.newPw}
              onChange={(e) => setPwForm((f) => ({ ...f, newPw: e.target.value }))}
              placeholder="••••••••"
            />
            <PasswordStrength value={pwForm.newPw} />

            <Field
              label="Xác nhận mật khẩu mới"
              type="password"
              value={pwForm.confirm}
              onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
              placeholder="••••••••"
            />

            {/* Confirm match indicator */}
            {pwForm.newPw && pwForm.confirm && (
              <p style={{
                fontSize: 12, margin: 0,
                color: pwForm.newPw === pwForm.confirm ? '#10b981' : '#ef4444',
              }}>
                {pwForm.newPw === pwForm.confirm ? '✓ Mật khẩu khớp' : '✗ Mật khẩu không khớp'}
              </p>
            )}

            {/* Tips */}
            <div style={{
              padding: '14px 16px', borderRadius: 12,
              background: 'rgba(59,130,246,0.06)',
              border: '1px solid rgba(59,130,246,0.12)',
            }}>
              <p style={{ color: '#60a5fa', fontSize: 12, fontWeight: 600, margin: '0 0 6px' }}>
                💡 Gợi ý mật khẩu mạnh
              </p>
              <ul style={{ color: '#475569', fontSize: 12, margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
                <li>Tối thiểu 10 ký tự</li>
                <li>Kết hợp chữ hoa, chữ thường</li>
                <li>Có ít nhất một số (0–9)</li>
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <Btn
                loading={savingPw}
                onClick={handleChangePassword}
                disabled={!pwForm.old || !pwForm.newPw || !pwForm.confirm}
              >
                Đổi mật khẩu
              </Btn>
            </div>
          </div>
        </Section>

      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SettingsPage;
