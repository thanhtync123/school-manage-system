import React from "react"
import localforage from "localforage"

export default function EditModal({ visible, onClose, student, onSave }) {
  const [form, setForm] = React.useState(student || {})

  React.useEffect(() => {
    setForm(student || {})
  }, [student])

  if (!visible) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async () => {
    // Validation cơ bản
    if (!form.fullName || !form.note) {
      alert("Vui lòng nhập đầy đủ thông tin bắt buộc!")
      return
    }

    // Lưu vào localforage
    try {
      await localforage.setItem(form.id, JSON.stringify({
        ...form,
        updatedAt: new Date().toISOString()
      }))
      onSave?.(form)
      onClose()
    } catch(err) {
      console.error("Lỗi lưu chỉnh sửa:", err)
      alert("Không thể lưu dữ liệu. Vui lòng thử lại.")
    }
  }

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center"
    }}>
      <div style={{ background: "#fff", padding: 20, borderRadius: 8, width: 400 }}>
        <h3>Chỉnh sửa {student?.type === 'student' ? 'học sinh' : student?.type === 'teacher' ? 'giáo viên' : 'sự cố'}</h3>

        <label>Họ tên:</label>
        <input name="fullName" value={form.fullName || ""} onChange={handleChange} style={{ display: "block", width: "100%", marginBottom: 8 }} />

        <label>Ghi chú:</label>
        <input name="note" value={form.note || ""} onChange={handleChange} style={{ display: "block", width: "100%", marginBottom: 8 }} />

        <div style={{ marginTop: 10, textAlign: "right" }}>
          <button onClick={handleSubmit}>💾 Lưu</button>
          <button onClick={onClose} style={{ marginLeft: 8 }}>❌ Hủy</button>
        </div>
      </div>
    </div>
  )
}
