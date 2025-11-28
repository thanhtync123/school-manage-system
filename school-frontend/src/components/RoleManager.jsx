// src/Components/RoleManager.jsx
import React, { useState, useEffect } from "react";
import db from "../db";
import { useAuth } from "../utils/AuthContext";

const roles = ["Admin", "Giáo viên", "Học sinh", "Phụ huynh"];

export default function RoleManager() {
  const { user: currentUser } = useAuth(); // Lấy user hiện tại từ AuthContext
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(roles[0]);

  // 🔹 Chỉ admin mới có quyền truy cập
  if (!currentUser || currentUser.role !== "Admin") {
    return (
      <div style={panelStyle}>
        <h3>🚫 Bạn không có quyền truy cập trang này.</h3>
      </div>
    );
  }

  // --- Load users từ Dexie ---
  const loadUsers = async () => {
    const all = await db.users.toArray();
    setUsers(all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // --- Thêm / cập nhật user ---
  const handleSave = async () => {
    if (!username.trim()) return alert("Vui lòng nhập tên đăng nhập!");
    const existing = await db.users.where("username").equals(username).first();
    const now = new Date().toISOString();

    if (existing) {
      // Cập nhật
      await db.users.update(existing.id, { role, email, updatedAt: now });
    } else {
      // Thêm mới
      await db.users.add({ username, email, role, createdAt: now });
    }

    setUsername("");
    setEmail("");
    setRole(roles[0]);
    loadUsers();
  };

  // --- Xóa user ---
  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa người dùng này?")) return;
    await db.users.delete(id);
    loadUsers();
  };

  return (
    <div style={panelStyle}>
      <h3 style={{ marginBottom: 15 }}>👥 Quản lý người dùng & phân quyền</h3>

      {/* --- Form thêm user --- */}
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          placeholder="Tên đăng nhập"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} style={inputStyle}>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <button onClick={handleSave} style={buttonStyle}>
          Thêm / Cập nhật
        </button>
      </div>

      {/* --- Danh sách user --- */}
      <div style={{ overflowX: "auto" }}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Tên đăng nhập</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Vai trò</th>
              <th style={thStyle}>Ngày tạo</th>
              <th style={thStyle}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{ backgroundColor: i % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                <td style={tdStyle}>{u.username}</td>
                <td style={tdStyle}>{u.email || "-"}</td>
                <td style={tdStyle}>{u.role}</td>
                <td style={tdStyle}>{new Date(u.createdAt).toLocaleString()}</td>
                <td style={tdStyle}>
                  <button
                    onClick={() => handleDelete(u.id)}
                    style={{ ...buttonStyle, backgroundColor: "#f44336" }}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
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

const inputStyle = {
  padding: 8,
  border: "1px solid #ccc",
  borderRadius: 4,
  minWidth: 150,
  flex: "1",
};

const buttonStyle = {
  padding: "6px 12px",
  border: "none",
  borderRadius: 4,
  backgroundColor: "#8884d8",
  color: "#fff",
  cursor: "pointer",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: 500,
};

const theadStyle = { backgroundColor: "#f5f5f5" };
const thStyle = { padding: "8px 12px", border: "1px solid #ddd", textAlign: "left" };
const tdStyle = { padding: "8px 12px", border: "1px solid #ddd" };
