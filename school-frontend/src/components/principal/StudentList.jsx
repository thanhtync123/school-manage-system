import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", className: "" });

  const loadStudents = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("student_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setStudents(all);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error("Vui lòng nhập tên học sinh");
    const id = Date.now().toString();
    const data = { id, ...form };
    await localforage.setItem(`student_${id}`, JSON.stringify(data));
    toast.success("✅ Đã thêm học sinh");
    setForm({ name: "", className: "" });
    loadStudents();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa học sinh này?")) return;
    await localforage.removeItem(`student_${id}`);
    loadStudents();
  };

  return (
    <div style={box}>
      <h3>🎓 Quản lý học sinh</h3>

      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tên học sinh"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          style={input}
        />
        <input
          placeholder="Lớp học"
          value={form.className}
          onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
          style={input}
        />
        <button style={btn}>Thêm</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Lớp</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.className}</td>
              <td>
                <button onClick={() => handleDelete(s.id)} style={btnDel}>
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

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { marginBottom: 10, display: "flex", gap: 10 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc", flex: 1 };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const table = { width: "100%", borderCollapse: "collapse", marginTop: 10 };
