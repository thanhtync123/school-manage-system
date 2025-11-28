// src/utils.js
// --- Các hàm tiện ích dùng chung ---

/**
 * Xuất dữ liệu ra file CSV (hỗ trợ tiếng Việt UTF-8)
 * @param {string} filename - Tên file cần tải về (ví dụ: "hoc_sinh.csv")
 * @param {Array} rows - Mảng các đối tượng dữ liệu
 */
export function exportToCSV(filename, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    alert("Không có dữ liệu để xuất");
    return;
  }

  const headers = Object.keys(rows[0]);
  const csvRows = [
    headers.join(","), // header row
    ...rows.map((r) =>
      headers
        .map((k) => {
          const value = r[k] === undefined || r[k] === null ? "" : String(r[k]);
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(",")
    ),
  ];

  // Thêm BOM để Excel hiển thị tiếng Việt đúng
  const csvContent = "\uFEFF" + csvRows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Tạo ID ngẫu nhiên, có thể dùng cho bất kỳ loại bản ghi nào
 * @param {string} prefix - Tiền tố ID (ví dụ: student, teacher)
 */
export function randomId(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Định dạng ngày dd/mm/yyyy
 * @param {string|Date} date
 */
export function formatDate(date) {
  const d = new Date(date);
  if (isNaN(d)) return "";
  return `${d.getDate().toString().padStart(2, "0")}/${
    (d.getMonth() + 1).toString().padStart(2, "0")
  }/${d.getFullYear()}`;
}

/**
 * Kiểm tra object hoặc array rỗng
 * @param {*} val
 */
export function isEmpty(val) {
  if (val == null) return true;
  if (Array.isArray(val)) return val.length === 0;
  if (typeof val === "object") return Object.keys(val).length === 0;
  return false;
}

/**
 * Tạo bản sao sâu (deep clone) object/array
 * @param {*} obj
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Lọc mảng theo key/value
 * @param {Array} arr
 * @param {Object} criteria - { key1: value1, key2: value2, ... }
 */
export function filterBy(arr, criteria) {
  if (!Array.isArray(arr) || !criteria) return arr;
  return arr.filter((item) =>
    Object.keys(criteria).every((k) => item[k] === criteria[k])
  );
}
