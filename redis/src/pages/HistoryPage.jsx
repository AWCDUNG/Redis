import { useState, useEffect } from "react";
import StatusBadge from "../components/common/StatusBadge";
import { formatDateTime, STATUS_COLOR, timeAgo } from "../utils/helpers";
import useDeviceDetail from "../hooks/useDeviceDetail";
import MiniGauge from "../components/common/MiniGauge";
/* ── Mini Gauge ─────────────────────────────────────────────────── */


/* ── Timeline ───────────────────────────────────────────────────── */
const HistoryTimeline = ({ history }) => {
  if (!history?.length) return (
    <div className="text-center py-10">
      <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: "rgba(148,163,184,0.06)" }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      </div>
      <p className="text-slate-600 text-sm">No history available</p>
    </div>
  );

  return (
    <div className="space-y-0">
      {history.map((h, i) => {
        const cfg = STATUS_COLOR[h.status] ?? {};
        return (
          <div key={h._id ?? i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                style={{
                  background: cfg.hex ?? "#555",
                  boxShadow: `0 0 8px ${cfg.hex ?? "#555"}50`,
                  border: "2px solid var(--bg-card)",
                }}
              />
              {i < history.length - 1 && (
                <div className="w-px flex-1 mt-1" style={{ background: "var(--border-subtle)" }} />
              )}
            </div>
            <div className="pb-4 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={h.status} />
                <span className="text-[10px] text-slate-500 font-mono">{formatDateTime(h.timestamp)}</span>
              </div>
              {h.metadata && (
                <div className="flex gap-4 mt-2 text-xs text-slate-400">
                  <span>⚡ {h.metadata.battery}%</span>
                  <span>📡 {h.metadata.signal}%</span>
                  <span>🌡 {h.metadata.temperature}°C</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Page ────────────────────────────────────────────────────────── */
const HistoryPage = () => {
  const [input, setInput] = useState("");
  const { detail, loading, error,  lookup } = useDeviceDetail();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) lookup(input.trim().toUpperCase());
  };

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") setInput(""); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const cfg = detail ? STATUS_COLOR[detail.latestStatus] : null;

  return (
    <div className="max-w-3xl space-y-6" style={{ padding: "32px 48px" }}>
      {/* Header */}
      <div>
        <p className="text-xs tracking-[3px] text-slate-500 uppercase font-semibold mb-2">
          Lookup
        </p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Device History
        </h1>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1 relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.65" y1="16.65" x2="21" y2="21" />
          </svg>
          <input
            id="history-search-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. DEVICE_00001"
            className="w-full rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all duration-200 font-mono"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-default)",
            }}
            onFocus={(e) => { e.target.style.borderColor = "rgba(16,185,129,0.3)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--border-default)"; }}
          />
        </div>
        <button
          id="history-search-btn"
          type="submit"
          disabled={!input.trim() || loading}
          className="px-6 py-3 font-bold text-sm rounded-xl transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "#fff",
            boxShadow: "0 4px 12px rgba(16,185,129,0.25)",
          }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Loading
            </span>
          ) : "Search"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div
          className="rounded-xl p-4 text-sm text-red-400 flex items-center gap-3"
          style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="h-28 skeleton rounded-2xl" />
          <div className="h-48 skeleton rounded-2xl" />
        </div>
      )}

      {/* Detail */}
      {detail && !loading && (
        <div className="space-y-5 animate-fade-in">
          {/* Current status card */}
          <div
            className="rounded-2xl p-5"
            style={{
              background: `${cfg?.hex}06`,
              border: `1px solid ${cfg?.hex}18`,
            }}
          >
            <p className="text-xs tracking-[3px] text-slate-500 uppercase font-semibold mb-3">
              Current Status
            </p>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-white font-bold text-xl">{detail.deviceId}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Last seen: <span className="text-slate-400 font-mono">{timeAgo(detail.lastSeen)}</span>
                </div>
              </div>
              <StatusBadge status={detail.latestStatus} size="lg" />
            </div>

            {detail.metadata && (
              <div className="flex gap-4 pt-4" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                <MiniGauge label="Battery" value={detail.metadata.battery} max={100} color="#10b981" icon="⚡" />
                <MiniGauge label="Signal" value={detail.metadata.signal} max={100} color="#3b82f6" icon="📡" />
                <MiniGauge label="Temp °C" value={detail.metadata.temperature} max={100} color="#f59e0b" icon="🌡" />
              </div>
            )}
          </div>

          {/* History timeline */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs tracking-[3px] text-slate-500 uppercase font-semibold">
                Change History
              </p>
              <span className="text-xs text-slate-500 font-mono">
                {detail.history.length}/{detail.total} records
              </span>
            </div>
            <HistoryTimeline history={detail.history} />
          </div>
        </div>
      )}

      {/* Empty state */}
      {!detail && !loading && !error && (
        <div className="text-center py-20">
          <div
            className="w-20 h-20 rounded-3xl mx-auto mb-5 flex items-center justify-center"
            style={{ background: "rgba(148,163,184,0.04)", border: "1px solid var(--border-subtle)" }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.5">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15.5 14" />
            </svg>
          </div>
          <div className="text-slate-500 text-sm font-medium">Enter a Device ID to view history</div>
          <div className="text-slate-600 text-xs mt-2 font-mono">
            e.g. DEVICE_00001 → DEVICE_10000
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
