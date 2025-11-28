import { useState } from "react"
import localforage from "localforage"

export default function EntityForm({ prefix, onSaved }) {
  const [form, setForm] = useState({ fullName:"", note:"" })

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = async () => {
    if (!form.fullName.trim()) return alert("Tên không được để trống")

    const id = `${prefix}_${Date.now()}`
    try {
      await localforage.setItem(id, JSON.stringify({
        id,
        type: prefix,
        ...form,
        createdAt: new Date().toISOString()
      }))
      setForm({ fullName:"", note:"" })
      onSaved?.()
    } catch(err) {
      console.error("Lỗi lưu LocalForage:", err)
    }
  }

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6 }}>
      <h3>
        Thêm {prefix === 'student' ? 'học sinh' : prefix === 'teacher' ? 'giáo viên' : 'sự cố'}
      </h3>
      <input
        name="fullName"
        placeholder="Họ tên"
        value={form.fullName}
        onChange={handleChange}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />
      <input
        name="note"
        placeholder="Ghi chú"
        value={form.note}
        onChange={handleChange}
        style={{ display:'block', width:'100%', marginBottom:8 }}
      />
      <button onClick={handleSave}>Lưu</button>
    </div>
  )
}
