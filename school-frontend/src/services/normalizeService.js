// src/services/normalizeService.js

/**
 * normalizeService
 * ----------------
 * Service để chuẩn hóa dữ liệu trước khi lưu hoặc sync.
 * Bao gồm: students, teachers, classes, scores.
 */

const normalizeService = {

  /**
   * Chuẩn hóa học sinh
   * @param {Object} student 
   * @returns {Object|null} student đã chuẩn hóa hoặc null nếu dữ liệu invalid
   */
  normalizeStudent(student) {
    if (!student || typeof student !== 'object') return null;

    const normalized = {
      id: student.id?.toString() || null,
      fullName: typeof student.fullName === 'string' ? student.fullName.trim() : '',
      grade: Number(student.grade) || 0,
      classId: student.classId?.toString() || null,
      birthday: student.birthday ? new Date(student.birthday).toISOString() : null,
      version: Number(student.version) || 1,
      updatedAt: student.updatedAt ? new Date(student.updatedAt).toISOString() : new Date().toISOString(),
    };

    // Validation cơ bản
    if (!normalized.id || !normalized.fullName || !normalized.classId) return null;

    return normalized;
  },

  /**
   * Chuẩn hóa giáo viên
   * @param {Object} teacher 
   * @returns {Object|null}
   */
  normalizeTeacher(teacher) {
    if (!teacher || typeof teacher !== 'object') return null;

    const normalized = {
      id: teacher.id?.toString() || null,
      fullName: typeof teacher.fullName === 'string' ? teacher.fullName.trim() : '',
      subject: teacher.subject?.trim() || '',
      version: Number(teacher.version) || 1,
      updatedAt: teacher.updatedAt ? new Date(teacher.updatedAt).toISOString() : new Date().toISOString(),
    };

    if (!normalized.id || !normalized.fullName) return null;
    return normalized;
  },

  /**
   * Chuẩn hóa lớp học
   * @param {Object} classObj 
   * @returns {Object|null}
   */
  normalizeClass(classObj) {
    if (!classObj || typeof classObj !== 'object') return null;

    const normalized = {
      id: classObj.id?.toString() || null,
      name: typeof classObj.name === 'string' ? classObj.name.trim() : '',
      grade: Number(classObj.grade) || 0,
      teacherId: classObj.teacherId?.toString() || null,
      version: Number(classObj.version) || 1,
      updatedAt: classObj.updatedAt ? new Date(classObj.updatedAt).toISOString() : new Date().toISOString(),
    };

    if (!normalized.id || !normalized.name) return null;
    return normalized;
  },

  /**
   * Chuẩn hóa điểm số
   * @param {Object} score
   * @returns {Object|null}
   */
  normalizeScore(score) {
    if (!score || typeof score !== 'object') return null;

    const normalized = {
      id: score.id?.toString() || null,
      studentId: score.studentId?.toString() || null,
      subject: score.subject?.trim() || '',
      value: Number(score.value) ?? 0,
      maxValue: Number(score.maxValue) || 10,
      version: Number(score.version) || 1,
      updatedAt: score.updatedAt ? new Date(score.updatedAt).toISOString() : new Date().toISOString(),
    };

    if (!normalized.id || !normalized.studentId || !normalized.subject) return null;
    if (normalized.value < 0) normalized.value = 0;
    if (normalized.value > normalized.maxValue) normalized.value = normalized.maxValue;

    return normalized;
  },

  /**
   * Chuẩn hóa toàn bộ collection
   * @param {Array} collection 
   * @param {Function} normalizeFn 
   * @returns {Array} chỉ giữ các item hợp lệ
   */
  normalizeCollection(collection, normalizeFn) {
    if (!Array.isArray(collection)) return [];
    return collection
      .map(item => normalizeFn(item))
      .filter(item => item !== null);
  }
};

export default normalizeService;
