import React, { useState } from "react"
import localforage from "localforage"

export default function SubjectForm({ onSaved }) {
  const [name, setName] = useState("")
  const [level, setLevel] = useState("")
  const [note, setNote] = useState("")

  const handleSave = async () => {
    if (!name || !level) return alert("Vui lòng nhập tên môn học và chọn cấp học!")

    const id = "subject_" + Date.now()
    await localforage.setItem(id, JSON.stringify({
      id,
      type: "subject",
      name,
      level,
      note,
      createdAt: new Date().toISOString()
    }))

    alert("Đã lưu môn học!")
    setName("")
    setLevel("")
    setNote("")
    onSaved?.()
  }

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:10 }}>
      <h3>📖 Thêm môn học</h3>

      <input
        placeholder="Tên môn học (VD: Toán, Ngữ văn...)"
        value={name}
        onChange={e => setName(e.target.value)}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />

      <select
        value={level}
        onChange={e => setLevel(e.target.value)}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      >
        <option value="">-- Chọn cấp học áp dụng --</option>
        <option>Tiểu học</option>
        <option>THCS</option>
        <option>THPT</option>
      </select>

      <input
        placeholder="Ghi chú thêm (nếu có)"
        value={note}
        onChange={e => setNote(e.target.value)}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />

      <button onClick={handleSave}>Lưu</button>
    </div>
  )
}
