import React, { useEffect, useState } from "react"
import localforage from "localforage"
import { deleteDoc } from "../db"

export default function ConductList({ students = [], refresh }) {
  const [conducts, setConducts] = useState([])

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setConducts(all.filter(i => i && i.type === "conduct"))
  }

  const handleDelete = async (c) => {
    if (!window.confirm("Xóa hạnh kiểm này?")) return
    await deleteDoc(c)
    await load()
    refresh?.()
  }

  useEffect(() => { load() }, [])

  if (!conducts.length) return <p>Chưa có hạnh kiểm nào.</p>

  const getStudentName = id => students.find(s=>s.id===id)?.fullName || "-"

  return (
    <table border="1" cellPadding="6" style={{ width:'100%', borderCollapse:'collapse' }}>
      <thead>
        <tr>
          <th>Học sinh</th>
          <th>Học kỳ</th>
          <th>Xếp loại</th>
          <th>Nhận xét</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {conducts.map(c => (
          <tr key={c.id}>
            <td>{getStudentName(c.studentId)}</td>
            <td>{c.semester}</td>
            <td>{c.rank}</td>
            <td>{c.note || "-"}</td>
            <td><button onClick={()=>handleDelete(c)}>🗑️</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
