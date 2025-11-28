import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function StudentNotes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ student: "", note: "" });

  const loadNotes = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("note_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setNotes(arr.reverse());
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.student || !form.note) return toast.error("Nhập tên HS và nhận xét!");
    const id = Date.now().toString();
    const data = { id, ...form, date: new Date().toLocaleString() };
    await localforage.setItem(`note_${id}`, JSON.stringify(data));
    toast.success("🗒️ Đã lưu nhận xét");
    setForm({ student: "", note: "" });
    loadNotes();
  };

  return (
    <div style={box}>
      <h3>🗒️ Ghi nhận xét học sinh</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input placeholder="Tên học sinh" value={form.student} onChange={(e) => setForm((f) => ({ ...f, student: e.target.value }))} style={input} />
        <input placeholder="Nhận xét" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} style={input} />
        <button style={btn}>Lưu</button>
      </form>

      <ul style={list}>
        {notes.map((n) => (
          <li key={n.id}>
            <b>{n.student}</b>: {n.note} <i>({n.date})</i>
          </li>
        ))}
      </ul>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "flex", gap: 10, marginBottom: 10 };
const input = { flex: 1, padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const list = { listStyle: "none", padding: 0, lineHeight: "1.8em" };
