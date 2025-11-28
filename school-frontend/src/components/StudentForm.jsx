import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { useAuth } from "../utils/AuthContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


export default function StudentForm({ onSaved }) {
  const { user } = useAuth();

  // --- Phân quyền: chỉ Admin và Giáo viên ---
  const canEdit = user?.role === "Admin" || user?.role === "Giáo viên";

  const [fullName, setFullName] = useState(() => sessionStorage.getItem("student_fullName") || "");
  const [dob, setDob] = useState(() => sessionStorage.getItem("student_dob") || "");
  const [gender, setGender] = useState(() => sessionStorage.getItem("student_gender") || "Nam");
  const [className, setClassName] = useState(() => sessionStorage.getItem("student_className") || "");
  const [note, setNote] = useState(() => sessionStorage.getItem("student_note") || "");

  // --- Auto-save form tạm vào sessionStorage ---
  useEffect(() => {
    sessionStorage.setItem("student_fullName", fullName);
    sessionStorage.setItem("student_dob", dob);
    sessionStorage.setItem("student_gender", gender);
    sessionStorage.setItem("student_className", className);
    sessionStorage.setItem("student_note", note);
  }, [fullName, dob, gender, className, note]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return toast.error("Bạn không có quyền thêm học sinh!");

    if (!fullName.trim()) return toast.error("Họ và tên không được để trống!");
    if (dob && isNaN(new Date(dob).getTime())) return toast.error("Ngày sinh không hợp lệ!");

    const id = "student_" + Date.now();
    const doc = {
      id,
      type: "student",
      fullName: fullName.trim(),
      dob,
      gender,
      className: className.trim(),
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      await localforage.setItem(id, JSON.stringify(doc));
      toast.success("✅ Đã lưu học sinh!");
      // reset form
      setFullName(""); setDob(""); setGender("Nam"); setClassName(""); setNote("");
      sessionStorage.removeItem("student_fullName");
      sessionStorage.removeItem("student_dob");
      sessionStorage.removeItem("student_gender");
      sessionStorage.removeItem("student_className");
      sessionStorage.removeItem("student_note");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu: " + err.message);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 16, borderRadius: 6, marginBottom: 20 }}>
      <h3>👩‍🎓 Thêm học sinh mới</h3>
      {!canEdit && (
        <p style={{ color: "red" }}>Bạn không có quyền thêm học sinh.</p>
      )}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          Họ và tên<span style={{ color: "red" }}>*</span>:
          <input
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            required
            disabled={!canEdit}
          />
        </label>

        <label>
          Ngày sinh:
          <input
            type="date"
            value={dob}
            onChange={e => setDob(e.target.value)}
            disabled={!canEdit}
          />
        </label>

        <label>
          Giới tính:
          <select value={gender} onChange={e => setGender(e.target.value)} disabled={!canEdit}>
            <option>Nam</option>
            <option>Nữ</option>
            <option>Khác</option>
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
          Ghi chú:
          <textarea
            rows={3}
            value={note}
            onChange={e => setNote(e.target.value)}
            disabled={!canEdit}
          />
        </label>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={!canEdit}>Lưu</button>
          <button
            type="button"
            onClick={() => {
              setFullName(""); setDob(""); setGender("Nam"); setClassName(""); setNote("");
              sessionStorage.removeItem("student_fullName");
              sessionStorage.removeItem("student_dob");
              sessionStorage.removeItem("student_gender");
              sessionStorage.removeItem("student_className");
              sessionStorage.removeItem("student_note");
            }}
            disabled={!canEdit}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}
