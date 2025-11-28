import React from "react";
import MainPortal from "../components/MainPortal";

export default function AdminPage({ user }) {
  return (
    <div>
      <h1 style={{ textAlign: "center", color: "#0066cc" }}>
        🌐 Trang quản trị hệ thống
      </h1>
      <MainPortal user={user} />
    </div>
  );
}
