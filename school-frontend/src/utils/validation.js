// ===============================
// 📘 validation.js — Kiểm tra dữ liệu + consistency nâng cao
// ===============================

// --- Helper kiểm tra rỗng / định dạng ---
export function isEmpty(value) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "")
  );
}

export function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidDate(date) {
  if (!date || typeof date !== "string") return false;
  const d = new Date(date);
  return !isNaN(d.getTime());
}

// ===============================
// 1️⃣ Kiểm tra từng đối tượng riêng lẻ
// ===============================

// --- Học sinh ---
export function validateStudent(data) {
  const errors = [];

  if (isEmpty(data.fullName) && isEmpty(data.name))
    errors.push("Tên học sinh không được để trống.");
  if (isEmpty(data.gender)) errors.push("Chưa chọn giới tính.");
  if (isEmpty(data.birthDate) && isEmpty(data.dob))
    errors.push("Chưa nhập ngày sinh.");
  const dob = data.birthDate || data.dob;
  if (dob && new Date(dob) > new Date())
    errors.push("Ngày sinh không hợp lệ (trong tương lai).");

  if (isEmpty(data.classId) && isEmpty(data.className))
    errors.push("Chưa nhập hoặc chọn lớp.");

  // Mở rộng: kiểm tra email phụ huynh
  if (data.parentInfo?.email && !isValidEmail(data.parentInfo.email))
    errors.push("Email phụ huynh không hợp lệ.");

  return errors;
}

// --- Giáo viên ---
export function validateTeacher(data) {
  const errors = [];

  if (isEmpty(data.fullName) && isEmpty(data.name))
    errors.push("Tên giáo viên không được để trống.");
  if (isEmpty(data.subjectId) && isEmpty(data.subject))
    errors.push("Chưa nhập môn giảng dạy.");
  if (isEmpty(data.gender)) errors.push("Chưa chọn giới tính.");
  if (isEmpty(data.phone)) errors.push("Chưa nhập số điện thoại.");
  if (data.phone && !/^[0-9]{9,11}$/.test(data.phone))
    errors.push("Số điện thoại không hợp lệ (chỉ gồm 9–11 chữ số).");
  if (data.email && !isValidEmail(data.email))
    errors.push("Email giáo viên không hợp lệ.");

  return errors;
}

// --- Sự cố ---
export function validateIncident(data) {
  const errors = [];
  if (isEmpty(data.title)) errors.push("Chưa nhập tiêu đề sự cố.");
  if (isEmpty(data.date)) errors.push("Chưa chọn ngày xảy ra.");
  if (isEmpty(data.description)) errors.push("Chưa nhập mô tả.");
  if (isEmpty(data.studentId)) errors.push("Chưa chọn học sinh liên quan.");
  if (data.date && new Date(data.date) > new Date())
    errors.push("Ngày sự cố không hợp lệ (tương lai).");
  return errors;
}

// --- Bảng điểm ---
export function validateScore(data) {
  const errors = [];
  if (isEmpty(data.studentId)) errors.push("Chưa chọn học sinh.");
  if (isEmpty(data.subjectId) && isEmpty(data.subject))
    errors.push("Chưa chọn hoặc nhập môn học.");

  ["oral", "midterm", "final", "avgScore"].forEach((key) => {
    const val = data[key];
    if (val !== undefined && val !== null) {
      if (isNaN(val) || val < 0 || val > 10)
        errors.push(`${key} phải là số từ 0 đến 10.`);
    }
  });
  return errors;
}

// --- Hoạt động / Cuộc thi ---
export function validateActivity(data) {
  const errors = [];
  if (isEmpty(data.studentId)) errors.push("Chưa chọn học sinh.");
  if (isEmpty(data.title))
    errors.push("Chưa nhập tên hoạt động / cuộc thi.");
  if (isEmpty(data.category)) errors.push("Chưa chọn loại hoạt động.");
  if (isEmpty(data.level)) errors.push("Chưa chọn cấp độ hoạt động.");
  if (data.date && !isValidDate(data.date))
    errors.push("Ngày hoạt động không hợp lệ.");
  return errors;
}

// --- Giải thưởng ---
export function validateAward(data) {
  const errors = [];
  if (isEmpty(data.studentId)) errors.push("Chưa chọn học sinh.");
  if (isEmpty(data.activityId)) errors.push("Chưa chọn hoạt động liên quan.");
  if (isEmpty(data.awardName)) errors.push("Chưa nhập tên giải thưởng.");
  return errors;
}

