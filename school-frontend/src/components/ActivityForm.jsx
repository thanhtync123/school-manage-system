import React, { useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";
import { useAuth } from "../utils/AuthContext";
import "react-toastify/dist/ReactToastify.css";



export default function ActivityForm({ students = [], onSaved }) {
  const { user } = useAuth();
  const canEdit = user?.role === "Admin" || user?.role === "Giáo viên";

  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  const [award, setAward] = useState("");
  const [note, setNote] = useState("");

  const handleSave = async () => {
    if (!canEdit) return toast.error("Bạn không có quyền thêm hoạt động!");

    if (!studentId) return toast.error("Vui lòng chọn học sinh!");
    if (!title.trim()) return toast.error("Vui lòng nhập tên hoạt động!");

    const id = "activity_" + Date.now();
    const doc = {
      id,
      type: "activity",
      studentId,
      title: title.trim(),
      level,
      category,
      year,
      award,
      note,
      createdAt: new Date().toISOString(),
    };

    try {
      await localforage.setItem(id, JSON.stringify(doc));
      toast.success("🏅 Hoạt động đã được lưu!");
      // Reset form
      setStudentId("");
      setTitle("");
      setLevel("");
      setCategory("");
      setYear("");
      setAward("");
      setNote("");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu hoạt động: " + err.message);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 6, marginBottom: 20 }}>
      <h3>🏅 Thêm hoạt động / cuộc thi</h3>
      {!canEdit && <p style={{ color: "red" }}>Bạn không có quyền thêm hoạt động.</p>}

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

      <input
        placeholder="Tên hoạt động hoặc cuộc thi"
        value={title}
        onChange={e => setTitle(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <select
        value={category}
        onChange={e => setCategory(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Loại hoạt động --</option>
        <option>Cuộc thi</option>
        <option>Hoạt động phong trào</option>
      </select>

      <select
        value={level}
        onChange={e => setLevel(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Cấp độ --</option>
        <option>Trường</option>
        <option>Quận/Huyện</option>
        <option>Tỉnh/Thành phố</option>
        <option>Quốc gia</option>
        <option>Quốc tế</option>
      </select>

      <input
        placeholder="Năm học (vd: 2024-2025)"
        value={year}
        onChange={e => setYear(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <input
        placeholder="Giải thưởng (nếu có)"
        value={award}
        onChange={e => setAward(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <input
        placeholder="Ghi chú thêm..."
        value={note}
        onChange={e => setNote(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleSave} disabled={!canEdit}>💾 Lưu</button>
        <button type="button" disabled={!canEdit} onClick={() => {
          setStudentId(""); setTitle(""); setLevel(""); setCategory(""); setYear(""); setAward(""); setNote("");
        }}>Hủy</button>
      </div>
    </div>
  );
}
