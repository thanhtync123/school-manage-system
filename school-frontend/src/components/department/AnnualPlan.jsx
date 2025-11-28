import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function AnnualPlan() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ year: "", content: "" });

  const load = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("plan_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setPlans(all.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.year || !form.content) return toast.error("Điền đầy đủ thông tin!");
    const id = Date.now().toString();
    const data = { id, ...form, date: new Date().toLocaleDateString() };
    await localforage.setItem(`plan_${id}`, JSON.stringify(data));
    toast.success("📅 Đã ban hành kế hoạch mới");
    setForm({ year: "", content: "" });
    load();
  };

  return (
    <div style={box}>
      <h3>📅 Ban hành kế hoạch năm học</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Năm học (VD: 2025–2026)"
          value={form.year}
          onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
          style={input}
        />
        <textarea
          placeholder="Nội dung kế hoạch / chỉ đạo"
          value={form.content}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          style={area}
        />
        <button style={btn}>Ban hành</button>
      </form>

      {plans.map((p) => (
        <div key={p.id} style={card}>
          <h4>{p.year}</h4>
          <p>{p.content}</p>
          <small>Ngày ban hành: {p.date}</small>
        </div>
      ))}
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8 };
const formBox = { display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const area = { ...input, height: 100 };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const card = { background: "#f9f9f9", padding: 10, borderRadius: 6, marginBottom: 8 };
