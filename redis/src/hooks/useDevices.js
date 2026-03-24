import { useState, useEffect, useCallback } from "react";
import { fetchDevices } from "../api/deviceApi";

/**
 * Custom hook quản lý danh sách devices với phân trang, filter, search.
 * Tự động refresh mỗi 5s. Debounce search 500ms.
 */
const useDevices = (initialLimit = 12) => {
  const [devices, setDevices] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(initialLimit);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true); // true → hiện skeleton ngay lần đầu render
  const [error, setError] = useState(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Load devices + auto-refresh mỗi 5s
  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchDevices(page, limit, statusFilter, search);
        if (isMounted) {
          setDevices(data.data || []);
          setTotalPages(data.totalPages || 1);
          setTotal(data.total || 0);
          setError(null);
        }
      } catch (e) {
        if (isMounted) setError(e.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => { isMounted = false; clearInterval(t); };
  }, [page, limit, statusFilter, search]);

  const handleFilterChange = useCallback((s) => {
    setStatusFilter(s);
    setPage(1);
  }, []);

  return {
    devices, page, totalPages, total, loading, error,
    statusFilter, searchInput,
    setPage,
    setSearchInput,
    handleFilterChange,
  };
};

export default useDevices;
