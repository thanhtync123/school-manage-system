import React from "react";

export default function SoGDPage({ user }) {
  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      <h1>🏛️ Sở Giáo dục</h1>
      <p>Xin chào {user.username}! Đây là giao diện thống kê và giám sát toàn ngành.</p>
    </div>
  );
}
