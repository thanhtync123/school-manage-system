// src/utils/format.js

// ✨ Viết hoa chữ cái đầu của từng từ
export function capitalizeWords(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// 📅 Chuyển ngày sang định dạng ISO yyyy-mm-dd
export function normalizeDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date)) return "";
  return date.toISOString().split("T")[0];
}

// 🏫 Tạo mã ID học sinh
// Ví dụ: VL-10A1-0001
export function generateStudentId({ provinceCode = "VL", className = "10A1", index = 1 }) {
  const padded = String(index).padStart(4, "0");
  return `${provinceCode}-${className}-${padded}`;
}

// 👨‍🏫 Tạo mã ID giáo viên
// Ví dụ: VL-GV-023
export function generateTeacherId({ provinceCode = "VL", index = 1 }) {
  return `${provinceCode}-GV-${String(index).padStart(3, "0")}`;
}

// ⚠️ Tạo mã sự cố
// Ví dụ: VL-INC-2025-001
export function generateIncidentId({ provinceCode = "VL", year = new Date().getFullYear(), index = 1 }) {
  return `${provinceCode}-INC-${year}-${String(index).padStart(3, "0")}`;
}

// 🏆 Tạo mã hoạt động / cuộc thi
// Ví dụ: VL-ACT-2025-001
export function generateActivityId({ provinceCode = "VL", year = new Date().getFullYear(), index = 1 }) {
  return `${provinceCode}-ACT-${year}-${String(index).padStart(3, "0")}`;
}

// 🏅 Tạo mã giải thưởng
// Ví dụ: VL-AWD-2025-001
export function generateAwardId({ provinceCode = "VL", year = new Date().getFullYear(), index = 1 }) {
  return `${provinceCode}-AWD-${year}-${String(index).padStart(3, "0")}`;
}

// 📝 Tạo mã hạnh kiểm
// Ví dụ: VL-CON-2025-001
export function generateConductId({ provinceCode = "VL", year = new Date().getFullYear(), index = 1 }) {
  return `${provinceCode}-CON-${year}-${String(index).padStart(3, "0")}`;
}
