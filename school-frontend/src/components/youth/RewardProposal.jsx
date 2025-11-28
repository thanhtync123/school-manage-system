// src/components/youth/RewardProposal.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function RewardProposal() {
  const [proposals, setProposals] = useState([]);
  const [form, setForm] = useState({
    student: "",
    reason: "",
    level: "Giấy khen trường",
  });

  const load = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("y_reward_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setProposals(arr.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.student || !form.reason) return toast.error("Điền đủ thông tin!");
    const id = Date.now().toString();
    await localforage.setItem(`y_reward_${id}`, JSON.stringify({ id, ...form }));
    toast.success("🎖️ Đã lưu đề xuất!");
    setForm({ student: "", reason: "", level: "Giấy khen trường" });
    load();
  };

  const del = async (id) => {
    if (!window.confirm("Xóa đề xuất này?")) return;
    await localforage.removeItem(`y_reward_${id}`);
    load();
  };

  return (
    <div style={box}>
      <h3>🏅 Đề xuất khen thưởng</h3>
      <form onSubmit={add} style={formBox}>
        <input
          placeholder="Tên học sinh/sinh viên"
          value={form.student}
          onChange={(e) => setForm({ ...form, student: e.target.value })}
          style={input}
        />
        <input
          placeholder="Lý do / Thành tích"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          style={input}
        />
        <select
          value={form.level}
          onChange={(e) => setForm({ ...form, level: e.target.value })}
          style={input}
        >
          <option>Giấy khen trường</option>
          <option>Bằng khen Sở GD</option>
          <option>Giấy khen Đoàn cấp trên</option>
        </select>
        <button style={btn}>Thêm</button>
      </form>

      <ul style={list}>
        {proposals.map((p) => (
          <li key={p.id} style={item}>
            <b>{p.student}</b> — {p.level}
            <p>{p.reason}</p>
            <button onClick={() => del(p.id)} style={btnDel}>Xóa</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const list = { listStyle: "none", padding: 0 };
const item = { borderBottom: "1px solid #eee", padding: "10px 0" };
