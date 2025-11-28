// src/components/adminOffice/ClassSchedule.jsx
import React, { useState, useEffect } from "react";
import localforage from "localforage";
import { toast } from "react-toastify";

export default function ClassSchedule() {
  const [schedule, setSchedule] = useState([]);
  const [form, setForm] = useState({ class:"", subject:"", teacher:"", room:"" });

  const load = async () => {
    const keys = await localforage.keys();
    const arr = [];
    for(const k of keys){
      if(k.startsWith("schedule_")) arr.push(JSON.parse(await localforage.getItem(k)));
    }
    setSchedule(arr.reverse());
  };

  useEffect(()=>{load();},[]);

  const add = async (e) => {
    e.preventDefault();
    if(!form.class||!form.subject||!form.teacher||!form.room) return toast.error("Điền đủ thông tin!");
    const id = Date.now().toString();
    await localforage.setItem(`schedule_${id}`, JSON.stringify({id,...form}));
    toast.success("📚 Thời khóa biểu đã lưu!");
    setForm({ class:"", subject:"", teacher:"", room:"" });
    load();
  };

  const del = async (id) => {
    if(!window.confirm("Xóa mục này?")) return;
    await localforage.removeItem(`schedule_${id}`);
    load();
  };

  return (
    <div style={box}>
      <h3>📚 Quản lý Thời khóa biểu</h3>
      <form onSubmit={add} style={formBox}>
        <input placeholder="Lớp" value={form.class} onChange={e=>setForm({...form,class:e.target.value})} style={input}/>
        <input placeholder="Môn học" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} style={input}/>
        <input placeholder="Giáo viên" value={form.teacher} onChange={e=>setForm({...form,teacher:e.target.value})} style={input}/>
        <input placeholder="Phòng học" value={form.room} onChange={e=>setForm({...form,room:e.target.value})} style={input}/>
        <button style={btn}>Thêm</button>
      </form>
      <ul style={list}>
        {schedule.map(s=>(
          <li key={s.id} style={item}>
            <b>{s.class}</b> — {s.subject} ({s.teacher}) [{s.room}]
            <button onClick={()=>del(s.id)} style={btnDel}>Xóa</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const box={border:"1px solid #ccc",padding:20,borderRadius:8,background:"#fff",marginBottom:20};
const formBox={display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr auto",gap:10,marginBottom:20};
const input={padding:8,borderRadius:6,border:"1px solid #ccc"};
const btn={background:"#003366",color:"white",border:"none",borderRadius:6,padding:"8px 14px"};
const btnDel={background:"#c0392b",color:"white",border:"none",borderRadius:6,padding:"4px 10px"};
const list={listStyle:"none",padding:0};
const item={borderBottom:"1px solid #eee",padding:"10px 0"};
