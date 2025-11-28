import React, { useState } from 'react'
import localforage from 'localforage'
import RequireRole from './RequireRole'

export default function IncidentForm({ onSaved }) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [severity, setSeverity] = useState('Trung bình')
  const [estimate, setEstimate] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()

    if (!title.trim()) {
      alert("Tiêu đề không được để trống!")
      return
    }

    const id = 'incident_' + Date.now()
    const doc = {
      id,
      type: 'incident',
      title,
      description: desc,
      severity,
      estimateCost: estimate,
      status: 'mới',
      createdAt: new Date().toISOString()
    }

    try {
      await localforage.setItem(id, JSON.stringify(doc))
      setTitle(''); setDesc(''); setSeverity('Trung bình'); setEstimate('')
      if (onSaved) onSaved()
      alert('Đã báo sự cố!')
    } catch (e) {
      console.error(e)
      alert('Lỗi lưu dữ liệu: ' + e.message)
    }
  }

  return (
    <RequireRole roles={['Admin','Giáo viên']}>
      <div style={{border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:12}}>
        <h3>Báo sự cố</h3>
        <form onSubmit={handleSubmit} style={{display:'grid', gap:8}}>
          <label>Tiêu đề
            <input value={title} onChange={e=>setTitle(e.target.value)} required />
          </label>
          <label>Mô tả
            <textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={3} />
          </label>
          <label>Mức độ
            <select value={severity} onChange={e=>setSeverity(e.target.value)}>
              <option>Thấp</option>
              <option>Trung bình</option>
              <option>Cao</option>
              <option>Khẩn cấp</option>
            </select>
          </label>
          <label>Ước tính chi phí (VND)
            <input value={estimate} onChange={e=>setEstimate(e.target.value)} />
          </label>
          <div style={{display:'flex', gap:8}}>
            <button type="submit">Gửi</button>
          </div>
        </form>
      </div>
    </RequireRole>
  )
}
