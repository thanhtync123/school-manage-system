import React, { useState, useEffect } from "react";
import localforage from "localforage";

export default function DepartmentReports() {
  const [reports, setReports] = useState([]);

  const load = async () => {
    const keys = await localforage.keys();
    const all = [];
    for (const k of keys) {
      if (k.startsWith("school_report_")) {
        const raw = await localforage.getItem(k);
        all.push(JSON.parse(raw));
      }
    }
    setReports(all.reverse());
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={box}>
      <h3>📊 Báo cáo từ các trường</h3>
      {reports.length === 0 && <p>Chưa có báo cáo nào.</p>}
      {reports.map((r) => (
        <div key={r.id} style={card}>
          <h4>{r.schoolName}</h4>
          <p><b>Tiêu đề:</b> {r.title}</p>
          <p>{r.content}</p>
          <small>Ngày gửi: {r.date}</small>
        </div>
      ))}
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8 };
const card = { background: "#f4f6f8", padding: 10, borderRadius: 6, marginBottom: 8 };
