import React from "react"

/**
 * SchoolRanking
 * @param {*} students - mảng học sinh { id, fullName, name, className }
 * @param {*} scores - mảng bảng điểm { studentId, avgScore }
 * @param {*} conducts - mảng hạnh kiểm { studentId, rank }
 */
export default function SchoolRanking({ students, scores, conducts }) {
  if (!students.length) return <p>Chưa có học sinh để xếp hạng.</p>

  // --- Tính điểm trung bình và hạnh kiểm mỗi học sinh ---
  const ranking = students.map(s => {
    const sScores = scores.filter(sc => sc.studentId === s.id)
    const avgScore = sScores.length
      ? sScores.reduce((sum, sc) => sum + Number(sc.avgScore || 0), 0) / sScores.length
      : 0
    const sConduct = conducts.find(c => c.studentId === s.id)
    const conductRank = sConduct?.rank || "Chưa đánh giá"

    return {
      id: s.id,
      name: s.fullName || s.name,
      className: s.className || "",
      avgScore: parseFloat(avgScore.toFixed(2)),
      conductRank
    }
  })

  // --- Sắp xếp giảm dần theo avgScore ---
  const sortedRanking = ranking.sort((a, b) => b.avgScore - a.avgScore)

  return (
    <div style={panelStyle}>
      <h3 style={{ marginBottom: 15 }}>🏫 Xếp hạng học sinh</h3>

      <div style={{ overflowX: "auto" }}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Hạng</th>
              <th style={thStyle}>Học sinh</th>
              <th style={thStyle}>Lớp</th>
              <th style={thStyle}>Điểm TB</th>
              <th style={thStyle}>Hạnh kiểm</th>
            </tr>
          </thead>
          <tbody>
            {sortedRanking.map((r, idx) => (
              <tr key={r.id} style={{ backgroundColor: idx % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                <td style={tdStyle}>{idx + 1}</td>
                <td style={tdStyle}>{r.name}</td>
                <td style={tdStyle}>{r.className}</td>
                <td style={tdStyle}>{r.avgScore}</td>
                <td style={tdStyle}>{r.conductRank}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// --- Style ---
const panelStyle = {
  marginBottom: 30,
  padding: 15,
  border: "1px solid #ccc",
  borderRadius: 8,
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  backgroundColor: "#fff"
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: 600
}

const theadStyle = {
  backgroundColor: "#f5f5f5"
}

const thStyle = {
  padding: "8px 12px",
  border: "1px solid #ddd",
  textAlign: "left"
}

const tdStyle = {
  padding: "8px 12px",
  border: "1px solid #ddd"
}
