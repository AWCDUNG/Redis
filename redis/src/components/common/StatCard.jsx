import { useEffect, useRef } from "react";

const ICON_MAP = {
  total: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
    </svg>
  ),
  online: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  warning: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  offline: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
};

/* Animated counter hook */
function useCountUp(target, duration = 900) {
  const ref = useRef(null);
  const prev = useRef(0);

  useEffect(() => {
    if (target == null || isNaN(target)) return;
    const start = prev.current;
    const end = Number(target);
    prev.current = end;
    if (start === end) return;

    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * eased);
      if (ref.current) ref.current.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);

  return ref;
}

const StatCard = ({ label, value, color, icon, sub }) => {
  const countRef = useCountUp(value);
  const svgIcon = ICON_MAP[icon] || null;

  return (
    <div
      className="relative overflow-hidden rounded-2xl group cursor-default select-none"
      style={{
        background: `linear-gradient(145deg, ${color}0f 0%, #0a0f1a 60%)`,
        border: `1px solid ${color}22`,
        transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
        boxShadow: `0 0 0 transparent`,
        padding: "24px 28px",
        minHeight: "160px",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = `0 8px 32px ${color}18, 0 0 0 1px ${color}30`;
        e.currentTarget.style.borderColor = `${color}40`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 0 0 transparent";
        e.currentTarget.style.borderColor = `${color}22`;
      }}
    >
      {/* Corner glow */}
      <div
        className="absolute -top-8 -right-8 w-24 h-24 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}18 0%, transparent 70%)` }}
      />

      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.015] rounded-2xl"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Header row */}
      <div className="relative z-10 flex items-start justify-between mb-4">
        <div className="flex items-center gap-2.5">
          {/* Pulse dot (only for online) */}
          {icon === "online" && (
            <span className="relative flex h-2.5 w-2.5">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                style={{ backgroundColor: color }}
              />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: color }} />
            </span>
          )}
          <span
            style={{ color: `${color}cc`, fontSize: "13px", letterSpacing: "2px", textTransform: "uppercase", fontWeight: 700 }}
          >
            {label}
          </span>
        </div>

        {svgIcon && (
          <div
            style={{
              width: 44, height: 44,
              borderRadius: 12,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              background: `${color}18`,
              color,
              border: `1px solid ${color}28`,
            }}
          >
            {svgIcon}
          </div>
        )}
      </div>

      {/* Value */}
      <div className="relative z-10">
        <span
          ref={countRef}
          className="text-[2.6rem] leading-none font-black font-mono tracking-tighter tabular-nums"
          style={{ color }}
        >
          {value != null ? Number(value).toLocaleString() : "—"}
        </span>
      </div>

      {/* Sub text */}
      {sub && (
        <div className="relative z-10 mt-3 flex items-center gap-2">
          <div
            className="h-px flex-1 rounded"
            style={{ background: `linear-gradient(90deg, ${color}40, transparent)` }}
          />
          <span className="text-xs font-semibold font-mono" style={{ color: `${color}90` }}>
            {sub}
          </span>
        </div>
      )}

      {/* Bottom accent bar */}
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl"
        style={{
          background: `linear-gradient(90deg, ${color}70 0%, ${color}30 50%, transparent 100%)`,
        }}
      />
    </div>
  );
};

export default StatCard;