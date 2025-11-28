// src/components/youth/VolunteerTracker.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function VolunteerTracker() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    student: "",
    activity: "",
    hours: "",
  });

  const load = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for (const k of keys) {
      if (k.startsWith("y_vol_")) {
        const raw = await localforage.getItem(k);
        arr.push(JSON.parse(raw));
      }
    }
    setRecords(arr.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.student || !form.activity || !form.hours)
      return toast.error("Điền đủ thông tin!");
    const id = Date.now().toString();
    await localforage.setItem(`y_vol_${id}`, JSON.stringify({ id, ...form }));
    toast.success("✅ Đã ghi nhận!");
    setForm({ student: "", activity: "", hours: "" });
    load();
  };

  const del = async (id) => {
    await localforage.removeItem(`y_vol_${id}`);
    load();
  };

  return (
    <div style={box}>
      <h3>💪 Theo dõi giờ tình nguyện</h3>
      <form onSubmit={add} style={formBox}>
        <input
          placeholder="Học sinh / Sinh viên"
          value={form.student}
          onChange={(e) => setForm({ ...form, student: e.target.value })}
          style={input}
        />
        <input
          placeholder="Tên hoạt động"
          value={form.activity}
          onChange={(e) => setForm({ ...form, activity: e.target.value })}
          style={input}
        />
        <input
          type="number"
          placeholder="Số giờ"
          value={form.hours}
          onChange={(e) => setForm({ ...form, hours: e.target.value })}
          style={input}
        />
        <button style={btn}>Lưu</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Học sinh</th>
            <th>Hoạt động</th>
            <th>Giờ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td>{r.student}</td>
              <td>{r.activity}</td>
              <td>{r.hours}</td>
              <td>
                <button onClick={() => del(r.id)} style={btnDel}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const table = { width: "100%", borderCollapse: "collapse" };
