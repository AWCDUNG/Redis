// ─── Status helpers ────────────────────────────────────────────────
export const STATUS_LABEL = {
  active: "ONLINE",
  inactive: "OFFLINE",
  warning: "WARNING",
};

export const STATUS_COLOR = {
  active: { hex: "#10b981", glow: "#10b98133", text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", badge: "bg-emerald-500 text-black" },
  inactive: { hex: "#ef4444", glow: "#ef444433", text: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30", badge: "bg-red-500 text-white" },
  warning: { hex: "#f59e0b", glow: "#f59e0b33", text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30", badge: "bg-amber-500 text-black" },
};

// ─── Time formatters ────────────────────────────────────────────────
export const timeAgo = (timestamp) => {
  const diff = Math.floor((Date.now() - new Date(timestamp)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export const formatTime = (timestamp) =>
  new Date(timestamp).toLocaleTimeString("vi-VN", {
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });

export const formatDateTime = (timestamp) =>
  new Date(timestamp).toLocaleString("vi-VN");
