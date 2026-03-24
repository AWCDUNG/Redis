const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:3000/api/device";

// ─── Fetch wrapper ─────────────────────────────────────────────────
const apiFetch = async (path) => {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
};

// ─── Endpoints ─────────────────────────────────────────────────────
export const fetchStats = () => apiFetch("/stats");

export const fetchQueueLength = () => apiFetch("/queue-length");

export const fetchDevices = (page = 1, limit = 12, status = "", search = "") => {
  const params = new URLSearchParams({ page, limit });
  if (status) params.append("status", status);
  if (search) params.append("search", search);
  return apiFetch(`/all?${params}`);
};

export const fetchDeviceById = (deviceId, limit = 30) =>
  apiFetch(`/${deviceId}?limit=${limit}`);

export const fetchHealth = () =>
  fetch(`${API_BASE.replace("/api/device", "")}/health`).then((r) => r.json());
