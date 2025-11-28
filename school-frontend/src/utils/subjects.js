// src/utils/subject.js

/**
 * Danh sách môn học theo cấp học
 * Dùng cho dropdown chọn môn học trong ScoreForm, SubjectForm...
 */
export const SUBJECTS = {
  "Tiểu học": [
    "Toán",
    "Tiếng Việt",
    "Tự nhiên & Xã hội",
    "Đạo đức",
    "Tin học",
    "Âm nhạc",
    "Mỹ thuật",
    "Thể dục"
  ],
  "THCS": [
    "Toán",
    "Ngữ văn",
    "Vật lý",
    "Hóa học",
    "Sinh học",
    "Lịch sử",
    "Địa lý",
    "Công nghệ",
    "Tin học",
    "GDCD",
    "Thể dục",
    "Âm nhạc",
    "Mỹ thuật"
  ],
  "THPT": [
    "Toán",
    "Ngữ văn",
    "Tiếng Anh",
    "Vật lý",
    "Hóa học",
    "Sinh học",
    "Lịch sử",
    "Địa lý",
    "GDCD",
    "Tin học",
    "Công nghệ",
    "Thể dục",
    "Quốc phòng"
  ]
};

/**
 * Lấy danh sách môn học theo cấp học
 * @param {string} level - "Tiểu học" | "THCS" | "THPT"
 * @returns {string[]} mảng tên môn
 */
export function getSubjectsByLevel(level) {
  return SUBJECTS[level] || [];
}

/**
 * Kiểm tra môn có hợp lệ cho cấp học
 * @param {string} level - cấp học
 * @param {string} subject - tên môn
 * @returns {boolean}
 */
export function isValidSubject(level, subject) {
  return getSubjectsByLevel(level).includes(subject);
}
