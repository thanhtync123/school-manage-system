import db from "../db";

/** --- Lấy học sinh theo lớp --- */
export async function getStudentsByClass(classId) {
  return db.students?.where("className").equals(classId).toArray() || [];
}

/** --- Lấy lớp của học sinh --- */
export async function getClassByStudent(studentId) {
  const student = await db.students?.get(studentId);
  if (!student) return null;
  return db.classes?.get(student.className) || null;
}

/** --- Lấy hoạt động mà học sinh tham gia --- */
export async function getActivitiesByStudent(studentId) {
  return db.activities?.filter(a => a.participantIds?.includes(studentId)).toArray() || [];
}

/** --- Lấy giải thưởng mà học sinh nhận --- */
export async function getAwardsByStudent(studentId) {
  return db.awards?.filter(a => a.studentIds?.includes(studentId)).toArray() || [];
}

/** --- Lấy bảng điểm của học sinh --- */
export async function getScoresByStudent(studentId) {
  return db.scores?.where("studentId").equals(studentId).toArray() || [];
}

/** --- Lấy hạnh kiểm của học sinh --- */
export async function getConductByStudent(studentId) {
  return db.conducts?.where("studentId").equals(studentId).toArray() || [];
}

/** --- Lấy GV chủ nhiệm lớp --- */
export async function getTeacherByClass(classId) {
  const cl = await db.classes?.get(classId);
  if (!cl) return null;
  return db.teachers?.get(cl.teacherId) || null;
}

/** --- Lấy danh sách học sinh của một hoạt động --- */
export async function getStudentsByActivity(activityId) {
  const activity = await db.activities?.get(activityId);
  if (!activity) return [];
  return db.students?.filter(s => activity.participantIds?.includes(s.id)).toArray() || [];
}

/** --- Validate quan hệ dữ liệu --- */
export async function validateRelations() {
  const errors = [];

  const students = await db.students?.toArray() || [];
  const classes = await db.classes?.toArray() || [];
  const activities = await db.activities?.toArray() || [];

  students.forEach(s => {
    if (s.className && !classes.some(c => c.id === s.className)) {
      errors.push(`Student ${s.id} có className (${s.className}) không tồn tại`);
    }
  });

  activities.forEach(a => {
    (a.participantIds || []).forEach(pid => {
      if (!students.some(s => s.id === pid)) {
        errors.push(`Activity ${a.id} tham chiếu participantId ${pid} không tồn tại`);
      }
    });
  });

  return errors;
}

/** --- Tổng hợp dữ liệu liên quan của 1 học sinh --- */
export async function getStudentFullProfile(studentId) {
  const student = await db.students?.get(studentId);
  if (!student) return null;

  const [cls, scores, conducts, activities, awards, portfolio] = await Promise.all([
    db.classes?.get(student.className) || null,
    db.scores?.where("studentId").equals(studentId).toArray() || [],
    db.conducts?.where("studentId").equals(studentId).toArray() || [],
    db.activities?.filter(a => a.participantIds?.includes(studentId)).toArray() || [],
    db.awards?.filter(a => a.studentIds?.includes(studentId)).toArray() || [],
    db.portfolios?.where("studentId").equals(studentId).toArray() || []
  ]);

  return { ...student, class: cls, scores, conducts, activities, awards, portfolio };
}
