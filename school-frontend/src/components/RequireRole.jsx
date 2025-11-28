// src/components/RequireRole.jsx
import React from "react";
import { useAuth } from "../utils/AuthContext";

/**
 * Component bảo vệ quyền truy cập
 * @param {ReactNode} children - component được bảo vệ
 * @param {string|string[]} roles - role hoặc danh sách role được phép
 */
export default function RequireRole({ children, roles }) {
  const { user } = useAuth();

  if (!user) {
    return (
      <div style={panelStyle}>
        <h3>🚫 Bạn cần đăng nhập để truy cập trang này.</h3>
      </div>
    );
  }

  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  if (!allowedRoles.includes(user.role)) {
    return (
      <div style={panelStyle}>
        <h3>🚫 Bạn không có quyền truy cập trang này.</h3>
        <p>Vai trò của bạn: <b>{user.role}</b></p>
      </div>
    );
  }

  return <>{children}</>;
}

// --- Style ---
const panelStyle = {
  marginBottom: 30,
  padding: 15,
  border: "1px solid #ccc",
  borderRadius: 8,
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  backgroundColor: "#fff",
};
