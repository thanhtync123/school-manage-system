import React, { useEffect, useState } from "react"
import localforage from "localforage"
import { deleteDoc } from "../db"

export default function SubjectList({ refresh }) {
  const [subjects, setSubjects] = useState([])

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setSubjects(all.filter(i => i && i.type === "subject"))
  }

  const handleDelete = async (s) => {
    if (!window.confirm(`Xóa môn học "${s.name}"?`)) return
    await deleteDoc(s)
    await load()
    refresh?.()
  }

  useEffect(() => { load() }, [])

  if (!subjects.length) return <p>Chưa có môn học nào.</p>

  return (
    <table border="1" cellPadding="6" style={{ width:'100%', borderCollapse:'collapse' }}>
      <thead>
        <tr>
          <th>Tên môn học</th>
          <th>Cấp học áp dụng</th>
          <th>Ghi chú</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {subjects.map(s => (
          <tr key={s.id}>
            <td>{s.name}</td>
            <td>{s.level}</td>
            <td>{s.note || "-"}</td>
            <td><button onClick={()=>handleDelete(s)}>🗑️</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
