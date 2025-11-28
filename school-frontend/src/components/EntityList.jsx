import localforage from "localforage"

export default function EntityList({ items, onDelete }) {
  if (!items?.length) return <div>Không có dữ liệu</div>

  const handleDelete = async (id) => {
    try {
      await localforage.removeItem(id)
      onDelete?.(id)
    } catch(err) {
      console.error("Lỗi xóa item:", err)
    }
  }

  return (
    <div style={{ border:'1px solid #ddd', padding:10, borderRadius:6 }}>
      {items.map(i => (
        <div key={i.id} style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
          <span>{i.fullName || i.name || '(Không tên)'} – {i.note || ''}</span>
          <button onClick={() => handleDelete(i.id)}>Xóa</button>
        </div>
      ))}
    </div>
  )
}
