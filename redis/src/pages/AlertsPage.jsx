import { useState, useEffect } from "react";
import useDevices from "../hooks/useDevices";
import { useDeviceContext } from "../context/DeviceContext";
import StatusBadge from "../components/common/StatusBadge";
import DeviceDetailModal from "../components/devices/DeviceDetailModal";
import Pagination from "../components/common/Pagination";
import { timeAgo } from "../utils/helpers";

/* ── Alert severity badge ───────────────────────────────────────── */
const SeverityChip = ({ status }) => {
  const cfg =
    status === "warning"
      ? { label: "WARNING", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)" }
      : { label: "OFFLINE", color: "#ef4444", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)" };
  return (
    <span
      style={{
        fontSize: 10, fontWeight: 800, letterSpacing: 2,
        padding: "3px 10px", borderRadius: 999,
        background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color,
      }}
    >
      {cfg.label}
    </span>
  );
};

/* ── Metric mini pill ───────────────────────────────────────────── */
const MetaPill = ({ icon, value, unit, color }) => (
  <span
    style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 12, fontFamily: "monospace", fontWeight: 600,
      color, padding: "2px 8px", borderRadius: 8,
      background: `${color}12`, border: `1px solid ${color}20`,
    }}
  >
    {icon} {value}{unit}
  </span>
);

