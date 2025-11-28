import React, { useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";
import { useAuth } from "../utils/AuthContext";
import { SUBJECTS } from "../utils/subjects";
import "react-toastify/dist/ReactToastify.css";



export default function ScoreForm({ students = [], onSaved }) {
  const { user } = useAuth();
  const canEdit = user?.role === "Admin" || user?.role === "Giáo viên";

  const [studentId, setStudentId] = useState("");
  const [className, setClassName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("Tiểu học");
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [subject, setSubject] = useState("");
  const [scoreRegular, setScoreRegular] = useState("");
  const [scoreMidterm, setScoreMidterm] = useState("");
  const [scoreFinal, setScoreFinal] = useState("");
  const [conduct, setConduct] = useState("Tốt");
  const [note, setNote] = useState("");

  // --- Tính điểm trung bình ---
  const average = (() => {
    const r = parseFloat(scoreRegular) || 0;
    const m = parseFloat(scoreMidterm) || 0;
    const f = parseFloat(scoreFinal) || 0;
    return ((r + m * 2 + f * 3) / 6).toFixed(2);
  })();

  // --- Xếp loại học lực ---
  const academicRank = (() => {
    const avg = parseFloat(average);
    if (avg >= 8.0) return "Giỏi";
    if (avg >= 6.5) return "Khá";
    if (avg >= 5.0) return "Trung bình";
    if (avg >= 3.5) return "Yếu";
    return "Kém";
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return toast.error("Bạn không có quyền nhập bảng điểm!");

    if (!studentId) return toast.error("Vui lòng chọn học sinh!");
    if (!subject) return toast.error("Vui lòng chọn môn học!");
    if ([scoreRegular, scoreMidterm, scoreFinal].some(s => s !== "" && (isNaN(s) || s < 0 || s > 10)))
      return toast.error("Điểm phải từ 0 đến 10!");

    const id = "score_" + Date.now();
    const doc = {
      id,
      type: "score",
      studentId,
      className,
      gradeLevel,
      year,
      subject,
      scoreRegular: parseFloat(scoreRegular) || 0,
      scoreMidterm: parseFloat(scoreMidterm) || 0,
      scoreFinal: parseFloat(scoreFinal) || 0,
      average: parseFloat(average),
      academicRank,
      conduct,
      note,
      createdAt: new Date().toISOString(),
    };

    try {
      await localforage.setItem(id, JSON.stringify(doc));
      toast.success("✅ Đã lưu bảng điểm!");
      // reset form
      setStudentId(""); setClassName(""); setGradeLevel("Tiểu học");
      setYear(new Date().getFullYear().toString());
      setSubject(""); setScoreRegular(""); setScoreMidterm(""); setScoreFinal("");
      setConduct("Tốt"); setNote("");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu bảng điểm: " + err.message);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 6, marginBottom: 20 }}>
      <h3>📘 Nhập bảng điểm</h3>
      {!canEdit && <p style={{ color: "red" }}>Bạn không có quyền nhập/sửa bảng điểm.</p>}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          Học sinh<span style={{ color: "red" }}>*</span>:
          <select value={studentId} onChange={e => setStudentId(e.target.value)} disabled={!canEdit}>
            <option value="">-- Chọn học sinh --</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>
                {s.fullName || s.name} ({s.className || s.class})
              </option>
            ))}
          </select>
        </label>

        <label>
          Lớp:
          <input
            value={className}
            onChange={e => setClassName(e.target.value)}
            placeholder="VD: 5A, 9B..."
            disabled={!canEdit}
          />
        </label>

        <label>
          Cấp học:
          <select value={gradeLevel} onChange={e => setGradeLevel(e.target.value)} disabled={!canEdit}>
            <option>Tiểu học</option>
            <option>THCS</option>
            <option>THPT</option>
          </select>
        </label>

        <label>
          Năm học:
          <input
            value={year}
            onChange={e => setYear(e.target.value)}
            placeholder="VD: 2024-2025"
            disabled={!canEdit}
          />
        </label>

        <label>
          Môn học<span style={{ color: "red" }}>*</span>:
          <select value={subject} onChange={e => setSubject(e.target.value)} disabled={!canEdit}>
            <option value="">-- Chọn môn học --</option>
            {SUBJECTS[gradeLevel]?.map(sub => <option key={sub}>{sub}</option>)}
          </select>
        </label>

        <label>
          Điểm thường:
          <input type="number" step="0.1" value={scoreRegular} onChange={e => setScoreRegular(e.target.value)} disabled={!canEdit} />
        </label>
        <label>
          Giữa kỳ:
          <input type="number" step="0.1" value={scoreMidterm} onChange={e => setScoreMidterm(e.target.value)} disabled={!canEdit} />
        </label>
        <label>
          Cuối kỳ:
          <input type="number" step="0.1" value={scoreFinal} onChange={e => setScoreFinal(e.target.value)} disabled={!canEdit} />
        </label>

        <div>
          <strong>Điểm TB:</strong> {average} — <strong>Học lực:</strong> {academicRank}
        </div>

        <label>
          Hạnh kiểm:
          <select value={conduct} onChange={e => setConduct(e.target.value)} disabled={!canEdit}>
            <option>Tốt</option>
            <option>Khá</option>
            <option>Trung bình</option>
            <option>Yếu</option>
          </select>
        </label>

        <label>
          Ghi chú:
          <textarea rows="2" value={note} onChange={e => setNote(e.target.value)} disabled={!canEdit} />
        </label>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={!canEdit}>💾 Lưu bảng điểm</button>
          <button type="button" disabled={!canEdit} onClick={() => {
            setStudentId(""); setClassName(""); setGradeLevel("Tiểu học");
            setYear(new Date().getFullYear().toString());
            setSubject(""); setScoreRegular(""); setScoreMidterm(""); setScoreFinal("");
            setConduct("Tốt"); setNote("");
          }}>Hủy</button>
        </div>
      </form>
    </div>
  );
}
