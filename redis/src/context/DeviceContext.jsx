import { createContext, useContext, useReducer, useEffect } from "react";
import { fetchStats, fetchQueueLength } from "../api/deviceApi";

// ─── Initial state ──────────────────────────────────────────────────
const initialState = {
  stats: null,           // { active, inactive, warning, total }
  queueLength: null,     // số item đang chờ trong Redis
  loading: false,
  error: null,
};

// ─── Reducer ────────────────────────────────────────────────────────
const reducer = (state, action) => {
  switch (action.type) {
    case "SET_STATS":
      return { ...state, stats: action.payload };
    case "SET_QUEUE":
      return { ...state, queueLength: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

// ─── Context ────────────────────────────────────────────────────────
const DeviceContext = createContext(null);

export const DeviceProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Poll stats mỗi 5s
  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchStats();
        dispatch({ type: "SET_STATS", payload: data });
      } catch (e) {
        dispatch({ type: "SET_ERROR", payload: e.message });
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  // Poll queue length mỗi 2s
  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchQueueLength();
        dispatch({ type: "SET_QUEUE", payload: data.queueLength });
      } catch (_) {}
    };
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <DeviceContext.Provider value={{ state, dispatch }}>
      {children}
    </DeviceContext.Provider>
  );
};

// ─── Hook ───────────────────────────────────────────────────────────
export const useDeviceContext = () => {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error("useDeviceContext must be inside DeviceProvider");
  return ctx;
};
