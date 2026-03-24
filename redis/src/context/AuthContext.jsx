import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiGetMe } from '../api/authApi';

/**
 * AuthContext
 * ─────────────────────────────────────────────
 * Quản lý trạng thái đăng nhập toàn cục.
 *
 * State:
 *   token   — JWT string hoặc null
 *   user    — { id, email, name, role, createdAt } hoặc null
 *   loading — true khi đang kiểm tra token lúc khởi động
 *
 * Actions:
 *   loginSuccess(token, user) — lưu token vào localStorage + state
 *   logout()  — xóa token khỏi localStorage + reset state
 *
 * Race condition fix:
 *   Khi app load với token cũ đã hết hạn, useEffect gọi apiGetMe().
 *   Nếu user kịp login mới (OTP) trước khi apiGetMe fail, catch không được
 *   xóa token mới. Ta dùng loginVersion ref để phân biệt.
 */

const AuthContext = createContext(null);
const TOKEN_KEY = 'iot_token'; // key trong localStorage

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // kiểm tra token lúc khởi động

  // Mỗi lần loginSuccess gọi, tăng version lên. useEffect startup dùng
  // version lúc nó bắt đầu để quyết định có xóa token hay không.
  const loginVersionRef = useRef(0);

  // Khi app load lần đầu: đọc token từ localStorage rồi verify với server
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    const versionAtStart = loginVersionRef.current; // chụp version lúc bắt đầu fetch

    setToken(storedToken);
    apiGetMe()
      .then((data) => {
        // Nếu loginSuccess chưa được gọi thêm lần nào → version còn bằng nhau
        if (loginVersionRef.current === versionAtStart) {
          setUser(data.user);
        }
        // Nếu version khác → loginSuccess đã chạy → không override user mới
      })
      .catch(() => {
        // Chỉ clear token nếu chưa có login mới xảy ra trong lúc fetch
        if (loginVersionRef.current === versionAtStart) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
        // Nếu version khác → user đã login thành công → giữ nguyên
      })
      .finally(() => {
        // Luôn set loading = false để unblock PrivateRoute
        setLoading(false);
      });
  }, []);

  /**
   * Gọi sau khi verifyOtp / loginDirect thành công.
   * Lưu token vào localStorage để persist qua refresh.
   * Tăng loginVersion để báo cho useEffect startup biết có login mới.
   */
  const loginSuccess = useCallback((newToken, newUser) => {
    loginVersionRef.current += 1; // báo hiệu "đã có login mới"
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
    setLoading(false); // đảm bảo không còn bị chặn bởi loading state
  }, []);

  /** Đăng xuất: xóa token ở localStorage và reset state */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, loginSuccess, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/** Hook tiện lợi để dùng AuthContext */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
