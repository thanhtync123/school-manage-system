import React, { useEffect, useState } from "react"
import localforage from "localforage"
import { deleteDoc } from "../db"

export default function AwardList({ students = [], activities = [], refresh }) {
  const [awards, setAwards] = useState([])

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setAwards(all.filter(i => i && i.type === "award"))
  }

  const handleDelete = async (a) => {
    if (!window.confirm("Xóa giải thưởng này?")) return
    await deleteDoc(a)
    await load()
    refresh?.()
  }

  useEffect(() => { load() }, [])

  const getStudentName = id => students.find(s=>s.id===id)?.fullName || "-"
  const getActivityTitle = id => activities.find(a=>a.id===id)?.title || "-"

  if (!awards.length) return <p>Chưa có giải thưởng nào.</p>

  return (
    <table border="1" cellPadding="6" style={{ width:'100%', borderCollapse:'collapse' }}>
      <thead>
        <tr>
          <th>Học sinh</th>
          <th>Hoạt động</th>
          <th>Tên giải thưởng</th>
          <th>Cấp độ</th>
          <th>Ghi chú</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {awards.map(a => (
          <tr key={a.id}>
            <td>{getStudentName(a.studentId)}</td>
            <td>{getActivityTitle(a.activityId)}</td>
            <td>{a.title}</td>
            <td>{a.level}</td>
            <td>{a.note || "-"}</td>
            <td><button onClick={()=>handleDelete(a)}>🗑️</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
