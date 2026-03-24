import { useState } from "react";
import useDevices from "../hooks/useDevices";
import StatusBadge from "../components/common/StatusBadge";
import Pagination from "../components/common/Pagination";
import DeviceDetailModal from "../components/devices/DeviceDetailModal";
import { timeAgo } from "../utils/helpers";

const FILTERS = [
  { value: "",         label: "All" },
  { value: "active",   label: "Online" },
  { value: "warning",  label: "Warning" },
  { value: "inactive", label: "Offline" },
];

const SearchPage = () => {
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const {
    devices, page, totalPages, total, loading,
    statusFilter, searchInput,
    setPage, setSearchInput, handleFilterChange,
  } = useDevices(20);

  return (
    <div className="space-y-5 max-w-400" style={{ padding: "32px 48px" }}>
      {/* Header */}
      <div>
        <p className="text-xs tracking-[3px] text-slate-500 uppercase font-semibold mb-2">
          Query
        </p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Search Devices
        </h1>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-55 relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.65" y1="16.65" x2="21" y2="21" />
          </svg>
          <input
            id="search-page-input"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by Device ID (prefix)..."
            className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition-all duration-200 font-mono"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-default)",
            }}
            onFocus={(e) => { e.target.style.borderColor = "rgba(16,185,129,0.3)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--border-default)"; }}
          />
        </div>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              id={`search-filter-${f.value || "all"}`}
              onClick={() => handleFilterChange(f.value)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap"
              style={
                statusFilter === f.value
                  ? {
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      color: "#fff",
                      border: "1px solid transparent",
                      boxShadow: "0 4px 12px rgba(16,185,129,0.25)",
                    }
                  : {
                      background: "transparent",
                      color: "#64748b",
                      border: "1px solid var(--border-default)",
                    }
              }
              onMouseEnter={(e) => {
                if (statusFilter !== f.value) {
                  e.currentTarget.style.borderColor = "var(--border-hover)";
                  e.currentTarget.style.color = "#e2e8f0";
                }
              }}
              onMouseLeave={(e) => {
                if (statusFilter !== f.value) {
                  e.currentTarget.style.borderColor = "var(--border-default)";
                  e.currentTarget.style.color = "#64748b";
                }
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-slate-400">
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Searching...
          </span>
        ) : (
          <>
            Found <span className="text-slate-300 font-mono font-medium">{total}</span> devices
            {searchInput && (
              <span className="text-slate-400">
                {" "}matching "<span className="text-white font-mono">{searchInput}</span>"
              </span>
            )}
          </>
        )}
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border-subtle)" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "var(--bg-card)" }}>
              {[
                { label: "Device ID",   key: "id",      className: "" },
                { label: "Status",      key: "status",  className: "" },
                { label: "Battery",     key: "battery", className: "hidden sm:table-cell" },
                { label: "Signal",      key: "signal",  className: "hidden md:table-cell" },
                { label: "Temperature", key: "temp",    className: "hidden md:table-cell" },
                { label: "Last Seen",   key: "seen",    className: "" },
                { label: "",            key: "arrow",   className: "w-10" },
              ].map((col) => (
                <th
                  key={col.key}
                  className={`text-left px-4 py-4 text-xs tracking-[2px] uppercase font-semibold text-slate-500 ${col.className}`}
                  style={{ borderBottom: "1px solid var(--border-subtle)" }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && devices.length === 0 ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-4"><div className="h-3.5 skeleton w-28" /></td>
                  <td className="px-4 py-4"><div className="h-3.5 skeleton w-16" /></td>
                  <td className="px-4 py-4 hidden sm:table-cell"><div className="h-3.5 skeleton w-10" /></td>
                  <td className="px-4 py-4 hidden md:table-cell"><div className="h-3.5 skeleton w-10" /></td>
                  <td className="px-4 py-4 hidden md:table-cell"><div className="h-3.5 skeleton w-10" /></td>
                  <td className="px-4 py-4"><div className="h-3.5 skeleton w-14" /></td>
                  <td className="px-4 py-4" />
                </tr>
              ))
            ) : devices.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16">
                  <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: "rgba(148,163,184,0.06)" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
                      <circle cx="11" cy="11" r="7" />
                      <line x1="16.65" y1="16.65" x2="21" y2="21" />
                    </svg>
                  </div>
                  <div className="text-slate-600 text-sm">No devices found</div>
                </td>
              </tr>
            ) : (
              devices.map((d, i) => (
                <tr
                  key={d._id}
                  onClick={() => setSelectedDeviceId(d.deviceId)}
                  className="cursor-pointer transition-colors duration-150 group"
                  style={{
                    borderBottom: i < devices.length - 1 ? "1px solid var(--border-subtle)" : "none",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-hover)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <td className="px-4 py-4 font-mono text-white text-sm font-medium">{d.deviceId}</td>
                  <td className="px-4 py-4"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-4 text-slate-300 font-mono text-sm hidden sm:table-cell">{d.metadata?.battery ?? "—"}%</td>
                  <td className="px-4 py-4 text-slate-300 font-mono text-sm hidden md:table-cell">{d.metadata?.signal ?? "—"}%</td>
                  <td className="px-4 py-4 text-slate-300 font-mono text-sm hidden md:table-cell">{d.metadata?.temperature ?? "—"}°C</td>
                  <td className="px-4 py-4 text-slate-400 text-xs">{timeAgo(d.timestamp)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <svg
                      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                      className="text-slate-700 group-hover:text-slate-400 transition-all duration-200 group-hover:translate-x-0.5 inline-block"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} total={total} limit={20} onPageChange={setPage} />

      <DeviceDetailModal
        deviceId={selectedDeviceId}
        onClose={() => setSelectedDeviceId(null)}
      />
    </div>
  );
};

export default SearchPage;
