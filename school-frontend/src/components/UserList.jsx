import React, { useEffect, useState } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function UserList({ refreshTrigger }) {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("user_")) {
        const raw = await localforage.getItem(k);
        try {
          const parsed = JSON.parse(raw);
          all.push(parsed);
        } catch {}
      }
    }
    setUsers(all);
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Xác nhận xóa người dùng này?")) return;
    await localforage.removeItem(`user_${id}`);
    toast.success("🗑️ Đã xóa người dùng!");
    loadUsers();
  };

  useEffect(() => {
    loadUsers();
  }, [refreshTrigger]);

  if (!users.length) return <p>Không có người dùng nào.</p>;

  return (
    <div style={box}>
      <h3>👥 Danh sách người dùng</h3>
      <table style={table}>
        <thead>
          <tr>
            <th>Tên đăng nhập</th>
            <th>Vai trò</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.role}</td>
              <td>
                <button style={btnDel} onClick={() => deleteUser(u.id)}>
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

// --- Styles ---
const box = {
  border: "1px solid #ccc",
  borderRadius: 8,
  padding: 20,
  background: "#fff",
};
const table = {
  width: "100%",
  borderCollapse: "collapse",
};
const btnDel = {
  background: "#c0392b",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "4px 10px",
  cursor: "pointer",
};
