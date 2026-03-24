import { NavLink, useNavigate } from "react-router-dom";
import { useDeviceContext } from "../../context/DeviceContext";
import { useAuth } from "../../context/AuthContext";

/* ── SVG Icon components ────────────────────────────────────────── */
const IconDashboard = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const IconSettings = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const IconHistory = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
  </svg>
);

const IconSearch = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="16.65" y1="16.65" x2="21" y2="21" />
  </svg>
);

const IconAlert = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const NAV = [
  { to: "/",         icon: <IconDashboard />, label: "Dashboard",  end: true },
  { to: "/history",  icon: <IconHistory />,   label: "Lịch sử"              },
  { to: "/search",   icon: <IconSearch />,    label: "Tìm kiếm"             },
  { to: "/alerts",   icon: <IconAlert />,     label: "Alerts",    alert: true },
  { to: "/settings", icon: <IconSettings />,  label: "Settings"             }, // ← thêm dòng này
];


/* ── Sidebar — fixed width 280px ────────────────────────────────── */
const Sidebar = () => {
  const { state } = useDeviceContext();
  const { stats, queueLength } = state;
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const total = (stats?.active ?? 0) + (stats?.warning ?? 0) + (stats?.inactive ?? 0);
  const alertCount = (stats?.warning ?? 0) + (stats?.inactive ?? 0);

  const statItems = [
    { label: "Online",  value: stats?.active,   color: "#10b981" },
    { label: "Warning", value: stats?.warning,  color: "#f59e0b" },
    { label: "Offline", value: stats?.inactive, color: "#ef4444" },
  ];

  const queuePercent = Math.min(((queueLength ?? 0) / 500) * 100, 100);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Lấy chữ đầu của email để hiện avatar
  const avatarLetter = (user?.name || user?.email || '?')[0].toUpperCase();

  return (
    <aside className="fixed top-0 left-0 h-screen flex flex-col z-50 bg-[#070b14] border-r  border-white/6" style={{ width: "var(--sidebar-width)" }}>

      {/* ── Brand ───────────────────────────────────── */}
      <div style={{ padding: "28px 28px 22px" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #10b981, #3b82f6)", boxShadow: "0 4px 12px rgba(16,185,129,0.35)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">IoT Monitor</h1>
            <p className="text-[11px] text-slate-500 tracking-wider uppercase mt-0.5">Device Platform</p>
          </div>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2.5 mt-4 px-3 py-2 rounded-xl bg-emerald-500/6 border border-emerald-500/12">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-emerald-400 text-xs font-semibold">Live</span>
          {total > 0 && (
            <span className="ml-auto text-xs font-mono text-slate-400 font-semibold">{total.toLocaleString()}</span>
          )}
        </div>
      </div>

      {/* ── Divider ─────────────────────────────────── */}
      <div style={{ margin: "0 24px", height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Navigation ──────────────────────────────── */}
      <nav className="flex-1 space-y-2" style={{ padding: "20px 16px" }}>
        <p className="text-[10px] tracking-[3px] uppercase text-slate-600 font-semibold px-3 mb-2">Menu</p>
        {NAV.map(({ to, icon, label, end, alert }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? alert
                    ? "text-amber-300 bg-amber-500/10 border border-amber-500/20 shadow-sm shadow-amber-500/10"
                    : "text-white bg-emerald-500/12 border border-emerald-500/20 shadow-sm shadow-emerald-500/10"
                  : "text-slate-500 hover:text-slate-200 hover:bg-white/4 border border-transparent"
              }`
            }
            style={{ padding: "14px 16px" }}
          >
            <span className="shrink-0 w-5 flex justify-center">{icon}</span>
            <span className="flex-1">{label}</span>
            {alert && alertCount > 0 && (
              <span
                style={{
                  fontSize: 10, fontWeight: 800, fontFamily: "monospace",
                  minWidth: 20, textAlign: "center",
                  padding: "2px 6px", borderRadius: 999,
                  background: "rgba(239,68,68,0.18)",
                  color: "#ef4444",
                  border: "1px solid rgba(239,68,68,0.3)",
                }}
              >
                {alertCount > 999 ? "999+" : alertCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User Panel + Logout ──────────────────────── */}
      <div style={{
        margin: "0 16px 16px",
        borderRadius: 14,
        border: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(255,255,255,0.02)",
        padding: "14px 16px",
      }}>
        {/* Avatar + info */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "linear-gradient(135deg, #10b981, #3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: 14, fontWeight: 800, flexShrink: 0,
          }}>
            {avatarLetter}
          </div>
          <div style={{ overflow: "hidden", flex: 1 }}>
            <p style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.name || "User"}
            </p>
            <p style={{ color: "#475569", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.email || ""}
            </p>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            background: "rgba(239,68,68,0.07)",
            border: "1px solid rgba(239,68,68,0.15)",
            borderRadius: 10,
            padding: "9px 14px",
            color: "#ef4444",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.14)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.07)"}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
