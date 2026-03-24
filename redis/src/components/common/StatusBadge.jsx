import { STATUS_COLOR, STATUS_LABEL } from "../../utils/helpers";

const StatusBadge = ({ status, size = "sm" }) => {
  const cfg = STATUS_COLOR[status] ?? { hex: "#666", badge: "bg-gray-600 text-white" };

  const sizes = {
    sm: "px-3 py-1 text-xs gap-1.5",
    lg: "px-4 py-1.5 text-sm gap-2",
  };

  return (
    <span
      className={`${sizes[size]} rounded-full font-bold uppercase tracking-wider inline-flex items-center`}
      style={{
        background: `${cfg.hex}15`,
        color: cfg.hex,
        border: `1px solid ${cfg.hex}30`,
      }}
    >
      <span
        className="rounded-full flex-shrink-0"
        style={{
          width: size === "lg" ? 8 : 6,
          height: size === "lg" ? 8 : 6,
          background: cfg.hex,
          boxShadow: `0 0 6px ${cfg.hex}60`,
        }}
      />
      {STATUS_LABEL[status] ?? status?.toUpperCase()}
    </span>
  );
};

export default StatusBadge;
