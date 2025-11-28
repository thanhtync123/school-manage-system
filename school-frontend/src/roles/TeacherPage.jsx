import React from "react";
import MainPortal from "../components/MainPortal";

export default function TeacherPage({ user }) {
  return (
    <div>
      <h1 style={{ textAlign: "center", color: "#0066cc" }}>
        👨‍🏫 Trang quản lý dành cho Giáo viên
      </h1>
      <MainPortal user={user} />
    </div>
  );
}
