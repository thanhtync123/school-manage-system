// src/components/teacher/Attendance.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    className: "",
    student: "",
    date: "",
    status: "Đủ",
  });

  const loadRecords = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("att_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setRecords(arr.sort((a, b) => new Date(b.date) - new Date(a.date)));
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.className || !form.student || !form.date)
      return toast.error("Điền đầy đủ thông tin!");
    const id = Date.now().toString();
    await localforage.setItem(`att_${id}`, JSON.stringify({ id, ...form }));
    toast.success("📅 Đã lưu điểm danh!");
    setForm({ className: "", student: "", date: "", status: "Đủ" });
    loadRecords();
  };

  return (
    <div style={box}>
      <h3>📅 Theo dõi chuyên cần học sinh</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Lớp"
          value={form.className}
          onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
          style={input}
        />
        <input
          placeholder="Tên học sinh"
          value={form.student}
          onChange={(e) => setForm((f) => ({ ...f, student: e.target.value }))}
          style={input}
        />
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          style={input}
        />
        <select
          value={form.status}
          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          style={input}
        >
          <option value="Đủ">Đủ</option>
          <option value="Nghỉ có phép">Nghỉ có phép</option>
          <option value="Nghỉ không phép">Nghỉ không phép</option>
        </select>
        <button style={btn}>Lưu</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Lớp</th>
            <th>Học sinh</th>
            <th>Ngày</th>
            <th>Tình trạng</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td>{r.className}</td>
              <td>{r.student}</td>
              <td>{r.date}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginBottom: 10 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const table = { width: "100%", borderCollapse: "collapse", marginTop: 10 };
