import React from "react"
import localforage from "localforage"

export default function ScoreList({ scores = [], students = [] }) {
  const findStudentName = (id) => {
    const s = students.find(st => st._id === id || st.id === id)
    return s ? s.fullName || s.name : "(Không rõ)"
  }

  async function handleDelete(score) {
    if (!window.confirm(`Xoá điểm môn ${score.subject}?`)) return
    await localforage.removeItem(score.id)
    alert("Đã xoá điểm!")
    window.location.reload()
  }

  if (scores.length === 0)
    return <div>Chưa có bảng điểm nào.</div>

  return (
    <div style={{ overflowX: "auto" }}>
      <table border="1" width="100%" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            <th>Học sinh</th>
            <th>Lớp</th>
            <th>Cấp học</th>
            <th>Năm học</th>
            <th>Môn</th>
            <th>Thường</th>
            <th>Giữa kỳ</th>
            <th>Cuối kỳ</th>
            <th>TB</th>
            <th>Học lực</th>
            <th>Hạnh kiểm</th>
            <th>Ghi chú</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {scores.map(s => (
            <tr key={s.id}>
              <td>{findStudentName(s.studentId)}</td>
              <td>{s.className}</td>
              <td>{s.gradeLevel}</td>
              <td>{s.year}</td>
              <td>{s.subject}</td>
              <td>{s.scoreRegular}</td>
              <td>{s.scoreMidterm}</td>
              <td>{s.scoreFinal}</td>
              <td>{s.average}</td>
              <td>{s.academicRank}</td>
              <td>{s.conduct}</td>
              <td>{s.note}</td>
              <td>
                <button
                  style={{ background: "#ef4444", color: "#fff" }}
                  onClick={() => handleDelete(s)}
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
