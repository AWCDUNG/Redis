import { useEffect } from "react";
import StatusBadge from "../common/StatusBadge";
import { formatDateTime, STATUS_COLOR, timeAgo } from "../../utils/helpers";
import useDeviceDetail from "../../hooks/useDeviceDetail";

/* ── Sparkline Chart (SVG) ──────────────────────────────────────── */
const Sparkline = ({ data, color, height = 56 }) => {
  if (!data || data.length < 2) return null;
  const w = 300, h = height;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pad = 4;

  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return [x, y];
  });

  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${path} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;

  const last = pts[pts.length - 1];

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`sg${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg${color.replace("#", "")})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Last point dot */}
      <circle cx={last[0]} cy={last[1]} r="4" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
    </svg>
  );
};

/* ── Metric Chart Card ──────────────────────────────────────────── */
const MetricChart = ({ label, icon, data, color, unit, current }) => {
  const avg = data?.length ? Math.round(data.reduce((a, b) => a + b, 0) / data.length) : 0;
  const max = data?.length ? Math.max(...data) : 0;
  const min = data?.length ? Math.min(...data) : 0;

  return (
    <div style={{
      borderRadius: 14,
      padding: "16px 18px",
      background: `linear-gradient(135deg, ${color}08 0%, #080d18 100%)`,
      border: `1px solid ${color}20`,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{icon}</span>
          <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>{label}</span>
        </div>
        <span style={{ fontSize: 22, fontFamily: "monospace", fontWeight: 800, color }}>{current}{unit}</span>
      </div>

      {/* Sparkline */}
      <div style={{ borderRadius: 8, overflow: "hidden", marginBottom: 10 }}>
        <Sparkline data={data} color={color} height={52} />
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 0 }}>
        {[["Min", min], ["Avg", avg], ["Max", max]].map(([k, v]) => (
          <div key={k} style={{ flex: 1, textAlign: "center", padding: "6px 0", borderRight: k !== "Max" ? `1px solid ${color}15` : "none" }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{k}</div>
            <div style={{ fontSize: 15, fontFamily: "monospace", fontWeight: 700, color: `${color}cc`, marginTop: 2 }}>{v}{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Timeline Item ──────────────────────────────────────────────── */
const TimelineItem = ({ entry, isLast }) => {
  const cfg = STATUS_COLOR[entry.status] ?? {};
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{
          width: 12, height: 12, borderRadius: "50%", marginTop: 4, flexShrink: 0,
          background: cfg.hex ?? "#555",
          boxShadow: `0 0 8px ${cfg.hex ?? "#555"}60`,
          border: "2px solid #0d1220",
        }} />
        {!isLast && <div style={{ width: 1, flex: 1, marginTop: 4, background: "rgba(255,255,255,0.06)" }} />}
      </div>
      <div style={{ paddingBottom: 16, flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <StatusBadge status={entry.status} />
          <span style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace" }}>
            {formatDateTime(entry.timestamp)}
          </span>
        </div>
        {entry.metadata && (
          <div style={{ display: "flex", gap: 16, marginTop: 6, fontSize: 12, color: "#94a3b8" }}>
            <span>⚡ <b style={{ color: "#10b981" }}>{entry.metadata.battery}%</b></span>
            <span>📡 <b style={{ color: "#3b82f6" }}>{entry.metadata.signal}%</b></span>
            <span>🌡 <b style={{ color: "#f59e0b" }}>{entry.metadata.temperature}°C</b></span>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Modal ──────────────────────────────────────────────────────── */
const DeviceDetailModal = ({ deviceId, onClose }) => {
  const { detail, loading, error, lookup } = useDeviceDetail();

  useEffect(() => { if (deviceId) lookup(deviceId); }, [deviceId]);
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  if (!deviceId) return null;

  const cfg = detail ? STATUS_COLOR[detail.latestStatus] : null;

  // Extract time-series data from history (oldest → newest)
  const history = detail?.history ? [...detail.history].reverse() : [];
  const batteryData  = history.map(h => h.metadata?.battery ?? 0);
  const signalData   = history.map(h => h.metadata?.signal ?? 0);
  const tempData     = history.map(h => h.metadata?.temperature ?? 0);

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "90vw", maxWidth: 960, maxHeight: "90vh",
          borderRadius: 20, overflow: "hidden",
          background: "#0a0e1a",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
          display: "flex", flexDirection: "column",
          animation: "slideUp 0.3s ease-out",
        }}
      >
        {/* ── Header ──────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 28px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <div>
            <p style={{ fontSize: 10, letterSpacing: 3, color: "#64748b", textTransform: "uppercase", fontWeight: 700, marginBottom: 6 }}>Device Detail</p>
            <h3 style={{ fontFamily: "monospace", fontWeight: 800, color: "white", fontSize: 22, margin: 0 }}>{deviceId}</h3>
          </div>
          <button
            onClick={onClose}
            style={{ width: 36, height: 36, borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "white"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#94a3b8"; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Body ──────────────────────────────────────── */}
        <div style={{ overflow: "auto", flex: 1, padding: "24px 28px" }}>

          {/* Loading */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[80, 180, 200].map(h => (
                <div key={h} className="skeleton" style={{ height: h, borderRadius: 14 }} />
              ))}
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div style={{ borderRadius: 12, padding: "16px 20px", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#f87171", fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
              {error}
            </div>
          )}

          {/* Content */}
          {detail && !loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* ── Status bar ────────────────────────── */}
              <div style={{
                borderRadius: 14, padding: "18px 22px",
                background: `linear-gradient(135deg, ${cfg?.hex}0a 0%, #080d18 100%)`,
                border: `1px solid ${cfg?.hex}20`,
                display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap",
              }}>
                <div>
                  <p style={{ fontSize: 10, letterSpacing: 3, color: "#64748b", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Current Status</p>
                  <StatusBadge status={detail.latestStatus} size="lg" />
                </div>
                <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>Last Seen</p>
                    <p style={{ fontSize: 15, color: "#e2e8f0", fontFamily: "monospace", fontWeight: 600 }}>{timeAgo(detail.lastSeen)}</p>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>Records</p>
                    <p style={{ fontSize: 15, color: "#e2e8f0", fontFamily: "monospace", fontWeight: 600 }}>{detail.total}</p>
                  </div>
                  {detail.metadata && (<>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>Battery</p>
                      <p style={{ fontSize: 15, fontFamily: "monospace", fontWeight: 700, color: "#10b981" }}>{detail.metadata.battery}%</p>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>Signal</p>
                      <p style={{ fontSize: 15, fontFamily: "monospace", fontWeight: 700, color: "#3b82f6" }}>{detail.metadata.signal}%</p>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>Temp</p>
                      <p style={{ fontSize: 15, fontFamily: "monospace", fontWeight: 700, color: "#f59e0b" }}>{detail.metadata.temperature}°C</p>
                    </div>
                  </>)}
                </div>
              </div>

              {/* ── Charts 3 columns ─────────────────── */}
              {history.length > 1 && (
                <div>
                  <p style={{ fontSize: 10, letterSpacing: 3, color: "#64748b", textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>
                    Sensor History — last {history.length} records
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    <MetricChart label="Battery" icon="⚡" data={batteryData} color="#10b981" unit="%" current={detail.metadata?.battery ?? "—"} />
                    <MetricChart label="Signal" icon="📡" data={signalData} color="#3b82f6" unit="%" current={detail.metadata?.signal ?? "—"} />
                    <MetricChart label="Temperature" icon="🌡" data={tempData} color="#f59e0b" unit="°" current={detail.metadata?.temperature ?? "—"} />
                  </div>
                </div>
              )}

              {/* ── Timeline ─────────────────────────── */}
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <p style={{ fontSize: 10, letterSpacing: 3, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Change History</p>
                  <span style={{ fontSize: 12, color: "#475569", fontFamily: "monospace" }}>
                    {detail.history.length}/{detail.total} records
                  </span>
                </div>
                {detail.history.length === 0 ? (
                  <p style={{ color: "#475569", fontSize: 14, textAlign: "center", padding: "32px 0" }}>No history available</p>
                ) : (
                  <div style={{ borderRadius: 14, padding: "16px 20px", background: "#080d18", border: "1px solid rgba(255,255,255,0.05)" }}>
                    {detail.history.map((h, i) => (
                      <TimelineItem key={h._id ?? i} entry={h} isLast={i === detail.history.length - 1} />
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeviceDetailModal;
