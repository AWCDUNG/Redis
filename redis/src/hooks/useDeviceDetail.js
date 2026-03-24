import { useState } from "react";
import { fetchDeviceById } from "../api/deviceApi";

/**
 * Custom hook để tra cứu chi tiết + lịch sử 1 thiết bị cụ thể.
 */
const useDeviceDetail = () => {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queriedId, setQueriedId] = useState(null);

  const lookup = async (deviceId, limit = 30) => {
    if (!deviceId) return;
    setLoading(true);
    setError(null);
    setDetail(null);
    setQueriedId(deviceId);
    try {
      const data = await fetchDeviceById(deviceId, limit);
      if (data.error) throw new Error(data.error);
      setDetail(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setDetail(null);
    setError(null);
    setQueriedId(null);
  };

  return { detail, loading, error, queriedId, lookup, reset };
};

export default useDeviceDetail;
