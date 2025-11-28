import { useState, useEffect, useMemo } from "react";

/**
 * 🎯 useFilteredData
 * --------------------------------------------------
 * Hook lọc dữ liệu nâng cao cho dashboard / báo cáo.
 *
 * Nhận vào: { students, scores, conducts, activities }
 * Trả về:
 *   - filtered: dữ liệu sau khi lọc
 *   - setFiltered: hàm cập nhật kết quả lọc (từ SearchFilterPanel)
 *   - academicData: trung bình điểm học sinh (cho biểu đồ)
 *   - conductData: thống kê hạnh kiểm (pie chart)
 *   - activityStats: thống kê hoạt động (bar chart)
 */

export default function useFilteredData({
  students = [],
  scores = [],
  conducts = [],
  activities = []
}) {
  const [filtered, setFiltered] = useState({
    students,
    scores,
    conducts,
    activities
  });

  // --- Cập nhật filtered mỗi khi dữ liệu gốc thay đổi ---
  useEffect(() => {
    setFiltered({ students, scores, conducts, activities });
  }, [students, scores, conducts, activities]);

  // ==========================================================
  // 🧠 1. Dữ liệu học tập (tính điểm TB từng học sinh)
  // ==========================================================
  const academicData = useMemo(() => {
    if (!filtered.students?.length) return [];

    return filtered.students.map((s) => {
      const sScores = filtered.scores.filter((sc) => sc.studentId === s.id);
      if (sScores.length === 0) return { name: s.fullName || s.name, avg: 0 };

      // Tính TB cộng điểm trung bình từng môn
      const totalAvg = sScores.reduce((sum, sc) => sum + (+sc.avgScore || 0), 0);
      const avg = totalAvg / sScores.length;

      return {
        id: s.id,
        name: s.fullName || s.name || "Không rõ tên",
        class: s.class || s.className || "—",
        avg: +avg.toFixed(2)
      };
    });
  }, [filtered.students, filtered.scores]);

  // ==========================================================
  // 🌟 2. Dữ liệu hạnh kiểm (thống kê theo xếp loại)
  // ==========================================================
  const conductData = useMemo(() => {
    const counts = filtered.conducts.reduce((acc, c) => {
      const rank = c.rank || "Chưa đánh giá";
      acc[rank] = (acc[rank] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filtered.conducts]);

  // ==========================================================
  // 🏆 3. Dữ liệu hoạt động (thống kê loại hoạt động)
  // ==========================================================
  const activityStats = useMemo(() => {
    const stats = filtered.activities.reduce((acc, a) => {
      const cat = a.category || "Khác";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  }, [filtered.activities]);

  // ==========================================================
  // 🎯 4. Tóm tắt nhanh cho dashboard
  // ==========================================================
  const summary = useMemo(() => ({
    totalStudents: filtered.students.length,
    totalScores: filtered.scores.length,
    totalActivities: filtered.activities.length,
    totalConducts: filtered.conducts.length,
    avgScoreOverall:
      filtered.scores.length > 0
        ? (
            filtered.scores.reduce((sum, sc) => sum + (+sc.avgScore || 0), 0) /
            filtered.scores.length
          ).toFixed(2)
        : 0
  }), [filtered]);

  // ==========================================================
  // 🔁 Trả ra kết quả
  // ==========================================================
  return {
    filtered,
    setFiltered,
    academicData,
    conductData,
    activityStats,
    summary
  };
}
