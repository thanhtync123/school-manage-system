import React from "react"
import localforage from "localforage"

export default function ActivityList({ activities = [], students = [] }) {
  const findStudentName = id => {
    const s = students.find(st => st.id === id)
    return s ? s.fullName || s.name : "(Không rõ)"
  }

  async function handleDelete(a) {
    if (!window.confirm(`Xoá hoạt động "${a.title}"?`)) return
    await localforage.removeItem(a.id)
    alert("Đã xoá hoạt động!")
    window.location.reload()
  }

  if (activities.length === 0)
    return <div>Chưa có hoạt động nào được ghi nhận.</div>

  return (
    <div style={{ overflowX: "auto" }}>
      <table border="1" width="100%" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background:'#f5f5f5' }}>
            <th>Học sinh</th>
            <th>Tên hoạt động / cuộc thi</th>
            <th>Loại</th>
            <th>Cấp độ</th>
            <th>Năm học</th>
            <th>Giải thưởng</th>
            <th>Ghi chú</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {activities.map(a => (
            <tr key={a.id}>
              <td>{findStudentName(a.studentId)}</td>
              <td>{a.title}</td>
              <td>{a.category}</td>
              <td>{a.level}</td>
              <td>{a.year}</td>
              <td>{a.award || "-"}</td>
              <td>{a.note}</td>
              <td>
                <button
                  style={{ background:'#ef4444', color:'#fff' }}
                  onClick={()=>handleDelete(a)}
                >
                  Xoá
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
