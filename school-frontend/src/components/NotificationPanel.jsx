import React, { useState, useEffect } from "react"
import localforage from "localforage"

// --- Vai trò nhận thông báo ---
const roles = ["Tất cả", "Admin", "Giáo viên", "Học sinh", "Phụ huynh"]

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState([])
  const [message, setMessage] = useState("")
  const [targetRole, setTargetRole] = useState("Tất cả")

  // --- Load thông báo từ localforage ---
  const loadNotifications = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(
      keys.map(async k => {
        const raw = await localforage.getItem(k)
        try { return JSON.parse(raw) } catch { return null }
      })
    )
    setNotifications(all.filter(n => n && n.type === "notification").sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)))
  }

  useEffect(() => { loadNotifications() }, [])

  // --- Gửi thông báo ---
  const handleSend = async () => {
    if (!message) return alert("Nhập nội dung thông báo!")
    const id = "notif_" + Date.now()
    await localforage.setItem(id, JSON.stringify({
      id,
      type: "notification",
      message,
      targetRole,
      createdAt: new Date().toISOString()
    }))
    setMessage(""); setTargetRole("Tất cả")
    loadNotifications()
  }

  // --- Xóa thông báo ---
  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa thông báo?")) return
    await localforage.removeItem(id)
    loadNotifications()
  }

  return (
    <div style={panelStyle}>
      <h3 style={{ marginBottom: 15 }}>📢 Quản lý thông báo</h3>

      {/* --- Form gửi thông báo --- */}
      <div style={{ marginBottom: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          placeholder="Nội dung thông báo"
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={inputStyle}
        />
        <select value={targetRole} onChange={e => setTargetRole(e.target.value)} style={inputStyle}>
          {roles.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <button onClick={handleSend} style={buttonStyle}>Gửi</button>
      </div>

      {/* --- Danh sách thông báo --- */}
      <div style={{ overflowX: "auto" }}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Nội dung</th>
              <th style={thStyle}>Gửi đến</th>
              <th style={thStyle}>Ngày tạo</th>
              <th style={thStyle}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map(n => (
              <tr key={n.id} style={{ backgroundColor: notifications.indexOf(n) % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                <td style={tdStyle}>{n.message}</td>
                <td style={tdStyle}>{n.targetRole}</td>
                <td style={tdStyle}>{new Date(n.createdAt).toLocaleString()}</td>
                <td style={tdStyle}>
                  <button onClick={() => handleDelete(n.id)} style={{ ...buttonStyle, backgroundColor: "#f44336" }}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// --- Style ---
const panelStyle = {
  marginBottom: 30,
  padding: 15,
  border: "1px solid #ccc",
  borderRadius: 8,
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  backgroundColor: "#fff"
}

const inputStyle = {
  padding: 8,
  border: "1px solid #ccc",
  borderRadius: 4,
  minWidth: 150,
  flex: "1"
}

const buttonStyle = {
  padding: "6px 12px",
  border: "none",
  borderRadius: 4,
  backgroundColor: "#8884d8",
  color: "#fff",
  cursor: "pointer"
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: 500
}

const theadStyle = { backgroundColor: "#f5f5f5" }
const thStyle = { padding: "8px 12px", border: "1px solid #ddd", textAlign: "left" }
const tdStyle = { padding: "8px 12px", border: "1px solid #ddd" }
