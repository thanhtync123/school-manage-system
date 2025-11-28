import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function ReportManager() {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });

  const loadReports = async () => {
    const keys = await localforage.keys();
    const list = [];
    for (const k of keys) {
      if (k.startsWith("report_")) {
        const raw = await localforage.getItem(k);
        list.push(JSON.parse(raw));
      }
    }
    setReports(list);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title) return toast.error("Nhập tiêu đề báo cáo");
    const id = Date.now().toString();
    const data = { id, ...form, status: "Chờ duyệt" };
    await localforage.setItem(`report_${id}`, JSON.stringify(data));
    toast.success("📄 Đã thêm báo cáo");
    setForm({ title: "", content: "" });
    loadReports();
  };

  const handleApprove = async (id) => {
    const raw = await localforage.getItem(`report_${id}`);
    const obj = JSON.parse(raw);
    obj.status = "✅ Đã duyệt";
    await localforage.setItem(`report_${id}`, JSON.stringify(obj));
    loadReports();
  };

  return (
    <div style={box}>
      <h3>🗂️ Quản lý báo cáo & kế hoạch</h3>

      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tiêu đề báo cáo"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          style={input}
        />
        <textarea
          placeholder="Nội dung"
          value={form.content}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          style={area}
        />
        <button style={btn}>Thêm</button>
      </form>

      {reports.map((r) => (
        <div key={r.id} style={card}>
          <h4>{r.title}</h4>
          <p>{r.content}</p>
          <p>Trạng thái: {r.status}</p>
          {r.status === "Chờ duyệt" && (
            <button style={btnApprove} onClick={() => handleApprove(r.id)}>
              Duyệt
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8 };
const formBox = { display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const area = { ...input, height: 80 };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const card = { background: "#fafafa", padding: 10, borderRadius: 6, marginBottom: 10 };
const btnApprove = { background: "#27ae60", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
