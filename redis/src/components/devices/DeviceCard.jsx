import StatusBadge from "../common/StatusBadge";
import { STATUS_COLOR, timeAgo } from "../../utils/helpers";

const BATTERY_COLOR = (v) => v > 50 ? "#10b981" : v > 20 ? "#f59e0b" : "#ef4444";
const SIGNAL_COLOR  = (v) => v > 60 ? "#3b82f6" : v > 30 ? "#a78bfa" : "#64748b";
const TEMP_COLOR    = (v) => v > 70 ? "#ef4444" : v > 50 ? "#f59e0b" : "#06b6d4";

const MetricBar = ({ icon, label, value, unit, color }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{icon}</span>
        <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold">{label}</span>
      </div>
      <span className="text-sm font-mono font-bold" style={{ color }}>
        {value}<span className="text-slate-500 font-normal text-xs">{unit}</span>
      </span>
    </div>
    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${Math.min(value, 100)}%`,
          background: `linear-gradient(90deg, ${color}90, ${color})`,
          boxShadow: `0 0 6px ${color}50`,
        }}
      />
    </div>
  </div>
);

const DeviceCard = ({ device, onClick }) => {
  const cfg = STATUS_COLOR[device.status] ?? {};
  const hex = cfg.hex ?? "#64748b";
  const meta = device.metadata;

  const battColor = meta ? BATTERY_COLOR(meta.battery) : hex;
  const sigColor  = meta ? SIGNAL_COLOR(meta.signal)   : hex;
  const tmpColor  = meta ? TEMP_COLOR(meta.temperature): hex;

  return (
    <div
      onClick={() => onClick(device.deviceId)}
      className="group relative  cursor-pointer transition-all duration-200 overflow-hidden"
      style={{
        background: `linear-gradient(145deg, ${hex}0a 0%, #080d18 70%)`,
        border: `1px solid ${hex}18`,
        transform: "translateY(0)",
        boxShadow: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = `0 12px 32px ${hex}18, 0 0 0 1px ${hex}35`;
        e.currentTarget.style.borderColor = `${hex}35`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = `${hex}18`;
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, ${hex}80, ${hex}20, transparent)` }}
      />

      {/* Corner glow */}
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full pointer-events-none opacity-60"
        style={{ background: `radial-gradient(circle, ${hex}14 0%, transparent 70%)` }}
      />

      <div className="relative" style={{ padding: "20px 24px" }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="min-w-0 flex-1 pr-2">
            <div className="text-white font-black text-sm font-mono tracking-tight leading-tight break-all pr-1">{device.deviceId}</div>
            <div className="flex items-center gap-1.5 mt-1">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span className="text-xs text-slate-500 font-mono">{timeAgo(device.timestamp)}</span>
            </div>
          </div>
          <StatusBadge status={device.status} />
        </div>

        {/* Divider */}
        <div className="mb-4" style={{ height: "1px", background: `linear-gradient(90deg, ${hex}20, transparent)` }} />

        {/* Metric bars */}
        {meta && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <MetricBar icon="⚡" label="Battery" value={meta.battery}     unit="%" color={battColor} />
            <MetricBar icon="📡" label="Signal"  value={meta.signal}      unit="%" color={sigColor}  />
            <MetricBar icon="🌡" label="Temp"    value={meta.temperature} unit="°" color={tmpColor}  />
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 pt-3 flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <span className="text-xs tracking-[2px] uppercase font-bold" style={{ color: `${hex}70` }}>
            View Details
          </span>
          <div
            className="w-5 h-5 rounded-lg flex items-center justify-center transition-all duration-200 group-hover:translate-x-0.5"
            style={{ background: `${hex}15`, border: `1px solid ${hex}25` }}
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={hex} strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceCard;