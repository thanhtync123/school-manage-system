// portfolioService.js
// Service quản lý hồ sơ học tập (Portfolio) của học sinh
// Thiết kế theo chuẩn ES Module để tương thích Vite + Node ESM

import db from "../config/db.js";

class PortfolioService {
  // Tạo hồ sơ mới cho học sinh
  static async createPortfolio(studentId) {
    const query = `
      INSERT INTO portfolios (student_id)
      VALUES ($1)
      RETURNING *
    `;
    const result = await db.query(query, [studentId]);
    return result.rows[0];
  }

  // Lấy đầy đủ hồ sơ
  static async getPortfolioByStudentId(studentId) {
    const query = `SELECT * FROM portfolios WHERE student_id = $1`;
    const result = await db.query(query, [studentId]);
    return result.rows[0];
  }

  // Cập nhật thông tin tổng quan
  static async updateMainInfo(portfolioId, data) {
    const query = `
      UPDATE portfolios
      SET profile = $1,
          learning_goals = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `;
    const params = [
      data.profile || null,
      data.learning_goals || null,
      portfolioId
    ];

    const result = await db.query(query, params);
    return result.rows[0];
  }

  // --- MỤC 1: Kết quả học tập ---
  static async addAcademicRecord(portfolioId, record) {
    const query = `
      INSERT INTO academic_records (portfolio_id, year, semester, subject, score, teacher_note)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const params = [
      portfolioId,
      record.year,
      record.semester,
      record.subject,
      record.score,
      record.teacher_note || null
    ];

    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async getAcademicRecords(portfolioId) {
    const query = `
      SELECT *
      FROM academic_records
      WHERE portfolio_id = $1
      ORDER BY year DESC, semester DESC
    `;
    const result = await db.query(query, [portfolioId]);
    return result.rows;
  }

  // --- MỤC 2: Kỹ năng ---
  static async addSkill(portfolioId, skill) {
    const query = `
      INSERT INTO skills (portfolio_id, name, level, certificate)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const params = [
      portfolioId,
      skill.name,
      skill.level,
      skill.certificate || null
    ];

    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async getSkills(portfolioId) {
    const query = `SELECT * FROM skills WHERE portfolio_id = $1`;
    const result = await db.query(query, [portfolioId]);
    return result.rows;
  }

  // --- MỤC 3: Chứng chỉ ---
  static async addCertificate(portfolioId, cert) {
    const query = `
      INSERT INTO certificates (portfolio_id, title, issuer, issue_date, expire_date, file_url)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const params = [
      portfolioId,
      cert.title,
      cert.issuer,
      cert.issue_date,
      cert.expire_date || null,
      cert.file_url || null
    ];

    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async getCertificates(portfolioId) {
    const query = `
      SELECT *
      FROM certificates
      WHERE portfolio_id = $1
      ORDER BY issue_date DESC
    `;
    const result = await db.query(query, [portfolioId]);
    return result.rows;
  }

  // --- MỤC 4: Sản phẩm học tập ---
  static async addLearningProduct(portfolioId, product) {
    const query = `
      INSERT INTO learning_products (portfolio_id, title, description, product_type, file_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const params = [
      portfolioId,
      product.title,
      product.description || null,
      product.product_type,
      product.file_url || null
    ];

    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async getLearningProducts(portfolioId) {
    const query = `
      SELECT *
      FROM learning_products
      WHERE portfolio_id = $1
      ORDER BY created_at DESC
    `;
    const result = await db.query(query, [portfolioId]);
    return result.rows;
  }

  // Xóa portfolio
  static async deletePortfolio(portfolioId) {
    const query = `DELETE FROM portfolios WHERE id = $1`;
    await db.query(query, [portfolioId]);
    return { message: "Portfolio deleted" };
  }
}

export default PortfolioService;
