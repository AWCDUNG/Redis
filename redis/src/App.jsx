import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DeviceProvider } from "./context/DeviceContext";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/auth/PrivateRoute";
import Sidebar from "./components/layout/Sidebar";

// Pages — Public (auth)
import LoginPage    from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OtpPage      from "./pages/OtpPage";

// Pages — Private (cần đăng nhập)
import DashboardPage from "./pages/DashboardPage";
import HistoryPage   from "./pages/HistoryPage";
import SearchPage    from "./pages/SearchPage";
import AlertsPage    from "./pages/AlertsPage";
import SettingsPage  from "./pages/SettingsPage";

/**
 * Layout dành cho các trang dashboard (có Sidebar)
 * Render bên trong PrivateRoute nên chắc chắn đã đăng nhập
 */
const AppLayout = ({ children }) => (
  <div className="flex min-h-screen" style={{ background: "var(--bg-primary)" }}>
    <Sidebar />
    <main
      className="flex-1 min-h-screen overflow-y-auto"
      style={{ marginLeft: "var(--sidebar-width)" }}
    >
      {children}
    </main>
  </div>
);

const App = () => (
  // AuthProvider ngoài cùng — cung cấp token/user toàn app
  <AuthProvider>
    {/* DeviceProvider chỉ cần trong private area, nhưng để đây để đơn giản */}
    <DeviceProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public routes ─────────────────────────────── */}
          <Route path="/login"    element={<LoginPage />}    />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/otp"      element={<OtpPage />}      />

          {/* ── Private routes (yêu cầu đăng nhập) ─────────
              PrivateRoute kiểm tra token:
              - Đang load  → spinner
              - Chưa login → redirect /login
              - Đã login   → render AppLayout + trang  */}
          <Route path="/" element={
            <PrivateRoute>
              <AppLayout><DashboardPage /></AppLayout>
            </PrivateRoute>
          } />
          <Route path="/history" element={
            <PrivateRoute>
              <AppLayout><HistoryPage /></AppLayout>
            </PrivateRoute>
          } />
          <Route path="/search" element={
            <PrivateRoute>
              <AppLayout><SearchPage /></AppLayout>
            </PrivateRoute>
          } />
          <Route path="/alerts" element={
            <PrivateRoute>
              <AppLayout><AlertsPage /></AppLayout>
            </PrivateRoute>
          } />
          <Route path="/settings" element={
            <PrivateRoute>
              <AppLayout><SettingsPage /></AppLayout>
            </PrivateRoute>
          } />

          {/* Fallback — redirect về dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DeviceProvider>
  </AuthProvider>
);

export default App;