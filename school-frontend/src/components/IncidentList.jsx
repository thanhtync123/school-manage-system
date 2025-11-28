import React from 'react'
import localforage from 'localforage'

export default function IncidentList({ incidents = [], onDelete }) {
  const handleDelete = async (item) => {
    if (!window.confirm('Xác nhận xoá "' + item.title + '"?')) return

    try {
      await localforage.removeItem(item.id)
      alert('Đã xoá')
      onDelete?.()
    } catch (e) {
      console.error(e)
      alert('Lỗi xoá: ' + e.message)
    }
  }

  return (
    <div>
      <div className="list card" style={{ maxHeight:450, overflow:'auto', border:'1px solid #ddd', padding:8, borderRadius:6 }}>
        {incidents.length === 0 && <div className="small">Chưa có sự cố nào.</div>}
        {incidents.map(i => (
          <div key={i.id} className="item" style={{ marginBottom:6, padding:6, borderBottom:'1px solid #eee' }}>
            <div>
              <div className="meta"><strong>{i.title}</strong> — {i.severity} — <span className="small">Trạng thái: {i.status}</span></div>
              <div className="small">{i.description || ''} {i.estimateCost ? ' • Ước tính: '+i.estimateCost+' VND' : ''}</div>
            </div>
            <div className="actions" style={{ marginTop:4 }}>
              <button
                onClick={()=>navigator.clipboard.writeText(JSON.stringify(i)).then(()=>alert('Đã copy JSON'))}
                style={{ marginRight:6 }}
              >
                Sao chép
              </button>
              <button
                onClick={()=>handleDelete(i)}
                style={{ background:'#ef4444', color:'#fff' }}
              >
                Xoá
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
