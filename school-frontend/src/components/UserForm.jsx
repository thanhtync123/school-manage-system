import React, { useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function UserForm({ refresh }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "Học sinh",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error("⚠️ Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const id = Date.now().toString();
    const newUser = {
      id,
      type: "user",
      ...form,
    };

    await localforage.setItem(`user_${id}`, JSON.stringify(newUser));
    toast.success("✅ Đã thêm người dùng mới!");
    setForm({ username: "", password: "", role: "Học sinh" });
    refresh?.();
  };

  return (
    <form onSubmit={handleSubmit} style={box}>
      <h3>➕ Thêm người dùng</h3>

      <input
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="Tên đăng nhập"
        style={input}
      />

      <input
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Mật khẩu"
        style={input}
      />

      <select name="role" value={form.role} onChange={handleChange} style={input}>
        <option>Admin</option>
        <option>Sở GD</option>
        <option>Hiệu trưởng</option>
        <option>Giáo viên</option>
        <option>Học sinh</option>
        <option>Phụ huynh</option>
      </select>

      <button type="submit" style={btn}>
        Thêm người dùng
      </button>
    </form>
  );
}

// --- Styles ---
const box = {
  border: "1px solid #ccc",
  borderRadius: 8,
  padding: 20,
  marginBottom: 20,
  background: "#fafafa",
};
const input = {
  width: "100%",
  marginBottom: 10,
  padding: 8,
  border: "1px solid #ccc",
  borderRadius: 6,
};
const btn = {
  background: "#003366",
  color: "white",
  border: "none",
  padding: "8px 16px",
  borderRadius: 6,
  cursor: "pointer",
};
