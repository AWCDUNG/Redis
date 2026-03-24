const Pagination = ({ page, totalPages, total, limit, onPageChange }) => {
  if (totalPages <= 1) return null;

  const buildPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [1];
    if (page > 3) pages.push("…a");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("…b");
    pages.push(totalPages);
    return pages;
  };

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const ArrowBtn = ({ direction, disabled, onClick }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 disabled:opacity-25 disabled:cursor-not-allowed"
      style={{
        background: disabled ? "transparent" : "var(--bg-card)",
        border: `1px solid ${disabled ? "transparent" : "var(--border-default)"}`,
        color: disabled ? "#475569" : "#94a3b8",
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.borderColor = "var(--border-hover)";
          e.currentTarget.style.color = "#e2e8f0";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.borderColor = "var(--border-default)";
          e.currentTarget.style.color = "#94a3b8";
        }
      }}
    >
      {direction === "prev" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      )}
      {direction === "prev" ? "Previous" : "Next"}
      {direction === "next" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 6 15 12 9 18" />
        </svg>
      )}
    </button>
  );

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-5">
      {/* Info text */}
      <span className="text-xs text-slate-500">
        Showing{" "}
        <span className="text-slate-300 font-mono font-medium">{from}–{to}</span>{" "}
        of <span className="text-slate-300 font-mono font-medium">{total}</span> devices
      </span>

      {/* Page buttons */}
      <div className="flex items-center gap-1">
        <ArrowBtn direction="prev" disabled={page === 1} onClick={() => onPageChange(page - 1)} />

        <div className="flex items-center gap-0.5 mx-1">
          {buildPages().map((p, i) =>
            typeof p === "string" ? (
              <span key={p} className="px-1.5 text-slate-600 text-xs">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className="w-9 h-9 rounded-xl text-xs font-medium transition-all duration-200"
                style={
                  p === page
                    ? {
                        background: "linear-gradient(135deg, #10b981, #059669)",
                        color: "#fff",
                        fontWeight: 700,
                        boxShadow: "0 4px 12px rgba(16,185,129,0.3)",
                      }
                    : {
                        background: "transparent",
                        color: "#64748b",
                      }
                }
                onMouseEnter={(e) => {
                  if (p !== page) {
                    e.currentTarget.style.background = "var(--bg-card)";
                    e.currentTarget.style.color = "#e2e8f0";
                  }
                }}
                onMouseLeave={(e) => {
                  if (p !== page) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#64748b";
                  }
                }}
              >
                {p}
              </button>
            )
          )}
        </div>

        <ArrowBtn direction="next" disabled={page === totalPages} onClick={() => onPageChange(page + 1)} />
      </div>
    </div>
  );
};

export default Pagination;
