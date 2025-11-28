import React, { useState } from "react"
import localforage from "localforage"

export default function ClassForm({ students = [], teachers = [], onSaved }) {
  const [name, setName] = useState("")
  const [gradeLevel, setGradeLevel] = useState("")
  const [year, setYear] = useState("")
  const [homeroomTeacherId, setHomeroomTeacherId] = useState("")

  const handleSave = async () => {
    if (!name || !year) return alert("Vui lòng nhập tên lớp và năm học!")

    const id = "class_" + Date.now()
    await localforage.setItem(id, JSON.stringify({
      id,
      type: "class",
      name,
      gradeLevel,
      year,
      homeroomTeacherId,
      createdAt: new Date().toISOString()
    }))

    alert("Đã lưu lớp học!")
    setName("")
    setGradeLevel("")
    setYear("")
    setHomeroomTeacherId("")
    onSaved?.()
  }

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:10 }}>
      <h3>🏫 Thêm lớp học</h3>

      <input
        placeholder="Tên lớp (VD: 9A1)"
        value={name}
        onChange={e => setName(e.target.value)}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />

      <select value={gradeLevel} onChange={e=>setGradeLevel(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }}>
        <option value="">-- Chọn khối lớp --</option>
        {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => (
          <option key={g} value={g}>Khối {g}</option>
        ))}
      </select>

      <select value={homeroomTeacherId} onChange={e=>setHomeroomTeacherId(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }}>
        <option value="">-- Chọn giáo viên chủ nhiệm --</option>
        {teachers.map(t => (
          <option key={t.id} value={t.id}>{t.fullName || t.name}</option>
        ))}
      </select>

      <input
        placeholder="Năm học (VD: 2024-2025)"
        value={year}
        onChange={e => setYear(e.target.value)}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />

      <button onClick={handleSave}>Lưu</button>
    </div>
  )
}
