// src/components/guest/GuestStudentView.jsx
import React from "react";

export default function GuestStudentView({ students, scores, conducts, activities, awards }) {
  return (
    <div style={box}>
      <h3>👩‍🎓 Thông tin học sinh</h3>
      {students.map(s => (
        <div key={s.id} style={item}>
          <b>{s.fullName || s.name}</b> — {s.class || "Chưa có lớp"}
          <ul>
            <li>📘 Bảng điểm: {scores.filter(sc => sc.studentId === s.id).map(sc => `${sc.subject}: ${sc.avgScore || 0}`).join(", ") || "Chưa có"}</li>
            <li>📝 Hạnh kiểm: {conducts.filter(c => c.studentId === s.id).map(c => c.rank).join(", ") || "Chưa đánh giá"}</li>
            <li>🏆 Hoạt động: {activities.filter(a => a.studentId === s.id).map(a => a.name).join(", ") || "Chưa có"}</li>
            <li>🏅 Giải thưởng: {awards.filter(a => a.studentId === s.id).map(a => a.name).join(", ") || "Chưa có"}</li>
          </ul>
        </div>
      ))}
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const item = { borderBottom: "1px solid #eee", padding: "10px 0" };
