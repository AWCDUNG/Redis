const API_BASE =
  import.meta.env.VITE_API_BASE?.replace('/api/device', '') || 'http://localhost:3000';

const AUTH_BASE = `${API_BASE}/api/auth`;

/**
 * Helper fetch cho auth — tự động gắn token nếu có.
 * Ném lỗi với message từ server nếu response không ok.
 */
const authFetch = async (path, options = {}) => {
  const token = localStorage.getItem('iot_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${AUTH_BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    // Ném lỗi với message từ server để hiện cho user
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  return data;
};

// ─── Auth Endpoints ──────────────────────────────────────────────

/** Đăng ký tài khoản mới */
export const apiRegister = (email, password, name = '') =>
  authFetch('/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });

/** Đăng nhập — trả về email để dùng ở bước verifyOtp */
export const apiLogin = (email, password) =>
  authFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

/** Xác nhận OTP — trả về { token, user } */
export const apiVerifyOtp = (email, code) =>
  authFetch('/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });

/** Lấy thông tin user hiện tại (cần token) */
export const apiGetMe = () => authFetch('/me');

/** [DEV] Đăng nhập trực tiếp không qua OTP — chỉ dùng dev */
export const apiLoginDirect = (email, password) =>
  authFetch('/login-direct', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

/** Cập nhật tên hiển thị (cần token) */
export const apiUpdateProfile = (name) =>
  authFetch('/profile', {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  });

/** Đổi mật khẩu (cần token) */
export const apiChangePassword = (oldPassword, newPassword) =>
  authFetch('/change-password', {
    method: 'POST',
    body: JSON.stringify({ oldPassword, newPassword }),
  });
