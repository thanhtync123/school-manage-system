import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function ClassList() {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({ className: "", subject: "" });

  const loadClasses = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("teacher_class_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setClasses(arr);
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.className || !form.subject)
      return toast.error("Nhập đủ tên lớp và môn học!");
    const id = Date.now().toString();
    const data = { id, ...form };
    await localforage.setItem(`teacher_class_${id}`, JSON.stringify(data));
    toast.success("🧾 Đã thêm lớp mới");
    setForm({ className: "", subject: "" });
    loadClasses();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa lớp này khỏi danh sách?")) return;
    await localforage.removeItem(`teacher_class_${id}`);
    loadClasses();
  };

  return (
    <div style={box}>
      <h3>📚 Danh sách lớp đang dạy</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tên lớp (VD: 10A1)"
          value={form.className}
          onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
          style={input}
        />
        <input
          placeholder="Môn học (VD: Toán)"
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          style={input}
        />
        <button style={btn}>Thêm</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Tên lớp</th>
            <th>Môn học</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {classes.map((c) => (
            <tr key={c.id}>
              <td>{c.className}</td>
              <td>{c.subject}</td>
              <td>
                <button onClick={() => handleDelete(c.id)} style={btnDel}>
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
const formBox = { display: "flex", gap: 10, marginBottom: 10 };
const input = { flex: 1, padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const table = { width: "100%", borderCollapse: "collapse", marginTop: 10 };
