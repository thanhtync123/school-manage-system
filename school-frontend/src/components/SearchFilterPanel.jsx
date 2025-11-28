import React, { useState, useMemo, useCallback } from "react";
import { isValidDate } from "../utils/validation";

/**
 * 🎯 Bộ lọc nâng cao (phiên bản chuẩn)
 * Props:
 *  - students, teachers, scores, conducts, activities, subjects
 *  - onFilter: callback trả về { students, scores, conducts, activities }
 */
export default function SearchFilterPanel({
  students = [],
  teachers = [],
  scores = [],
  conducts = [],
  activities = [],
  subjects = [],
  onFilter,
}) {
  const [filters, setFilters] = useState({
    name: "",
    classFilter: "",
    subjectId: "",
    teacherId: "",
    schoolYear: "",
    admissionFrom: "",
    admissionTo: "",
    minScore: "",
    maxScore: "",
    conductRank: "",
    activityType: "",
  });

  /** --- Danh sách combobox --- */
  const classList = useMemo(
    () =>
      Array.from(new Set(students.map((s) => s.classId || s.class || "")))
        .filter(Boolean)
        .sort(),
    [students]
  );

  const teacherList = useMemo(
    () =>
      teachers.map((t) => ({
        id: t.id,
        name: t.fullName || t.name || "Không rõ tên",
      })),
    [teachers]
  );

  const subjectList = useMemo(
    () =>
      subjects.map((sb) => ({
        id: sb.id,
        name: sb.name || sb.subjectName || "Môn học",
      })),
    [subjects]
  );

  /** --- Xử lý input --- */
  const handleChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  /** --- Lọc dữ liệu --- */
  const handleFilter = useCallback(() => {
    if (!students.length) return;

    let filteredStudents = [...students];

    // 🔹 Lọc theo tên
    if (filters.name.trim()) {
      const keyword = filters.name.trim().toLowerCase();
      filteredStudents = filteredStudents.filter((s) =>
        (s.fullName || s.name || "").toLowerCase().includes(keyword)
      );
    }

    // 🔹 Lọc theo lớp
    if (filters.classFilter) {
      filteredStudents = filteredStudents.filter(
        (s) => (s.classId || s.class) === filters.classFilter
      );
    }

    // 🔹 Lọc theo ngày nhập học
    if (filters.admissionFrom && !isValidDate(filters.admissionFrom)) {
      alert("⚠️ Ngày nhập học (từ) không hợp lệ!");
      return;
    }
    if (filters.admissionTo && !isValidDate(filters.admissionTo)) {
      alert("⚠️ Ngày nhập học (đến) không hợp lệ!");
      return;
    }
    if (filters.admissionFrom || filters.admissionTo) {
      filteredStudents = filteredStudents.filter((s) => {
        if (!s.admissionDate) return false;
        const d = new Date(s.admissionDate);
        const from = filters.admissionFrom ? new Date(filters.admissionFrom) : null;
        const to = filters.admissionTo ? new Date(filters.admissionTo) : null;
        if (from && d < from) return false;
        if (to && d > to) return false;
        return true;
      });
    }

    // 🔹 Lọc bảng điểm
    let filteredScores = scores.filter((sc) =>
      filteredStudents.some((s) => s.id === sc.studentId)
    );

    if (filters.subjectId) {
      filteredScores = filteredScores.filter((sc) => sc.subjectId === filters.subjectId);
    }

    const min = parseFloat(filters.minScore);
    const max = parseFloat(filters.maxScore);
    if (!isNaN(min)) filteredScores = filteredScores.filter((sc) => (Number(sc.avgScore) || 0) >= min);
    if (!isNaN(max)) filteredScores = filteredScores.filter((sc) => (Number(sc.avgScore) || 0) <= max);

    if (filters.teacherId) {
      filteredScores = filteredScores.filter((sc) => sc.teacherId === filters.teacherId);
    }

    if (filters.schoolYear) {
      filteredScores = filteredScores.filter((sc) => sc.schoolYear === filters.schoolYear);
    }

    // 🔹 Lọc hạnh kiểm
    let filteredConducts = conducts.filter((c) =>
      filteredStudents.some((s) => s.id === c.studentId)
    );
    if (filters.conductRank) {
      filteredConducts = filteredConducts.filter((c) => c.rank === filters.conductRank);
    }

    // 🔹 Lọc hoạt động
    let filteredActivities = activities.filter((a) =>
      filteredStudents.some((s) => s.id === a.studentId)
    );
    if (filters.activityType) {
      filteredActivities = filteredActivities.filter((a) => a.category === filters.activityType);
    }

    // 🔹 Trả kết quả
    onFilter?.({
      students: filteredStudents,
      scores: filteredScores,
      conducts: filteredConducts,
      activities: filteredActivities,
    });
  }, [filters, students, scores, conducts, activities, onFilter]);

  /** --- Reset toàn bộ --- */
  const handleReset = useCallback(() => {
    setFilters({
      name: "",
      classFilter: "",
      subjectId: "",
      teacherId: "",
      schoolYear: "",
      admissionFrom: "",
      admissionTo: "",
      minScore: "",
      maxScore: "",
      conductRank: "",
      activityType: "",
    });
    onFilter?.({ students, scores, conducts, activities });
  }, [students, scores, conducts, activities, onFilter]);

  return (
    <div style={panelStyle}>
      <h3 style={{ marginBottom: 15 }}>🎯 Bộ lọc nâng cao (học sinh & điểm)</h3>

      <div style={inputsContainer}>
        <input
          placeholder="Tên học sinh"
          value={filters.name}
          onChange={(e) => handleChange("name", e.target.value)}
          style={inputStyle}
        />

        <select value={filters.classFilter} onChange={(e) => handleChange("classFilter", e.target.value)} style={inputStyle}>
          <option value="">-- Lớp --</option>
          {classList.map((cl) => <option key={cl} value={cl}>{cl}</option>)}
        </select>

        <select value={filters.subjectId} onChange={(e) => handleChange("subjectId", e.target.value)} style={inputStyle}>
          <option value="">-- Môn học --</option>
          {subjectList.map((sb) => <option key={sb.id} value={sb.id}>{sb.name}</option>)}
        </select>

        <select value={filters.teacherId} onChange={(e) => handleChange("teacherId", e.target.value)} style={inputStyle}>
          <option value="">-- Giáo viên phụ trách --</option>
          {teacherList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>

        <input type="number" placeholder="Điểm TB min" value={filters.minScore} onChange={(e) => handleChange("minScore", e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Điểm TB max" value={filters.maxScore} onChange={(e) => handleChange("maxScore", e.target.value)} style={inputStyle} />

        <select value={filters.conductRank} onChange={(e) => handleChange("conductRank", e.target.value)} style={inputStyle}>
          <option value="">-- Hạnh kiểm --</option>
          <option value="Tốt">Tốt</option>
          <option value="Khá">Khá</option>
          <option value="Trung bình">Trung bình</option>
          <option value="Yếu">Yếu</option>
        </select>

        <select value={filters.activityType} onChange={(e) => handleChange("activityType", e.target.value)} style={inputStyle}>
          <option value="">-- Loại hoạt động --</option>
          <option value="Cuộc thi">Cuộc thi</option>
          <option value="Hoạt động phong trào">Hoạt động phong trào</option>
          <option value="Khác">Khác</option>
        </select>

        <input type="text" placeholder="Năm học (VD: 2024-2025)" value={filters.schoolYear} onChange={(e) => handleChange("schoolYear", e.target.value)} style={inputStyle} />

        <input type="date" placeholder="Ngày nhập học từ" value={filters.admissionFrom} onChange={(e) => handleChange("admissionFrom", e.target.value)} style={inputStyle} />
        <input type="date" placeholder="Ngày nhập học đến" value={filters.admissionTo} onChange={(e) => handleChange("admissionTo", e.target.value)} style={inputStyle} />
      </div>

      <div style={buttonsContainer}>
        <button onClick={handleFilter} style={buttonStyle}>🔍 Lọc</button>
        <button onClick={handleReset} style={{ ...buttonStyle, backgroundColor: "#f44336" }}>♻️ Reset</button>
      </div>
    </div>
  );
}

/* ---------- Style ---------- */
const panelStyle = { marginBottom: 30, padding: 15, border: "1px solid #ccc", borderRadius: 8, boxShadow: "0 2px 6px rgba(0,0,0,0.05)", backgroundColor: "#fff" };
const inputsContainer = { display: "flex", flexWrap: "wrap", gap: 10 };
const buttonsContainer = { marginTop: 10, display: "flex", gap: 10 };
const inputStyle = { padding: 8, border: "1px solid #ccc", borderRadius: 4, minWidth: 160, flex: "1" };
const buttonStyle = { padding: "8px 16px", border: "none", borderRadius: 4, backgroundColor: "#8884d8", color: "#fff", cursor: "pointer" };
