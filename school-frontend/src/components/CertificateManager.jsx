import React, { useState, useEffect } from "react"
import localforage from "localforage"
import { deleteDoc } from "../db"

export default function CertificateManager({ students = [], refresh }) {
  const [certificates, setCertificates] = useState([])
  const [studentId, setStudentId] = useState("")
  const [title, setTitle] = useState("")
  const [file, setFile] = useState(null)

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setCertificates(all.filter(i => i && i.type === "certificate"))
  }

  const handleUpload = async () => {
    if (!studentId || !title || !file) return alert("Vui lòng chọn học sinh, nhập tên chứng nhận và chọn file!")

    const reader = new FileReader()
    reader.onload = async (e) => {
      const id = "certificate_" + Date.now()
      await localforage.setItem(id, JSON.stringify({
        id,
        type: "certificate",
        studentId,
        title,
        fileData: e.target.result,
        fileName: file.name,
        createdAt: new Date().toISOString()
      }))
      alert("Đã lưu chứng nhận!")
      setStudentId(""); setTitle(""); setFile(null)
      load()
      refresh?.()
    }
    reader.readAsDataURL(file)
  }

  const handleDelete = async (c) => {
    if (!window.confirm("Xóa chứng nhận này?")) return
    await deleteDoc(c)
    await load()
    refresh?.()
  }

  useEffect(() => { load() }, [])

  const getStudentName = id => students.find(s=>s.id===id)?.fullName || "-"

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:10 }}>
      <h3>📄 Quản lý chứng nhận</h3>

      <select value={studentId} onChange={e=>setStudentId(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }}>
        <option value="">-- Chọn học sinh --</option>
        {students.map(s => <option key={s.id} value={s.id}>{s.fullName || s.name}</option>)}
      </select>

      <input placeholder="Tên chứng nhận" value={title} onChange={e=>setTitle(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }} />
      <input type="file" onChange={e=>setFile(e.target.files[0])} style={{ display:'block', marginBottom:8 }} />

      <button onClick={handleUpload}>Upload</button>

      {certificates.length > 0 && (
        <table border="1" cellPadding="6" style={{ width:'100%', borderCollapse:'collapse', marginTop:10 }}>
          <thead>
            <tr>
              <th>Học sinh</th>
              <th>Tên chứng nhận</th>
              <th>File</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {certificates.map(c => (
              <tr key={c.id}>
                <td>{getStudentName(c.studentId)}</td>
                <td>{c.title}</td>
                <td><a href={c.fileData} download={c.fileName}>📎 {c.fileName}</a></td>
                <td><button onClick={()=>handleDelete(c)}>🗑️</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
