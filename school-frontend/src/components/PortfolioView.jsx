import React, { useEffect, useState } from "react"
import localforage from "localforage"

export default function PortfolioView({ students = [] }) {
  const [data, setData] = useState([])

  const load = async () => {
    const keys = await localforage.keys()
    const all = await Promise.all(keys.map(async k => JSON.parse(await localforage.getItem(k))))
    setData(all)
  }

  useEffect(() => { load() }, [])

  if (!students.length) return <p>Chưa có học sinh.</p>

  return (
    <div>
      <h2>📚 Hồ sơ tổng hợp học sinh</h2>
      {students.map(s => {
        const grades = data.filter(d=>d.type==='grade' && d.studentId===s.id)
        const conducts = data.filter(d=>d.type==='conduct' && d.studentId===s.id)
        const activities = data.filter(d=>d.type==='activity' && d.studentId===s.id)
        const awards = data.filter(d=>d.type==='award' && d.studentId===s.id)
        const certificates = data.filter(d=>d.type==='certificate' && d.studentId===s.id)

        return (
          <div key={s.id} style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:15 }}>
            <h3>{s.fullName || s.name}</h3>

            <strong>📘 Bảng điểm:</strong>
            {grades.length ? (
              <ul>{grades.map(g => <li key={g.id}>{g.subjectId}: {g.avgScore?.toFixed(2)}</li>)}</ul>
            ) : <p>- Chưa có bảng điểm</p>}

            <strong>📝 Hạnh kiểm:</strong>
            {conducts.length ? (
              <ul>{conducts.map(c => <li key={c.id}>{c.semester}: {c.rank} ({c.note || '-'})</li>)}</ul>
            ) : <p>- Chưa có hạnh kiểm</p>}

            <strong>🏅 Hoạt động / Cuộc thi:</strong>
            {activities.length ? (
              <ul>{activities.map(a => <li key={a.id}>{a.title} ({a.category || '-'})</li>)}</ul>
            ) : <p>- Chưa có hoạt động</p>}

            <strong>🏆 Giải thưởng:</strong>
            {awards.length ? (
              <ul>{awards.map(a => <li key={a.id}>{a.title} ({a.level || '-'})</li>)}</ul>
            ) : <p>- Chưa có giải thưởng</p>}

            <strong>📄 Chứng nhận:</strong>
            {certificates.length ? (
              <ul>{certificates.map(c => <li key={c.id}><a href={c.fileData} download={c.fileName}>{c.title}</a></li>)}</ul>
            ) : <p>- Chưa có chứng nhận</p>}
          </div>
        )
      })}
    </div>
  )
}
