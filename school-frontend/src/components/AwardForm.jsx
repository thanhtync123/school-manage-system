import React, { useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";
import { useAuth } from "../utils/AuthContext";
import "react-toastify/dist/ReactToastify.css";



export default function AwardForm({ students = [], activities = [], onSaved }) {
  const { user } = useAuth();
  const canEdit = user?.role === "Admin" || user?.role === "Giáo viên";

  const [studentId, setStudentId] = useState("");
  const [activityId, setActivityId] = useState("");
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [note, setNote] = useState("");

  const handleSave = async () => {
    if (!canEdit) return toast.error("Bạn không có quyền thêm giải thưởng!");

    if (!studentId) return toast.error("Vui lòng chọn học sinh!");
    if (!title.trim()) return toast.error("Vui lòng nhập tên giải thưởng!");

    const id = "award_" + Date.now();
    const doc = {
      id,
      type: "award",
      studentId,
      activityId: activityId || null,
      title: title.trim(),
      level: level.trim(),
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      await localforage.setItem(id, JSON.stringify(doc));
      toast.success("🏆 Giải thưởng đã được lưu!");
      // Reset form
      setStudentId("");
      setActivityId("");
      setTitle("");
      setLevel("");
      setNote("");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu giải thưởng: " + err.message);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 6, marginBottom: 20 }}>
      <h3>🏆 Thêm giải thưởng</h3>
      {!canEdit && <p style={{ color: "red" }}>Bạn không có quyền thêm giải thưởng.</p>}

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
        value={activityId}
        onChange={e => setActivityId(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      >
        <option value="">-- Liên kết với hoạt động (nếu có) --</option>
        {activities.map(a => (
          <option key={a.id} value={a.id}>{a.title}</option>
        ))}
      </select>

      <input
        placeholder="Tên giải thưởng"
        value={title}
        onChange={e => setTitle(e.target.value)}
        disabled={!canEdit}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />

      <input
        placeholder="Cấp độ (Trường/Tỉnh/Quốc gia)"
        value={level}
        onChange={e => setLevel(e.target.value)}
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
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => { setStudentId(""); setActivityId(""); setTitle(""); setLevel(""); setNote(""); }}
        >
          Hủy
        </button>
      </div>
    </div>
  );
}
