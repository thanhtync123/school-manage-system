// src/db.js
import Dexie from "dexie";

// --- Khởi tạo DB ---
const db = new Dexie("EduMekongDB");

// --- Schema: id là primary key, & indexes cho quan hệ ---
db.version(1).stores({
  schools: "++id,name,level,province",
  students: "++id,fullName,className,dob,schoolId,[schoolId+className]",
  teachers: "++id,fullName,subject,schoolId",
  incidents: "++id,studentId,teacherId,date",
  scores: "++id,studentId,subject,score",
  activities: "++id,name,date",
  activityParticipants: "++id,activityId,studentId", // n-n
  awards: "++id,studentId,activityId,name",
  conducts: "++id,studentId,rank,term",
  certificates: "++id,studentId,name,issuedBy,date",
  users: "++id,username,role,email",
  notifications: "++id,title,content,date"
});

// --- Lưu một bản ghi ---
export async function saveDoc(table, data) {
  const now = new Date().toISOString();
  const record = { ...data, updatedAt: now };
  if (!data.createdAt) record.createdAt = now;
  const id = data.id || await db[table].add(record);
  if (data.id) await db[table].put(record);
  return id;
}

// --- Lấy tất cả bản ghi ---
export async function getAll(table) {
  return db[table].toArray();
}

// --- Lấy theo id ---
export async function getById(table, id) {
  return db[table].get(id);
}

// --- Xóa bản ghi ---
export async function deleteDoc(table, id) {
  return db[table].delete(id);
}

// --- Export Dexie DB ---
export default db;