/* ── Alert row ──────────────────────────────────────────────────── */
const AlertRow = ({ device, index, onClick }) => {
  const isWarning = device.status === "warning";
  const accentColor = isWarning ? "#f59e0b" : "#ef4444";
  const meta = device.metadata;

  return (
    <div
      onClick={() => onClick(device.deviceId)}
      style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "14px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        cursor: "pointer",
        transition: "background 0.15s",
        animation: `fadeIn 0.3s ease-out ${index * 0.04}s both`,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {/* Accent dot */}
      <div
        style={{
          width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
          background: accentColor,
          boxShadow: `0 0 8px ${accentColor}80`,
        }}
      />

      {/* Device ID */}
      <div style={{ flex: "0 0 180px", minWidth: 0 }}>
        <div style={{ fontFamily: "monospace", fontWeight: 700, color: "white", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {device.deviceId}
        </div>
        <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
          {timeAgo(device.timestamp)}
        </div>
      </div>

      {/* Status */}
      <div style={{ flex: "0 0 90px" }}>
        <SeverityChip status={device.status} />
      </div>

      {/* Metrics */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1 }}>
        {meta ? (
          <>
            <MetaPill icon="⚡" value={meta.battery} unit="%" color={meta.battery < 20 ? "#ef4444" : meta.battery < 50 ? "#f59e0b" : "#10b981"} />
            <MetaPill icon="📡" value={meta.signal} unit="%" color={meta.signal < 30 ? "#ef4444" : meta.signal < 60 ? "#a78bfa" : "#3b82f6"} />
            <MetaPill icon="🌡" value={meta.temperature} unit="°" color={meta.temperature > 70 ? "#ef4444" : meta.temperature > 50 ? "#f59e0b" : "#06b6d4"} />
          </>
        ) : (
          <span style={{ fontSize: 12, color: "#334155" }}>No sensor data</span>
        )}
      </div>

      {/* Arrow */}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </div>
  );
};

/* ── Page ──────────────────────────────────────────────────────── */
const AlertsPage = () => {
  const { state } = useDeviceContext();
  const { stats } = state;
  const [activeTab, setActiveTab] = useState("all"); // "all" | "warning" | "inactive"
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [mounted, setMounted] = useState(false);

  const statusFilter = activeTab === "all" ? "" : activeTab;
  const { devices, page, totalPages, total, loading, error, setPage } = useDevices(20, statusFilter);

  // Override filter to only show warning+inactive on "all"
  const {
    devices: alertDevices,
    page: alertPage,
    totalPages: alertTotalPages,
    total: alertTotal,
    loading: alertLoading,
    error: alertError,
    setPage: setAlertPage,
  } = useDevices(20);

  useEffect(() => { setMounted(true); }, []);

  const warningCount = stats?.warning ?? 0;
  const offlineCount = stats?.inactive ?? 0;
  const totalAlerts = warningCount + offlineCount;

  const tabs = [
    { key: "all",      label: "All Alerts", count: totalAlerts,   color: "#94a3b8" },
    { key: "warning",  label: "Warning",    count: warningCount,  color: "#f59e0b" },
    { key: "inactive", label: "Offline",    count: offlineCount,  color: "#ef4444" },
  ];

  // Determine which hook data to use
  const isAll = activeTab === "all";
  const shownDevices    = isAll ? alertDevices.filter(d => d.status !== "active")    : devices;
  const shownTotal      = isAll ? alertTotal                                           : total;
  const shownLoading    = isAll ? alertLoading                                         : loading;
  const shownError      = isAll ? alertError                                           : error;
  const shownPage       = isAll ? alertPage                                            : page;
  const shownTotalPages = isAll ? alertTotalPages                                      : totalPages;
  const shownSetPage    = isAll ? setAlertPage                                         : setPage;

  return (
    <div
      className="px-8 py-6 lg:px-12 lg:py-8 space-y-6"
      style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.4s ease" }}
    >
      {/* ── Header ────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              style={{
                fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
                fontWeight: 700, color: totalAlerts > 0 ? "#ef4444" : "#64748b",
              }}
            >
              {totalAlerts > 0 ? "⚠ Attention Required" : "All Clear"}
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight leading-none">
            Alerts
          </h1>
        </div>

        {/* Summary chips */}
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ textAlign: "center", padding: "10px 20px", borderRadius: 14, background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.18)" }}>
            <div style={{ fontSize: 22, fontFamily: "monospace", fontWeight: 800, color: "#f59e0b" }}>
              {warningCount.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: "#78716c", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginTop: 2 }}>Warning</div>
          </div>
          <div style={{ textAlign: "center", padding: "10px 20px", borderRadius: 14, background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}>
            <div style={{ fontSize: 22, fontFamily: "monospace", fontWeight: 800, color: "#ef4444" }}>
              {offlineCount.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: "#6b7280", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginTop: 2 }}>Offline</div>
          </div>
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 0 }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "10px 18px",
                fontSize: 13, fontWeight: 700,
                cursor: "pointer", transition: "all 0.15s",
                background: "transparent",
                border: "none",
                borderBottom: isActive ? `2px solid ${tab.color}` : "2px solid transparent",
                color: isActive ? tab.color : "#475569",
                marginBottom: -1,
                display: "flex", alignItems: "center", gap: 8,
              }}
            >
              {tab.label}
              {tab.count > 0 && (
                <span style={{
                  fontSize: 10, fontWeight: 800, fontFamily: "monospace",
                  padding: "2px 6px", borderRadius: 6,
                  background: isActive ? `${tab.color}20` : "rgba(255,255,255,0.05)",
                  color: isActive ? tab.color : "#64748b",
                }}>
                  {tab.count.toLocaleString()}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Alert list ────────────────────────────────────── */}
      <div
        style={{
          borderRadius: 16, overflow: "hidden",
          background: "linear-gradient(135deg, #0d1220 0%, #080d18 100%)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* List header */}
        <div style={{
          display: "flex", gap: 16, padding: "10px 20px",
          background: "rgba(255,255,255,0.02)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          {["", "Device ID", "Severity", "Sensor Data", ""].map((h, i) => (
            <div
              key={i}
              style={{
                fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
                fontWeight: 700, color: "#334155",
                flex: i === 0 ? "0 0 8px" : i === 1 ? "0 0 180px" : i === 2 ? "0 0 90px" : i === 3 ? 1 : "0 0 14px",
              }}
            >
              {h}
            </div>
          ))}
        </div>

        {/* Rows */}
        {shownLoading ? (
          <div style={{ padding: "12px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 52, borderRadius: 10 }} />
            ))}
          </div>
        ) : shownError ? (
          <div style={{ padding: 40, textAlign: "center", color: "#ef4444", fontSize: 14 }}>
            ⚠ {shownError}
          </div>
        ) : shownDevices.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
            <div style={{ color: "#10b981", fontWeight: 700, fontSize: 15 }}>No alerts — all devices healthy!</div>
            <div style={{ color: "#334155", fontSize: 12, marginTop: 6 }}>All devices are reporting normally</div>
          </div>
        ) : (
          shownDevices.map((d, i) => (
            <AlertRow key={d._id} device={d} index={i} onClick={setSelectedDeviceId} />
          ))
        )}
      </div>

      {/* ── Pagination ────────────────────────────────────── */}
      {!shownLoading && !shownError && shownTotalPages > 1 && (
        <Pagination
          page={shownPage}
          totalPages={shownTotalPages}
          total={shownTotal}
          limit={20}
          onPageChange={shownSetPage}
        />
      )}

      {/* ── Modal ─────────────────────────────────────────── */}
      <DeviceDetailModal deviceId={selectedDeviceId} onClose={() => setSelectedDeviceId(null)} />
    </div>
  );
};

export default AlertsPage;
