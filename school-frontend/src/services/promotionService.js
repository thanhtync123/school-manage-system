// promotionService.js
// Tự động chuyển cấp học sinh, cập nhật lớp, năm học, lưu lịch sử
// Hỗ trợ dryRun và commit chính thức
// Dùng PostgreSQL thay vì localforage

import db from "../database/db.js";

class PromotionService {
  /**
   * Lấy danh sách học sinh theo lớp
   */
  static async getStudentsByClass(classId) {
    const query = `
      SELECT id, full_name, grade, class_id, section
      FROM students
      WHERE class_id = $1
      ORDER BY full_name ASC
    `;
    const result = await db.query(query, [classId]);
    return result.rows;
  }

  /**
   * Xác định lớp tiếp theo theo hệ thống VN
   */
  static nextGrade(grade) {
    if (grade >= 12) return null; // đã tốt nghiệp
    return grade + 1;
  }

  /**
   * Tạo classId mới theo format chuẩn
   * class-<grade>-<section>
   */
  static generateNextClassId(grade, section = "A") {
    return `class-${grade}-${section}`;
  }

  /**
   * Chuyển cấp học sinh của 1 lớp
   * @param {string} classId 
   * @param {{ dryRun: boolean }} options 
   */
  static async promoteClass(classId, options = { dryRun: true }) {
    const students = await this.getStudentsByClass(classId);
    const results = [];

    for (const s of students) {
      const nextGrade = this.nextGrade(s.grade);

      if (!nextGrade) {
        results.push({
          studentId: s.id,
          status: "graduated",
        });
        continue;
      }

      const nextClassId = this.generateNextClassId(nextGrade, s.section || "A");

      results.push({
        studentId: s.id,
        oldClass: s.class_id,
        newClass: nextClassId,
        status: "promoted",
      });

      // Nếu commit thì cập nhật DB
      if (!options.dryRun) {
        await db.query(
          `
          UPDATE students
          SET class_id = $1, grade = $2, updated_at = NOW()
          WHERE id = $3
        `,
          [nextClassId, nextGrade, s.id]
        );
      }
    }

    // Nếu dryRun thì không lưu lịch sử
    if (options.dryRun) {
      return results;
    }

    // Lưu lịch sử chuyển cấp vào DB
    await db.query(
      `
      INSERT INTO promotion_history (class_id, results, timestamp)
      VALUES ($1, $2, NOW())
    `,
      [classId, JSON.stringify(results)]
    );

    return results;
  }

  /**
   * Lấy lịch sử chuyển cấp
   */
  static async getPromotionHistory() {
    const query = `
      SELECT * 
      FROM promotion_history 
      ORDER BY timestamp DESC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  /**
   * Chuyển cấp toàn trường
   */
  static async promoteSchool(classList = [], options = { dryRun: true }) {
    const schoolResults = [];

    for (const classId of classList) {
      const res = await this.promoteClass(classId, options);
      schoolResults.push({
        classId,
        results: res,
      });
    }

    return schoolResults;
  }
}

export default PromotionService;
