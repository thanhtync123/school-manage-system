import React, { useState, useEffect } from "react"
import localforage from "localforage"
import backupService from "../services/backupService" // 🔗 kết nối trực tiếp service
import { toast } from "sonner" // shadcn/ui toast

export default function BackupRestore({ onRestored }) {
  const [importFile, setImportFile] = useState(null)
  const [history, setHistory] = useState([])

  // --- Load lịch sử backup ---
  const loadHistory = async () => {
    const list = await backupService.listSnapshots()
    setHistory(list)
  }

  useEffect(() => {
    loadHistory()
  }, [])

  // --- Tự động backup định kỳ (mỗi 24h) ---
  useEffect(() => {
    const auto = setInterval(async () => {
      try {
        await backupService.createSnapshot({ createdBy: "system-auto" })
        toast.success("Đã tự động tạo bản sao lưu hôm nay ✨")
        loadHistory()
      } catch (err) {
        console.error(err)
        toast.error("Tự động sao lưu thất bại")
      }
    }, 24 * 60 * 60 * 1000)

    return () => clearInterval(auto)
  }, [])

  // --- Backup thủ công ---
  const handleBackup = async () => {
    try {
      const snapshot = await backupService.createSnapshot({ createdBy: "user-manual" })
      toast.success("Backup thành công! 🎉")
      loadHistory()
    } catch (err) {
      console.error(err)
      toast.error("Backup thất bại!")
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) setImportFile(e.target.files[0])
  }

  // --- Khôi phục từ file ---
  const handleRestore = () => {
    if (!importFile) return toast.error("Vui lòng chọn file JSON để khôi phục!")

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result)
        await backupService.restoreSnapshot(data, { overwrite: true })
        toast.success("Khôi phục dữ liệu thành công!")
        onRestored?.()
        loadHistory()
      } catch (err) {
        console.error(err)
        toast.error("Khôi phục thất bại! File không hợp lệ.")
      }
    }
    reader.readAsText(importFile)
  }

  return (
    <div style={wrapStyle}>
      <h3 style={{ marginBottom: 15 }}>💾 Sao lưu & Khôi phục dữ liệu</h3>

      <div style={rowStyle}>
        <button onClick={handleBackup} style={buttonStyle}>📥 Backup dữ liệu</button>
        <input type="file" accept=".json" onChange={handleFileChange} style={inputStyle} />
        <button onClick={handleRestore} style={buttonStyle}>📤 Khôi phục dữ liệu</button>
      </div>

      <h4 style={{ marginTop: 25 }}>🕒 Lịch sử backup</h4>
      <div style={historyBox}>
        {history.length === 0 && <p>Chưa có bản sao lưu nào.</p>}
        {history.map((item) => (
          <div key={item.id} style={historyItem}>
            <span><b>{item.id}</b></span>
            <span>{new Date(item.createdAt).toLocaleString()}</span>
            <button
              style={smallBtn}
              onClick={async () => {
                const snapshot = await backupService.getSnapshot(item.id)
                await backupService.restoreSnapshot(snapshot, { overwrite: true })
                toast.success("Đã khôi phục từ bản backup này")
                onRestored?.()
              }}
            >Khôi phục</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- Style ---
const wrapStyle = {
  marginBottom: 30,
  padding: 15,
  border: "1px solid #ccc",
  borderRadius: 8,
  background: "#fff",
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
}

const rowStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  alignItems: "center"
}

const buttonStyle = {
  padding: "8px 16px",
  border: "none",
  borderRadius: 4,
  backgroundColor: "#6366f1",
  color: "#fff",
  cursor: "pointer"
}

const inputStyle = {
  padding: 8,
  border: "1px solid #ccc",
  borderRadius: 4,
  minWidth: 200,
  flex: 1
}

const historyBox = {
  marginTop: 10,
  padding: 10,
  border: "1px solid #eee",
  borderRadius: 6,
  background: "#fafafa"
}

const historyItem = {
  display: "flex",
  justifyContent: "space-between",
  borderBottom: "1px solid #eee",
  padding: "6px 0"
}

const smallBtn = {
  padding: "4px 8px",
  fontSize: 12,
  border: "none",
  background: "#22c55e",
  color: "white",
  borderRadius: 4,
  cursor: "pointer"
}