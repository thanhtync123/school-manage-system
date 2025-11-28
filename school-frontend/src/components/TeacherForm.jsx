import React, { useState } from 'react'
import localforage from 'localforage'
import RequireRole from './RequireRole'

export default function TeacherForm({ onSaved }) {
  const [fullName, setFullName] = useState('')
  const [subjects, setSubjects] = useState('')
  const [degree, setDegree] = useState('')
  const [note, setNote] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!fullName.trim()) {
      alert("Tên giáo viên không được để trống!")
      return
    }

    const id = 'teacher_' + Date.now()
    const doc = {
      id,
      type: 'teacher',
      fullName,
      subjects: subjects.split(',').map(s => s.trim()).filter(Boolean),
      degree,
      note,
      createdAt: new Date().toISOString()
    }

    try {
      await localforage.setItem(id, JSON.stringify(doc))
      setFullName(''); setSubjects(''); setDegree(''); setNote('')
      if (onSaved) onSaved()
      alert('Đã lưu giáo viên!')
    } catch (e) {
      console.error(e)
      alert('Lỗi khi lưu: ' + e.message)
    }
  }

  return (
    <RequireRole roles={['Admin']}>
      <div style={{border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:12}}>
        <h3>Thêm giáo viên</h3>
        <form onSubmit={handleSubmit} style={{display:'grid', gap:8}}>
          <label>Tên
            <input value={fullName} onChange={e => setFullName(e.target.value)} required />
          </label>
          <label>Môn (ngăn cách bởi dấu phẩy)
            <input value={subjects} onChange={e => setSubjects(e.target.value)} placeholder="Toán, Vật Lý" />
          </label>
          <label>Trình độ
            <input value={degree} onChange={e => setDegree(e.target.value)} />
          </label>
          <label>Ghi chú
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} />
          </label>
          <div style={{display:'flex', gap:8}}>
            <button type="submit">Lưu</button>
          </div>
        </form>
      </div>
    </RequireRole>
  )
}