// --- Hạnh kiểm ---
export function validateConduct(data) {
  const errors = [];
  if (isEmpty(data.studentId)) errors.push("Chưa chọn học sinh.");
  if (isEmpty(data.semester)) errors.push("Chưa chọn học kỳ.");
  if (isEmpty(data.rank)) errors.push("Chưa chọn xếp loại hạnh kiểm.");
  return errors;
}

// --- Lớp học ---
export function validateClass(data) {
  const errors = [];
  if (isEmpty(data.name)) errors.push("Tên lớp không được để trống.");
  if (isEmpty(data.grade)) errors.push("Chưa nhập khối lớp.");
  if (data.year && !/^\d{4}-\d{4}$/.test(data.year))
    errors.push("Năm học phải có dạng YYYY-YYYY (vd: 2024-2025).");
  return errors;
}

// --- Trường học ---
export function validateSchool(data) {
  const errors = [];
  if (isEmpty(data.name)) errors.push("Tên trường không được để trống.");
  if (isEmpty(data.level)) errors.push("Chưa chọn cấp học.");
  if (isEmpty(data.location)) errors.push("Chưa nhập địa phương.");
  if (data.contact?.email && !isValidEmail(data.contact.email))
    errors.push("Email liên hệ trường không hợp lệ.");
  return errors;
}

// --- Môn học ---
export function validateSubject(data) {
  const errors = [];
  if (isEmpty(data.name)) errors.push("Tên môn học không được để trống.");
  if (isEmpty(data.code)) errors.push("Mã môn học không được để trống.");
  return errors;
}

// ===============================
// 2️⃣ Kiểm tra tính nhất quán giữa các bảng (cross-check)
// ===============================

export function checkDataConsistency(db) {
  const errors = [];

  if (!db) return ["Database chưa được khởi tạo."];

  const { students = [], classes = [], subjects = [], scores = [], teachers = [], schools = [] } = db;

  // 🔹 Học sinh phải có class tồn tại
  students.forEach((s) => {
    if (s.classId && !classes.some((c) => c.id === s.classId))
      errors.push(`Học sinh "${s.fullName}" có classId không tồn tại (${s.classId}).`);
  });

  // 🔹 Điểm phải có học sinh & môn học tồn tại
  scores.forEach((sc) => {
    if (!students.some((s) => s.id === sc.studentId))
      errors.push(`Bảng điểm ${sc.id || ""} có studentId không tồn tại (${sc.studentId}).`);
    if (!subjects.some((sub) => sub.id === sc.subjectId))
      errors.push(`Bảng điểm ${sc.id || ""} có subjectId không tồn tại (${sc.subjectId}).`);
  });

  // 🔹 Giáo viên chủ nhiệm phải tồn tại
  classes.forEach((cl) => {
    if (cl.teacherId && !teachers.some((t) => t.id === cl.teacherId))
      errors.push(`Lớp "${cl.name}" có teacherId không tồn tại (${cl.teacherId}).`);
  });

  // 🔹 Trường của giáo viên hoặc lớp phải tồn tại
  teachers.forEach((t) => {
    if (t.schoolId && !schools.some((s) => s.id === t.schoolId))
      errors.push(`Giáo viên "${t.fullName}" có schoolId không tồn tại (${t.schoolId}).`);
  });

  return errors;
}

// ===============================
// 3️⃣ Hàm tổng hợp kiểm tra toàn bộ DB
// ===============================

export function validateAllData(db) {
  if (!db) return { fieldErrors: {}, consistencyErrors: ["Chưa có dữ liệu"], totalErrors: 1 };

  const results = {
    students: db.students.flatMap((s) => validateStudent(s)),
    teachers: db.teachers.flatMap((t) => validateTeacher(t)),
    schools: db.schools.flatMap((s) => validateSchool(s)),
    classes: db.classes.flatMap((c) => validateClass(c)),
    subjects: db.subjects.flatMap((s) => validateSubject(s)),
    scores: db.scores.flatMap((sc) => validateScore(sc)),
    conducts: db.conducts.flatMap((c) => validateConduct(c)),
    activities: db.activities.flatMap((a) => validateActivity(a)),
    awards: db.awards.flatMap((a) => validateAward(a))
  };

  const consistencyErrors = checkDataConsistency(db);
  const totalErrors = Object.values(results).flat().length + consistencyErrors.length;

  return { fieldErrors: results, consistencyErrors, totalErrors };
}
