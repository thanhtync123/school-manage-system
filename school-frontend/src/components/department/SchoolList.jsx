import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function SchoolList() {
  const [schools, setSchools] = useState([]);
  const [form, setForm] = useState({ name: "", district: "" });

  const loadSchools = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("school_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setSchools(all);
  };

  useEffect(() => {
    loadSchools();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error("Nhập tên trường!");
    const id = Date.now().toString();
    const data = { id, ...form };
    await localforage.setItem(`school_${id}`, JSON.stringify(data));
    toast.success("🏫 Đã thêm trường mới");
    setForm({ name: "", district: "" });
    loadSchools();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa trường học này?")) return;
    await localforage.removeItem(`school_${id}`);
    loadSchools();
  };

  return (
    <div style={box}>
      <h3>🏫 Quản lý danh sách trường học</h3>
      <form onSubmit={handleAdd} style={formBox}>
        <input
          placeholder="Tên trường"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          style={input}
        />
        <input
          placeholder="Quận/Huyện"
          value={form.district}
          onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
          style={input}
        />
        <button style={btn}>Thêm</button>
      </form>

      <table style={table}>
        <thead>
          <tr>
            <th>Tên trường</th>
            <th>Địa bàn</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {schools.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.district}</td>
              <td>
                <button onClick={() => handleDelete(s.id)} style={btnDel}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const formBox = { display: "flex", gap: 10, marginBottom: 10 };
const input = { flex: 1, padding: 8, borderRadius: 6, border: "1px solid #ccc" };
const btn = { background: "#003366", color: "white", border: "none", borderRadius: 6, padding: "8px 14px" };
const btnDel = { background: "#c0392b", color: "white", border: "none", borderRadius: 6, padding: "4px 10px" };
const table = { width: "100%", borderCollapse: "collapse", marginTop: 10 };
