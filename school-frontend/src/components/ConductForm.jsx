import React, { useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";
import { useAuth } from "../utils/AuthContext";
import "react-toastify/dist/ReactToastify.css";



export default function ConductForm({ students = [], onSaved }) {
  const { user } = useAuth();
  const canEdit = user?.role === "Admin" || user?.role === "Giáo viên";

  const [studentId, setStudentId] = useState("");
  const [semester, setSemester] = useState("");
  const [rank, setRank] = useState("");
  const [note, setNote] = useState("");

  const handleSave = async () => {
    if (!canEdit) return toast.error("Bạn không có quyền thêm hạnh kiểm!");

    if (!studentId) return toast.error("Vui lòng chọn học sinh!");
    if (!semester) return toast.error("Vui lòng chọn học kỳ!");
    if (!rank) return toast.error("Vui lòng chọn xếp loại!");

    const id = "conduct_" + Date.now();
    const doc = {
      id,
      type: "conduct",
      studentId,
      semester,
      rank,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      await localforage.setItem(id, JSON.stringify(doc));
      toast.success("📝 Hạnh kiểm đã được lưu!");
      // Reset form
      setStudentId("");
      setSemester("");
      setRank("");
      setNote("");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu hạnh kiểm: " + err.message);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 6, marginBottom: 20 }}>
      <h3>📝 Đánh giá hạnh kiểm</h3>
      {!canEdit && <p style={{ color: "red" }}>Bạn không có quyền thêm hạnh kiểm.</p>}

      <select
        value={studentId}
        onChange={e => setStudentId(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Chọn học sinh --</option>
        {students.map(s => (
          <option key={s.id} value={s.id}>{s.fullName || s.name}</option>
        ))}
      </select>

      <select
        value={semester}
        onChange={e => setSemester(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Chọn học kỳ --</option>
        <option>Học kỳ 1</option>
        <option>Học kỳ 2</option>
      </select>

      <select
        value={rank}
        onChange={e => setRank(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Xếp loại --</option>
        <option>Tốt</option>
        <option>Khá</option>
        <option>Trung bình</option>
        <option>Yếu</option>
      </select>

      <input
        placeholder="Nhận xét thêm..."
        value={note}
        onChange={e => setNote(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleSave} disabled={!canEdit}>💾 Lưu</button>
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => { setStudentId(""); setSemester(""); setRank(""); setNote(""); }}
        >
          Hủy
        </button>
      </div>
    </div>
  );
}
