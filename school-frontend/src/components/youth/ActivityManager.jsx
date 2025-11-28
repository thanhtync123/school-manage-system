// src/components/youth/ActivityManager.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function ActivityManager() {
  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState({
    name: "",
    date: "",
    organizer: "",
    description: "",
  });

  const load = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("y_activity_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setActivities(arr.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.name || !form.date) return toast.error("Điền đủ tên & ngày!");
    const id = Date.now().toString();
    await localforage.setItem(`y_activity_${id}`, JSON.stringify({ id, ...form }));
    toast.success("🎉 Đã thêm hoạt động!");
    setForm({ name: "", date: "", organizer: "", description: "" });
    load();
  };

  const del = async (id) => {
    if (!window.confirm("Xóa hoạt động này?")) return;
    await localforage.removeItem(`y_activity_${id}`);
    toast.info("🗑️ Đã xóa!");
    load();
  };

  return (
    <div style={box}>
      <h3>🏃 Quản lý hoạt động đoàn thể</h3>
      <form onSubmit={add} style={formBox}>
        <input
          placeholder="Tên hoạt động"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={input}
        />
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          style={input}
        />
        <input
          placeholder="Đơn vị tổ chức"
          value={form.organizer}
          onChange={(e) => setForm({ ...form, organizer: e.target.value })}
          style={input}
        />
        <textarea
          placeholder="Mô tả hoạt động"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          style={textarea}
        />
        <button style={btn}>Thêm</button>
      </form>

      <ul style={list}>
        {activities.map((a) => (
          <li key={a.id} style={item}>
            <b>{a.name}</b> — {a.date}  
            <div style={{ fontSize: 13 }}>{a.organizer}</div>
            <p>{a.description}</p>
            <button onClick={() => del(a.id)} style={btnDel}>Xóa</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const textarea = { ...input, height: 80 };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const list = { listStyle: "none", padding: 0 };
const item = { borderBottom: "1px solid #eee", padding: "10px 0" };
