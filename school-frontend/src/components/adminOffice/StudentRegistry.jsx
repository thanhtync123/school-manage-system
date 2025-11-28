// src/components/adminOffice/StudentRegistry.jsx
import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function StudentRegistry({ students, refresh }) {
  const [form, setForm] = useState({ name:"", class:"", id:"" });

  const add = async (e) => {
    e.preventDefault();
    if (!form.name || !form.class) return toast.error("Điền đủ thông tin!");
    const id = form.id || Date.now().toString();
    await localforage.setItem(`student_${id}`, JSON.stringify({ id,...form,type:"student" }));
    toast.success("👩‍🎓 Hồ sơ học sinh đã lưu!");
    setForm({ name:"", class:"", id:"" });
    refresh();
  };

  return (
    <div style={box}>
      <h3>👩‍🎓 Quản lý hồ sơ học sinh</h3>
      <form onSubmit={add} style={formBox}>
        <input placeholder="Họ tên" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={input}/>
        <input placeholder="Lớp" value={form.class} onChange={e=>setForm({...form,class:e.target.value})} style={input}/>
        <button style={btn}>{form.id?"Cập nhật":"Thêm"}</button>
      </form>
      <ul style={list}>
        {students.map(s=>(
          <li key={s.id} style={item}>
            <b>{s.name}</b> — {s.class}
          </li>
        ))}
      </ul>
    </div>
  );
}

const box={border:"1px solid #ccc",padding:20,borderRadius:8,background:"#fff",marginBottom:20};
const formBox={display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:10,marginBottom:20};
const input={padding:8,borderRadius:6,border:"1px solid #ccc"};
const btn={background:"#003366",color:"white",border:"none",borderRadius:6,padding:"8px 14px"};
const list={listStyle:"none",padding:0};
const item={borderBottom:"1px solid #eee",padding:"10px 0"};
