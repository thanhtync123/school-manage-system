import React, { useState } from "react"
import localforage from "localforage"

export default function GradeForm({ students = [], subjects = [], onSaved }) {
  const [studentId, setStudentId] = useState("")
  const [subjectId, setSubjectId] = useState("")
  const [oral, setOral] = useState("")
  const [quiz, setQuiz] = useState("")
  const [midterm, setMidterm] = useState("")
  const [finalExam, setFinalExam] = useState("")

  const handleSave = async () => {
    if (!studentId || !subjectId) return alert("Vui lòng chọn học sinh và môn học!")

    const avgScore =
      (parseFloat(oral || 0) + parseFloat(quiz || 0) + parseFloat(midterm || 0) + parseFloat(finalExam || 0)) / 4

    const id = "grade_" + Date.now()
    await localforage.setItem(id, JSON.stringify({
      id,
      type: "grade",
      studentId,
      subjectId,
      oral: parseFloat(oral || 0),
      quiz: parseFloat(quiz || 0),
      midterm: parseFloat(midterm || 0),
      finalExam: parseFloat(finalExam || 0),
      avgScore,
      createdAt: new Date().toISOString()
    }))

    alert("Đã lưu điểm!")
    setStudentId(""); setSubjectId(""); setOral(""); setQuiz(""); setMidterm(""); setFinalExam("")
    onSaved?.()
  }

  return (
    <div style={{ border:'1px solid #ccc', padding:10, borderRadius:6, marginBottom:10 }}>
      <h3>📝 Thêm bảng điểm</h3>

      <select value={studentId} onChange={e=>setStudentId(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }}>
        <option value="">-- Chọn học sinh --</option>
        {students.map(s => <option key={s.id} value={s.id}>{s.fullName || s.name}</option>)}
      </select>

      <select value={subjectId} onChange={e=>setSubjectId(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }}>
        <option value="">-- Chọn môn học --</option>
        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <input placeholder="Điểm miệng" value={oral} onChange={e=>setOral(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }} />
      <input placeholder="Điểm 15 phút" value={quiz} onChange={e=>setQuiz(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }} />
      <input placeholder="Điểm 1 tiết" value={midterm} onChange={e=>setMidterm(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }} />
      <input placeholder="Điểm thi cuối kỳ" value={finalExam} onChange={e=>setFinalExam(e.target.value)} style={{ display:'block', width:'100%', marginBottom:8 }} />

      <button onClick={handleSave}>Lưu</button>
    </div>
  )
}
