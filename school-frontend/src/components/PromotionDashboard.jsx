// PromotionDashboard.jsx
// UI quản lý chuyển cấp học sinh

import React, { useEffect, useState } from 'react'
import promotionService from '../services/promotionService'
import { toast } from 'sonner' // shadcn/ui toast

export default function PromotionDashboard() {
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState(null)
  const [previewResults, setPreviewResults] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    // Giả lập load danh sách lớp
    setClasses(['class-1-A','class-2-A','class-3-A','class-12-A'])
    loadHistory()
  }, [])

  const loadHistory = async () => {
    const h = await promotionService.getPromotionHistory()
    setHistory(h.reverse())
  }

  const handlePreview = async () => {
    if (!selectedClass) return toast.error('Vui lòng chọn lớp để xem trước!')
    const res = await promotionService.promoteClass(selectedClass, { dryRun: true })
    setPreviewResults(res)
    toast.success('✅ Xem trước chuyển cấp hoàn tất')
  }

  const handleCommit = async () => {
    if (!selectedClass) return toast.error('Vui lòng chọn lớp để thực hiện chuyển cấp!')
    const res = await promotionService.promoteClass(selectedClass, { dryRun: false })
    setPreviewResults(res)
    toast.success('🎉 Chuyển cấp thành công!')
    loadHistory()
  }

  return (
    <div style={{ padding:20 }}>
      <h2>🏫 Quản lý chuyển cấp học sinh</h2>

      <div style={{ margin:'15px 0' }}>
        <select value={selectedClass || ''} onChange={e => setSelectedClass(e.target.value)}>
          <option value='' disabled>Chọn lớp</option>
          {classes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={handlePreview} style={buttonStyle}>Xem trước</button>
        <button onClick={handleCommit} style={buttonStyle}>Chuyển cấp</button>
      </div>

      {previewResults.length > 0 && (
        <div style={{ marginTop:20 }}>
          <h3>📋 Kết quả xem trước / thực tế</h3>
          <table border={1} cellPadding={5} style={{ borderCollapse:'collapse', width:'100%' }}>
            <thead>
              <tr>
                <th>Học sinh</th>
                <th>Lớp cũ</th>
                <th>Lớp mới</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {previewResults.map(r => (
                <tr key={r.studentId}>
                  <td>{r.studentId}</td>
                  <td>{r.oldClass || '-'}</td>
                  <td>{r.newClass || '-'}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop:30 }}>
        <h3>🕒 Lịch sử chuyển cấp</h3>
        {history.length === 0 && <p>Chưa có lịch sử chuyển cấp.</p>}
        {history.map((h, idx) => (
          <div key={idx} style={{ marginBottom:10, padding:10, border:'1px solid #eee', borderRadius:4 }}>
            <strong>{new Date(h.timestamp).toLocaleString()}</strong>
            <ul>
              {h.results.map(r => (
                <li key={r.studentId}>{r.studentId}: {r.status} ({r.oldClass || '-'} → {r.newClass || '-'})</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

const buttonStyle = {
  marginLeft:10,
  padding:'6px 12px',
  border:'none',
  borderRadius:4,
  backgroundColor:'#6366f1',
  color:'white',
  cursor:'pointer'
}
