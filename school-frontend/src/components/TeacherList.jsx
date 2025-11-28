import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function TeacherList() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({ name: "", subject: "" });

  const loadTeachers = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("teacher_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setTeachers(all);
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error("Vui lòng nhập tên giáo viên");
    const id = Date.now().toString();
    const data = { id, ...form };
    await localforage.setItem(`teacher_${id}`, JSON.stringify(data));
    toast.success("✅ Đã thêm giáo viên");
    setForm({ name: "", subject: "" });
    loadTeachers();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa giáo viên này?")) return;
    await localforage.removeItem(`teacher_${id}`);
    loadTeachers();
  };

  return (
    <div style={box}>
      <h3>👩‍🏫 Quản lý giáo viên</h3>

      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tên giáo viên"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          style={input}
        />
        <input
          placeholder="Bộ môn"
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          style={input}
        />
        <button style={btn}>Thêm</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Bộ môn</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              <td>{t.subject}</td>
              <td>
                <button onClick={() => handleDelete(t.id)} style={btnDel}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// styles
const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { marginBottom: 10, display: "flex", gap: 10 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc", flex: 1 };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const table = { width: "100%", borderCollapse: "collapse", marginTop: 10 };
