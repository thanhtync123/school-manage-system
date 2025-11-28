import React, { useEffect, useState } from "react";
import localforage from "localforage";

export default function EducationStats() {
  const [stats, setStats] = useState({ schools: 0, teachers: 0, students: 0 });

  useEffect(() => {
    const loadStats = async () => {
      const keys = await localforage.keys();
      let s = 0, t = 0, st = 0;
      keys.forEach(k => {
        if (k.startsWith("school_")) s++;
        if (k.startsWith("teacher_")) t++;
        if (k.startsWith("student_")) st++;
      });
      setStats({ schools: s, teachers: t, students: st });
    };
    loadStats();
  }, []);

  return (
    <div style={box}>
      <h3>📈 Thống kê giáo dục toàn hệ thống</h3>
      <ul style={list}>
        <li>🏫 Số trường học: <b>{stats.schools}</b></li>
        <li>👩‍🏫 Số giáo viên: <b>{stats.teachers}</b></li>
        <li>🎓 Số học sinh: <b>{stats.students}</b></li>
      </ul>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8 };
const list = { listStyle: "none", padding: 0, lineHeight: "1.8em" };
