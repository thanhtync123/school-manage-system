import { useState, useEffect, useCallback, useRef } from "react";
import {
  getAllByType,
  loadEntireDB,
  checkConsistencyReport,
  validateAllFromDB
} from "../utils/dbUtils";

/**
 * 🧠 useLocalData
 * Hook quản lý dữ liệu cục bộ (LocalForage)
 * ----------------------------------------------------
 * ✅ Tự động tải tất cả dữ liệu theo schema chuẩn.
 * ✅ Có hàm refresh() để làm mới dữ liệu sau khi CRUD.
 * ✅ Kiểm tra dữ liệu hợp lệ & consistency giữa các bảng.
 * ✅ Giảm tải (debounce) khi refresh liên tục.
 * ✅ Dễ mở rộng khi thêm loại dữ liệu mới.
 */

export default function useLocalData() {
  const [data, setData] = useState({
    students: [],
    teachers: [],
    schools: [],
    classes: [],
    subjects: [],
    scores: [],
    conducts: [],
    activities: [],
    awards: []
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [consistencyReport, setConsistencyReport] = useState([]);

  // Dùng ref để debounce refresh (ngăn gọi liên tục)
  const refreshTimeout = useRef(null);

  // ===============================
  // 🔹 Hàm load toàn bộ dữ liệu
  // ===============================
  const refresh = useCallback(async (options = { full: false }) => {
    setLoading(true);
    setError(null);

    try {
      let db;
      if (options.full) {
        // Tải tất cả từ localforage một lượt (nhanh hơn nhiều lần gọi)
        db = await loadEntireDB();
      } else {
        // Gọi riêng từng loại nếu cần (ít dùng)
        const [
          students,
          teachers,
          schools,
          classes,
          subjects,
          scores,
          conducts,
          activities,
          awards
        ] = await Promise.all([
          getAllByType("student"),
          getAllByType("teacher"),
          getAllByType("school"),
          getAllByType("class"),
          getAllByType("subject"),
          getAllByType("score"),
          getAllByType("conduct"),
          getAllByType("activity"),
          getAllByType("award")
        ]);

        db = {
          students,
          teachers,
          schools,
          classes,
          subjects,
          scores,
          conducts,
          activities,
          awards
        };
      }

      // Kiểm tra consistency
      const consistency = await checkConsistencyReport();
      setConsistencyReport(consistency.errors || []);

      // Validate dữ liệu tổng thể
      const validationSummary = await validateAllFromDB();
      if (validationSummary.totalErrors > 0) {
        console.warn("⚠️ Dữ liệu có lỗi validation:", validationSummary.errors);
      }

      setData(db);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("❌ Lỗi khi load dữ liệu:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ===============================
  // 🔹 Hàm debounce refresh
  // ===============================
  const safeRefresh = useCallback(
    (delay = 300) => {
      if (refreshTimeout.current) clearTimeout(refreshTimeout.current);
      refreshTimeout.current = setTimeout(() => refresh({ full: true }), delay);
    },
    [refresh]
  );

  // ===============================
  // 🔹 Auto-load khi khởi động
  // ===============================
  useEffect(() => {
    refresh({ full: true });
    return () => {
      if (refreshTimeout.current) clearTimeout(refreshTimeout.current);
    };
  }, [refresh]);

  // ===============================
  // 🔹 Trả kết quả
  // ===============================
  return {
    data,
    loading,
    error,
    lastUpdated,
    consistencyReport,
    refresh: safeRefresh
  };
}
