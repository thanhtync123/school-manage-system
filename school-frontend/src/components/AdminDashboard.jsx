// src/components/AdminDashboard.jsx
import React from "react";
import { useAuth } from "../utils/AuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={containerStyle}>
      <h1>🏫 Cổng thông tin Giáo dục quốc gia</h1>
      <h2>Trang quản trị hệ thống</h2>
      <p>Xin chào, <b>{user.username}</b> ({user.role})</p>

      <ul style={listStyle}>
        <li>📊 Quản lý dữ liệu toàn quốc</li>
        <li>👨‍🏫 Quản lý giáo viên</li>
        <li>👩‍🎓 Quản lý học sinh</li>
        <li>🔐 Cấp quyền và sao lưu dữ liệu</li>
      </ul>

      <button onClick={logout}>Đăng xuất</button>
    </div>
  );
}

const containerStyle = {
  textAlign: "center",
  padding: "40px",
  background: "#fff",
  borderRadius: "8px",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  maxWidth: 700,
  margin: "80px auto",
};

const listStyle = {
  textAlign: "left",
  display: "inline-block",
  marginTop: 20,
};
