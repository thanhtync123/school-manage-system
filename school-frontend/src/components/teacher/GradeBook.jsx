import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function GradeBook() {
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({
    className: "",
    studentName: "",
    midterm: "",
    final: "",
  });

  const loadGrades = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("grade_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setGrades(arr);
  };

  useEffect(() => {
    loadGrades();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const { className, studentName, midterm, final } = form;
    if (!className || !studentName) return toast.error("Điền đủ thông tin!");
    const id = Date.now().toString();
    const avg = ((+midterm + +final * 2) / 3).toFixed(2);
    const data = { id, ...form, avg };
    await localforage.setItem(`grade_${id}`, JSON.stringify(data));
    toast.success("💾 Đã lưu điểm");
    setForm({ className: "", studentName: "", midterm: "", final: "" });
    loadGrades();
  };

  return (
    <div style={box}>
      <h3>📖 Sổ điểm môn học</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input placeholder="Lớp" value={form.className} onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))} style={input} />
        <input placeholder="Tên học sinh" value={form.studentName} onChange={(e) => setForm((f) => ({ ...f, studentName: e.target.value }))} style={input} />
        <input placeholder="Điểm giữa kỳ" type="number" value={form.midterm} onChange={(e) => setForm((f) => ({ ...f, midterm: e.target.value }))} style={input} />
        <input placeholder="Điểm cuối kỳ" type="number" value={form.final} onChange={(e) => setForm((f) => ({ ...f, final: e.target.value }))} style={input} />
        <button style={btn}>Lưu</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Lớp</th>
            <th>Học sinh</th>
            <th>Giữa kỳ</th>
            <th>Cuối kỳ</th>
            <th>TB</th>
          </tr>
        </thead>
        <tbody>
          {grades.map((g) => (
            <tr key={g.id}>
              <td>{g.className}</td>
              <td>{g.studentName}</td>
              <td>{g.midterm}</td>
              <td>{g.final}</td>
              <td><b>{g.avg}</b></td>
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
