import React, { useEffect, useState } from "react"
import localforage from "localforage"
import { deleteDoc } from "../db"

export default function GradeList({ students = [], subjects = [], refresh }) {
  const [grades, setGrades] = useState([])

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setGrades(all.filter(i => i && i.type === "grade"))
  }

  const handleDelete = async (g) => {
    if (!window.confirm("Xóa bảng điểm này?")) return
    await deleteDoc(g)
    await load()
    refresh?.()
  }

  useEffect(() => { load() }, [])

  if (!grades.length) return <p>Chưa có bảng điểm nào.</p>

  const getStudentName = id => students.find(s=>s.id===id)?.fullName || "-"
  const getSubjectName = id => subjects.find(s=>s.id===id)?.name || "-"

  return (
    <table border="1" cellPadding="6" style={{ width:'100%', borderCollapse:'collapse' }}>
      <thead>
        <tr>
          <th>Học sinh</th>
          <th>Môn học</th>
          <th>Miệng</th>
          <th>15 phút</th>
          <th>1 tiết</th>
          <th>Thi cuối kỳ</th>
          <th>Trung bình</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {grades.map(g => (
          <tr key={g.id}>
            <td>{getStudentName(g.studentId)}</td>
            <td>{getSubjectName(g.subjectId)}</td>
            <td>{g.oral}</td>
            <td>{g.quiz}</td>
            <td>{g.midterm}</td>
            <td>{g.finalExam}</td>
            <td>{g.avgScore.toFixed(2)}</td>
            <td><button onClick={()=>handleDelete(g)}>🗑️</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
