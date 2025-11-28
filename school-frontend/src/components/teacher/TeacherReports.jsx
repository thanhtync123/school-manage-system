// src/components/teacher/TeacherReports.jsx
import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function TeacherReports() {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "Báo cáo chuyên môn",
  });

  const loadReports = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("t_report_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setReports(arr.reverse());
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content)
      return toast.error("Điền đầy đủ tiêu đề và nội dung!");
    const id = Date.now().toString();
    const data = { id, ...form, date: new Date().toLocaleString() };
    await localforage.setItem(`t_report_${id}`, JSON.stringify(data));
    toast.success("📨 Đã gửi báo cáo!");
    setForm({ title: "", content: "", category: "Báo cáo chuyên môn" });
    loadReports();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa báo cáo này?")) return;
    await localforage.removeItem(`t_report_${id}`);
    loadReports();
  };

  return (
    <div style={box}>
      <h3>📨 Gửi báo cáo chuyên môn</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tiêu đề báo cáo"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          style={input}
        />
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          style={input}
        >
          <option>Báo cáo chuyên môn</option>
          <option>Đề xuất học sinh</option>
          <option>Đánh giá lớp học</option>
          <option>Khác</option>
        </select>
        <textarea
          placeholder="Nội dung báo cáo..."
          value={form.content}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          style={textarea}
        />
        <button style={btn}>Gửi</button>
      </form>

      <ul style={list}>
        {reports.map((r) => (
          <li key={r.id} style={item}>
            <b>{r.title}</b> ({r.category})  
            <div style={{ fontSize: 13, color: "#555" }}>{r.date}</div>
            <p>{r.content}</p>
            <button onClick={() => handleDelete(r.id)} style={btnDel}>
              Xóa
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const textarea = { ...input, height: 100, resize: "vertical" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px", alignSelf: "flex-end" };
const list = { listStyle: "none", padding: 0 };
const item = { borderBottom: "1px solid #eee", padding: "10px 0" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
