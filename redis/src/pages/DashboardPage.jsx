import { useState, useEffect } from "react";
import { useDeviceContext } from "../context/DeviceContext";
import useDevices from "../hooks/useDevices";
import StatCard from "../components/common/StatCard";
import DeviceCard from "../components/devices/DeviceCard";
import Pagination from "../components/common/Pagination";
import DeviceDetailModal from "../components/devices/DeviceDetailModal";

const FILTERS = [
  { value: "",         label: "All" },
  { value: "active",   label: "Online" },
  { value: "warning",  label: "Warning" },
  { value: "inactive", label: "Offline" },
];

const FILTER_COLORS = {
  "":         { active: "#10b981", border: "#10b98130" },
  "active":   { active: "#10b981", border: "#10b98130" },
  "warning":  { active: "#f59e0b", border: "#f59e0b30" },
  "inactive": { active: "#ef4444", border: "#ef444430" },
};

const DashboardPage = () => {
  const { state } = useDeviceContext();
  const { stats } = state;
  const [now, setNow] = useState(new Date());
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [mounted, setMounted] = useState(false);

  const {
    devices, page, totalPages, total, loading, error,
    statusFilter, searchInput,
    setPage, setSearchInput, handleFilterChange,
  } = useDevices(12);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    return () => clearInterval(t);
  }, []);

  const totalDevices = (stats?.active ?? 0) + (stats?.warning ?? 0) + (stats?.inactive ?? 0);

  const statItems = [
    { label: "Total Devices", value: totalDevices || stats?.total, color: "#64748b", icon: "total" },
    {
      label: "Online", value: stats?.active, color: "#10b981", icon: "online",
      sub: totalDevices ? `${Math.round(((stats?.active ?? 0) / totalDevices) * 100)}% of total` : "",
    },
    { label: "Warning", value: stats?.warning, color: "#f59e0b", icon: "warning" },
    { label: "Offline", value: stats?.inactive, color: "#ef4444", icon: "offline" },
  ];

  const distItems = [
    { l: "Online",  v: stats?.active,   c: "#10b981" },
    { l: "Warning", v: stats?.warning,  c: "#f59e0b" },
    { l: "Offline", v: stats?.inactive, c: "#ef4444" },
  ];

  return (
    <div
      className="px-8 py-6 lg:px-12 lg:py-8 space-y-6"
      style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.4s ease" }}
    >

      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            {/* Live indicator */}
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <p className="text-[11px] tracking-[3px] text-slate-500 uppercase font-bold">
              Real-time Monitoring
            </p>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight leading-none">
            Dashboard
          </h1>
        </div>

        {/* Clock */}
        <div className="text-right">
          <div
            className="text-2xl font-mono font-black tabular-nums tracking-tight"
            style={{
              color: "white",
              textShadow: "0 0 20px rgba(16,185,129,0.3)",
            }}
          >
            {now.toLocaleTimeString("vi-VN")}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            {now.toLocaleDateString("vi-VN", {
              weekday: "long", day: "2-digit",
              month: "2-digit", year: "numeric",
            })}
          </div>
        </div>
      </div>

      {/* ── Stat Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: "20px" }}>
        {statItems.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* ── Distribution Bar ───────────────────────────── */}
      {totalDevices > 0 && (
        <div
          style={{
            borderRadius: 16,
            padding: "20px 24px",
            background: "linear-gradient(135deg, #0d1220 0%, #080d18 100%)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <p style={{ fontSize: 11, letterSpacing: 3, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>
              Status Distribution
            </p>
            <span style={{ fontSize: 12, fontFamily: "monospace", color: "#64748b" }}>
              {totalDevices.toLocaleString()} total
            </span>
          </div>

          {/* Bar */}
          <div style={{ height: 10, borderRadius: 999, overflow: "hidden", display: "flex", gap: 3, background: "rgba(255,255,255,0.03)" }}>
            {distItems.map(({ v, c }) => {
              const pct = ((v ?? 0) / totalDevices) * 100;
              return (
                <div
                  key={c}
                  style={{
                    height: "100%", borderRadius: 999,
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${c}cc, ${c})`,
                    boxShadow: `0 0 8px ${c}40`,
                    transition: "width 0.7s ease-out",
                  }}
                />
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 24, marginTop: 14 }}>
            {distItems.map(({ l, v, c }) => {
              const pct = Math.round(((v ?? 0) / totalDevices) * 100);
              return (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: c, boxShadow: `0 0 6px ${c}80`, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: "#94a3b8" }}>
                    {l}:{" "}
                    <span style={{ fontFamily: "monospace", fontWeight: 700, color: c }}>
                      {pct}%
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Search + Filter ────────────────────────────── */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {/* Search input */}
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <svg
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#475569" }}
            width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.65" y1="16.65" x2="21" y2="21" />
          </svg>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search device ID..."
            style={{
              width: "100%", borderRadius: 12,
              paddingLeft: 44, paddingRight: 16, paddingTop: 12, paddingBottom: 12,
              fontSize: 14, color: "white", background: "#0a0f1a",
              border: "1px solid rgba(255,255,255,0.08)",
              outline: "none", fontFamily: "monospace",
              transition: "border 0.2s, box-shadow 0.2s",
              boxSizing: "border-box",
            }}
            onFocus={(e) => {
              e.currentTarget.style.border = "1px solid rgba(16,185,129,0.35)";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.08)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Filter buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          {FILTERS.map((f) => {
            const isActive = statusFilter === f.value;
            const fc = FILTER_COLORS[f.value];
            return (
              <button
                key={f.value}
                onClick={() => handleFilterChange(f.value)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  ...(isActive
                    ? {
                        background: `${fc.active}18`,
                        border: `1px solid ${fc.border}`,
                        color: fc.active,
                        boxShadow: `0 0 12px ${fc.active}15`,
                      }
                    : {
                        background: "transparent",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#64748b",
                      })
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = "#94a3b8";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = "#64748b";
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Results count ──────────────────────────────── */}
      {!loading && (
        <div style={{ fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 8 }}>
          {error ? (
            <span className="text-red-400 flex items-center gap-1">
              <span>⚠</span> Error: {error}
            </span>
          ) : (
            <>
              <span>
                Showing{" "}
                <span className="text-slate-400 font-mono font-semibold">
                  {(page - 1) * 12 + 1}–{Math.min(page * 12, total)}
                </span>{" "}
                of{" "}
                <span className="text-slate-400 font-mono font-semibold">
                  {total.toLocaleString()}
                </span>{" "}
                devices
              </span>
              {statusFilter && (
                <>
                  <span className="text-slate-700">·</span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase"
                    style={{
                      background: `${FILTER_COLORS[statusFilter]?.active}15`,
                      color: FILTER_COLORS[statusFilter]?.active,
                      border: `1px solid ${FILTER_COLORS[statusFilter]?.active}25`,
                    }}
                  >
                    {statusFilter}
                  </span>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Device Grid ────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl"
              style={{
                background: "linear-gradient(135deg, #0d1220, #080d18)",
                border: "1px solid rgba(255,255,255,0.04)",
                animation: `pulse 1.8s ease-in-out ${i * 0.07}s infinite`,
              }}
            />
          ))}
        </div>
      ) : error ? (
        <div
          className="rounded-2xl p-10 text-center"
          style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.12)" }}
        >
          <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="text-red-400 text-sm font-bold">Unable to load devices</div>
          <div className="text-slate-600 text-xs mt-1">{error}</div>
          <div className="text-slate-700 text-xs mt-1.5">
            Check server at <span className="font-mono text-slate-500">localhost:3000</span>
          </div>
        </div>
      ) : devices.length === 0 ? (
        <div
          className="rounded-2xl p-12 text-center"
          style={{ background: "#0a0f1a", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="w-14 h-14 rounded-xl mx-auto mb-3 flex items-center justify-center" style={{ background: "rgba(255,255,255,0.03)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
              <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div className="text-slate-500 text-sm font-semibold">No devices found</div>
          {searchInput && <div className="text-slate-600 text-xs mt-1">Try a different search</div>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {devices.map((d) => (
            <DeviceCard key={d._id} device={d} onClick={setSelectedDeviceId} />
          ))}
        </div>
      )}

      {/* ── Pagination ─────────────────────────────────── */}
      {!loading && !error && (
        <Pagination page={page} totalPages={totalPages} total={total} limit={12} onPageChange={setPage} />
      )}

      {/* ── Modal ──────────────────────────────────────── */}
      <DeviceDetailModal deviceId={selectedDeviceId} onClose={() => setSelectedDeviceId(null)} />
    </div>
  );
};

export default DashboardPage;