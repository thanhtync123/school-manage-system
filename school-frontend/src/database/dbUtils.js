// ===============================
// 📘 dbUtils.js — Quản lý lưu trữ dữ liệu LocalForage + kiểm tra hợp lệ
// ===============================

import localforage from "./db"; // instance localforage
import { validateAllData, checkDataConsistency } from "../utils/validation";
import { exportToCSV } from "./utils";

// ===============================
// 🔹 1. Sinh ID tự động
// ===============================
/**
 * Tạo ID tự động dựa trên loại dữ liệu + prefix + index
 * @example generateId("student", "VL001_10A1", 1) => "student_VL001_10A1_0001"
 */
export function generateId(type, prefix = "GEN", index = 1) {
  const padded = String(index).padStart(4, "0");
  return `${type}_${prefix}_${padded}`;
}

// ===============================
// 🔹 2. Các hàm thao tác dữ liệu cơ bản
// ===============================

/**
 * Lưu một bản ghi (tạo mới hoặc cập nhật)
 * @param {object} doc - đối tượng cần lưu (phải có type + id)
 */
export async function saveDoc(doc) {
  if (!doc || !doc.type) throw new Error("Thiếu thuộc tính 'type' trong tài liệu!");
  if (!doc.id) throw new Error("Thiếu id trong tài liệu!");

  // Validate tối thiểu theo từng loại
  const basicValidation = checkSingleDoc(doc);
  if (basicValidation.length > 0) {
    throw new Error("Dữ liệu không hợp lệ: " + basicValidation.join("; "));
  }

  await localforage.setItem(doc.id, JSON.stringify(doc));
  return doc;
}

/**
 * Lấy tất cả bản ghi theo type
 */
export async function getAllByType(type) {
  const keys = await localforage.keys();
  const all = await Promise.all(
    keys.map(async (k) => {
      const raw = await localforage.getItem(k);
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    })
  );
  return all.filter((item) => item && item.type === type);
}

/**
 * Lấy bản ghi theo trường cụ thể
 */
export async function getByField(type, field, value) {
  const all = await getAllByType(type);
  return all.filter((item) => item[field] === value);
}

/**
 * Lấy một bản ghi theo id
 */
export async function getById(id) {
  const raw = await localforage.getItem(id);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Xóa bản ghi
 */
export async function deleteDoc(itemOrId) {
  const id = typeof itemOrId === "string" ? itemOrId : itemOrId?.id;
  if (!id) return false;
  await localforage.removeItem(id);
  return true;
}

// ===============================
// 🔹 3. Validate & kiểm tra consistency toàn hệ thống
// ===============================

/**
 * Kiểm tra hợp lệ cho một bản ghi riêng lẻ (dựa vào type)
 */
import {
  validateStudent,
  validateTeacher,
  validateSchool,
  validateClass,
  validateSubject,
  validateScore,
  validateConduct,
  validateActivity,
  validateAward
} from "../utils/validation";

export function checkSingleDoc(doc) {
  if (!doc || !doc.type) return ["Thiếu type trong tài liệu."];

  switch (doc.type) {
    case "student":
      return validateStudent(doc);
    case "teacher":
      return validateTeacher(doc);
    case "school":
      return validateSchool(doc);
    case "class":
      return validateClass(doc);
    case "subject":
      return validateSubject(doc);
    case "score":
      return validateScore(doc);
    case "conduct":
      return validateConduct(doc);
    case "activity":
      return validateActivity(doc);
    case "award":
      return validateAward(doc);
    default:
      return [];
  }
}

/**
 * Kiểm tra toàn bộ dữ liệu hiện có trong localforage
 */
export async function validateAllFromDB() {
  const db = await loadEntireDB();
  return validateAllData(db);
}

// ===============================
// 🔹 4. Backup & Restore
// ===============================

/**
 * Tải toàn bộ DB ra object
 */
export async function loadEntireDB() {
  const keys = await localforage.keys();
  const records = await Promise.all(
    keys.map(async (k) => {
      const raw = await localforage.getItem(k);
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    })
  );

  const grouped = {};
  for (const r of records.filter(Boolean)) {
    if (!grouped[r.type]) grouped[r.type] = [];
    grouped[r.type].push(r);
  }
  return grouped;
}

/**
 * Xuất toàn bộ dữ liệu ra JSON (backup)
 */
export async function exportBackup() {
  const db = await loadEntireDB();
  const validation = validateAllData(db);
  return {
    meta: {
      exportedAt: new Date().toISOString(),
      totalRecords: Object.values(db).reduce((sum, arr) => sum + arr.length, 0),
      totalErrors: validation.totalErrors
    },
    data: db
  };
}

/**
 * Khôi phục dữ liệu từ file JSON backup
 * @param {object} backup - đối tượng đã parse từ JSON
 * @param {boolean} overwrite - nếu true sẽ xóa dữ liệu cũ
 */
export async function restoreBackup(backup, overwrite = false) {
  if (!backup?.data) throw new Error("File backup không hợp lệ.");

  if (overwrite) {
    const keys = await localforage.keys();
    for (const k of keys) await localforage.removeItem(k);
  }

  const data = backup.data;
  for (const [type, arr] of Object.entries(data)) {
    for (const doc of arr) {
      await saveDoc(doc);
    }
  }
  return true;
}

// ===============================
// 🔹 5. Xuất CSV & Tiện ích
// ===============================

export async function exportTypeToCSV(type, filename = `${type}.csv`) {
  const data = await getAllByType(type);
  exportToCSV(filename, data);
}

/**
 * Kiểm tra toàn hệ thống có lỗi logic giữa các bảng không
 */
export async function checkConsistencyReport() {
  const db = await loadEntireDB();
  const errors = checkDataConsistency(db);
  return { totalErrors: errors.length, errors };
}
