import React, { useState, useEffect } from "react";
import localforage from "localforage";

export default function AnnouncementBoard() {
  const [announcements, setAnnouncements] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("announcement_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setAnnouncements(all.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!msg) return;
    const id = Date.now().toString();
    const data = { id, message: msg, date: new Date().toLocaleString() };
    await localforage.setItem(`announcement_${id}`, JSON.stringify(data));
    setMsg("");
    load();
  };

  return (
    <div style={box}>
      <h3>📢 Bảng thông báo nội bộ</h3>
      <form onSubmit={add} style={formBox}>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Nhập thông báo..."
          style={input}
        />
        <button style={btn}>Đăng</button>
      </form>

      {announcements.map((a) => (
        <div key={a.id} style={card}>
          <p>{a.message}</p>
          <small>{a.date}</small>
        </div>
      ))}
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8 };
const formBox = { display: "flex", gap: 8, marginBottom: 10 };
const input = { flex: 1, padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const card = { background: "#f4f4f4", padding: 8, borderRadius: 6, marginBottom: 6 };
