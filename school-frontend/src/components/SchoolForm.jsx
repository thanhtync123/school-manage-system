import { useState, useEffect } from "react"
import localforage from "localforage"
import RequireRole from "./RequireRole"
import { useAuth } from "../utils/AuthContext"

export default function SchoolForm({ onSaved }) {
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [editingId, setEditingId] = useState(null)
  const [schools, setSchools] = useState([])

  const { user } = useAuth()

  const fetchSchools = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(
      keys.map(async k => {
        try {
          return JSON.parse(await localforage.getItem(k))
        } catch {
          return null
        }
      })
    )
    const list = all.filter(i => i?.type === "school").sort((a,b)=>a.name.localeCompare(b.name))
    setSchools(list)
  }

  useEffect(()=>{ fetchSchools() }, [])

  const handleSave = async () => {
    if (!name.trim()) return alert("Tên trường không được để trống")

    const id = editingId || "school_" + Date.now()
    await localforage.setItem(id, JSON.stringify({
      id,
      type: 'school',
      name: name.trim(),
      address: address.trim(),
      createdAt: new Date().toISOString()
    }))
    setName("")
    setAddress("")
    setEditingId(null)
    await fetchSchools()
    onSaved?.()
  }

  const handleDelete = async id => {
    if (!window.confirm("Bạn có chắc muốn xóa trường này?")) return
    await localforage.removeItem(id)
    fetchSchools()
  }

  const handleEdit = s => {
    setEditingId(s.id)
    setName(s.name)
    setAddress(s.address)
  }

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:12 }}>
      <RequireRole roles={["Admin","Giáo viên"]}>
        <h3>{editingId ? "Sửa thông tin trường" : "Thêm trường mới"}</h3>
        <input
          placeholder="Tên trường"
          value={name}
          onChange={e=>setName(e.target.value)}
          style={{ display:'block', width:'100%', marginBottom:8 }}
        />
        <input
          placeholder="Địa chỉ"
          value={address}
          onChange={e=>setAddress(e.target.value)}
          style={{ display:'block', width:'100%', marginBottom:8 }}
        />
        <button onClick={handleSave} style={{ marginRight:8 }}>
          {editingId ? "Cập nhật" : "Lưu"}
        </button>
        {editingId && (
          <button onClick={()=>{setEditingId(null); setName(""); setAddress("")}}>Hủy</button>
        )}
      </RequireRole>

      <div style={{ marginTop:20 }}>
        <h4>Danh sách trường</h4>
        {schools.length === 0 && <div>Chưa có trường nào.</div>}
        {schools.map(s=>(
          <div key={s.id} style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
            <span>{s.name} – {s.address}</span>
            {user && ["Admin","Giáo viên"].includes(user.role) && (
              <span>
                <button onClick={()=>handleEdit(s)}>Sửa</button>
                <button onClick={()=>handleDelete(s.id)} style={{ marginLeft:6, background:'#ef4444', color:'#fff' }}>Xóa</button>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
