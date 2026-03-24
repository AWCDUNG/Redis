import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * PrivateRoute
 * ─────────────────────────────────────────────
 * Bảo vệ các route cần đăng nhập.
 *
 * - Nếu đang kiểm tra token (loading) → hiện spinner
 * - Nếu chưa có token → tự redirect về /login
 * - Nếu đã có token → render children bình thường
 *
 * Dùng trong App.jsx:
 *   <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
 */
const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();

  // Đang kiểm tra token → hiện màn loading để tránh flash redirect
  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: '3px solid rgba(16,185,129,0.2)',
              borderTopColor: '#10b981',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px',
            }}
          />
          <p style={{ color: '#64748b', fontSize: 14 }}>Đang xác thực...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  // Chưa đăng nhập → redirect về login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;
