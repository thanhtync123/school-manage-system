// src/utils/schema.js
/**
 * Schema chuẩn cho hệ thống quản lý giáo dục
 *
 * - Mỗi entry là một "schema descriptor" dùng để:
 *    • mô tả kiểu dữ liệu (string, number, boolean, date, object, array, id)
 *    • khai báo trường bắt buộc (required)
 *    • ghi chú (description) giúp UI/validation hiểu được ý nghĩa
 *    • khai báo quan hệ (ref) tới entity khác để kiểm tra consistency
 *
 * - Ngoài `schemas`, file còn xuất ra:
 *    • entityDefaults(type, overrides) -> trả về object mặc định theo schema
 *    • allEntityTypes -> danh sách các loại entity hợp lệ
 *
 * Lưu ý:
 * - Đây không phải JSON Schema chuẩn; mình thiết kế sao cho dễ dùng trong validation.js của bạn.
 * - Date lưu dưới dạng ISO string (yyyy-mm-dd hoặc ISO datetime).
 */

const idType = { type: "id", description: "Unique identifier (string)" };

export const schemas = {
  // -------- HỌC SINH ----------
  student: {
    meta: {
      name: "student",
      description: "Thông tin học sinh",
      required: [
        "id",
        "fullName",
        "classId",
        "gender",
        "dob",
        "enrollmentDate"
      ]
    },
    props: {
      id: idType, // string
      fullName: { type: "string", description: "Họ và tên đầy đủ" },
      name: { type: "string", description: "Tên ngắn (tùy chọn)" },
      classId: { type: "id", ref: "class", description: "ID của lớp đang học" },
      gender: { type: "string", enum: ["Male", "Female", "Other"], description: "Giới tính" },
      dob: { type: "date", description: "Ngày sinh (ISO yyyy-mm-dd)" },
      address: { type: "string", description: "Địa chỉ liên hệ" },
      enrollmentDate: { type: "date", description: "Ngày nhập học" },
      group: { type: "string", description: "Nhóm lớp / tổ (tùy chọn)" },
      parentInfo: {
        type: "object",
        description: "Thông tin phụ huynh / người giám hộ",
        props: {
          fatherName: { type: "string" },
          motherName: { type: "string" },
          guardianName: { type: "string" },
          contactPhone: { type: "string" },
          contactEmail: { type: "string", format: "email" },
          address: { type: "string" }
        }
      },
      extra: { type: "object", description: "Thuộc tính mở rộng tùy dự án" },
      createdAt: { type: "date", description: "Ngày tạo bản ghi" },
      updatedAt: { type: "date", description: "Ngày cập nhật gần nhất" }
    }
  },

  // -------- GIÁO VIÊN ----------
  teacher: {
    meta: {
      name: "teacher",
      description: "Thông tin giáo viên",
      required: ["id", "fullName"]
    },
    props: {
      id: idType,
      fullName: { type: "string" },
      shortName: { type: "string" },
      subjectIds: { type: "array", itemsType: "id", ref: "subject", description: "Các môn đang dạy (IDs)" },
      degree: { type: "string", description: "Trình độ chuyên môn" },
      experience: { type: "number", description: "Số năm kinh nghiệm" },
      email: { type: "string", format: "email" },
      phone: { type: "string" },
      address: { type: "string" },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- TRƯỜNG ----------
  school: {
    meta: {
      name: "school",
      description: "Thông tin đơn vị trường",
      required: ["id", "name", "level"]
    },
    props: {
      id: idType,
      name: { type: "string" },
      code: { type: "string", description: "Mã trường (nếu có)" },
      level: { type: "string", enum: ["Tiểu học", "THCS", "THPT", "Khác"], description: "Cấp học" },
      province: { type: "string", description: "Tỉnh/Thành phố" },
      district: { type: "string" },
      studentCount: { type: "number", description: "Số học sinh (ước tính)" },
      contact: {
        type: "object",
        props: {
          phone: { type: "string" },
          email: { type: "string", format: "email" },
          address: { type: "string" }
        }
      },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- LỚP HỌC ----------
  class: {
    meta: {
      name: "class",
      description: "Thông tin lớp học (tên lớp, khối, năm học)",
      required: ["id", "name", "grade", "year"]
    },
    props: {
      id: idType,
      name: { type: "string", description: "Ví dụ: 5A, 10B" },
      grade: { type: "number", description: "Khối (ví dụ 1..12)" },
      teacherId: { type: "id", ref: "teacher", description: "Giáo viên chủ nhiệm (ID)" },
      schoolId: { type: "id", ref: "school", description: "Trường (ID)" },
      year: { type: "string", description: "Năm học, ví dụ 2024-2025" },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- MÔN HỌC ----------
  subject: {
    meta: {
      name: "subject",
      description: "Thông tin môn học",
      required: ["id", "name"]
    },
    props: {
      id: idType,
      name: { type: "string" },
      code: { type: "string" },
      credits: { type: "number", description: "Số tín chỉ / trọng số (tùy hệ thống)" },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- BẢNG ĐIỂM ----------
  score: {
    meta: {
      name: "score",
      description: "Bảng điểm (một entry cho 1 học sinh - 1 môn - 1 học kỳ)",
      required: ["id", "studentId", "subjectId", "semester", "year"]
    },
    props: {
      id: idType,
      studentId: { type: "id", ref: "student" },
      subjectId: { type: "id", ref: "subject" },
      avgScore: { type: "number", description: "Điểm trung bình (0-10 hoặc 0-100 tuỳ hệ thống)" },
      componentScores: {
        type: "array",
        itemsType: "object",
        description: "Các điểm thành phần (ví dụ: test, exam, assignment)",
        itemProps: {
          name: { type: "string" },
          value: { type: "number" },
          weight: { type: "number" }
        }
      },
      semester: { type: "string" },
      year: { type: "string" },
      note: { type: "string" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- HẠNH KIỂM ----------
  conduct: {
    meta: {
      name: "conduct",
      description: "Hạnh kiểm 1 kỳ của 1 học sinh",
      required: ["id", "studentId", "semester", "rank"]
    },
    props: {
      id: idType,
      studentId: { type: "id", ref: "student" },
      semester: { type: "string" },
      year: { type: "string" },
      rank: { type: "string", enum: ["Tốt", "Khá", "Trung bình", "Yếu", "Chưa đánh giá"] },
      comment: { type: "string" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- HOẠT ĐỘNG ----------
  activity: {
    meta: {
      name: "activity",
      description: "Hoạt động / cuộc thi / phong trào",
      required: ["id", "name", "category", "date"]
    },
    props: {
      id: idType,
      name: { type: "string" },
      category: { type: "string", enum: ["Cuộc thi", "Hoạt động phong trào", "Sinh hoạt lớp", "Khác"] },
      studentId: { type: "id", ref: "student", description: "Nếu là hoạt động của cá nhân" },
      classId: { type: "id", ref: "class", description: "Nếu là hoạt động của lớp" },
      date: { type: "date" },
      location: { type: "string" },
      description: { type: "string" },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- GIẢI THƯỞNG ----------
  award: {
    meta: {
      name: "award",
      description: "Giải thưởng / khen thưởng",
      required: ["id", "studentId", "name", "date"]
    },
    props: {
      id: idType,
      studentId: { type: "id", ref: "student" },
      name: { type: "string" },
      level: { type: "string", enum: ["Trường", "Quận/Huyện", "Tỉnh/Thành phố", "Quốc gia", "Quốc tế", "Khác"] },
      date: { type: "date" },
      reason: { type: "string" },
      issuedBy: { type: "string" },
      extra: { type: "object" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- NGƯỜI DÙNG / AUTH ----------
  user: {
    meta: {
      name: "user",
      description: "Người dùng hệ thống (dùng cho auth, phân quyền)",
      required: ["id", "username", "role"]
    },
    props: {
      id: idType,
      username: { type: "string" },
      passwordHash: { type: "string", description: "Lưu hash, không lưu plain password" },
      displayName: { type: "string" },
      role: { type: "string", enum: ["admin", "manager", "teacher", "viewer"] },
      teacherId: { type: "id", ref: "teacher", description: "Nếu user liên kết với teacher" },
      email: { type: "string", format: "email" },
      createdAt: { type: "date" },
      updatedAt: { type: "date" }
    }
  },

  // -------- THÔNG BÁO / NOTIFICATION ----------
  notification: {
    meta: { name: "notification", description: "Thông báo hệ thống", required: ["id", "message"] },
    props: {
      id: idType,
      message: { type: "string" },
      type: { type: "string", enum: ["info", "warning", "error", "success"] },
      read: { type: "boolean" },
      targetUserId: { type: "id", ref: "user" },
      createdAt: { type: "date" }
    }
  }
}; // end schemas

// Danh sách loại entity hợp lệ
export const allEntityTypes = Object.keys(schemas);

/**
 * Trả về một object mặc định theo schema (gồm id, createdAt)
 * @param {string} type - loại entity (vd: "student")
 * @param {object} overrides - giá trị đè lên default
 */
export function entityDefaults(type, overrides = {}) {
  const schema = schemas[type];
  if (!schema) throw new Error(`Unknown entity type: ${type}`);

  const now = new Date().toISOString();
  const defaults = { id: `id_${type}_${Math.random().toString(36).slice(2, 9)}`, createdAt: now, updatedAt: now };

  // Gán 1 số giá trị "hữu dụng" dựa trên type
  switch (type) {
    case "student":
      return {
        ...defaults,
        fullName: "Tên học sinh",
        classId: "",
        gender: "Male",
        dob: "",
        address: "",
        enrollmentDate: now.split("T")[0],
        parentInfo: {},
        ...overrides
      };
    case "teacher":
      return {
        ...defaults,
        fullName: "Tên giáo viên",
        subjectIds: [],
        degree: "",
        experience: 0,
        email: "",
        ...overrides
      };
    case "class":
      return {
        ...defaults,
        name: "Lớp A",
        grade: 1,
        teacherId: "",
        schoolId: "",
        year: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
        ...overrides
      };
    case "school":
      return {
        ...defaults,
        name: "Tên trường",
        level: "Tiểu học",
        province: "",
        studentCount: 0,
        contact: {},
        ...overrides
      };
    case "subject":
      return {
        ...defaults,
        name: "Tên môn",
        credits: 0,
        ...overrides
      };
    case "score":
      return {
        ...defaults,
        studentId: "",
        subjectId: "",
        avgScore: 0,
        semester: "Học kỳ 1",
        year: `${new Date().getFullYear()}`,
        componentScores: [],
        ...overrides
      };
    case "conduct":
      return {
        ...defaults,
        studentId: "",
        semester: "Học kỳ 1",
        year: `${new Date().getFullYear()}`,
        rank: "Chưa đánh giá",
        ...overrides
      };
    case "activity":
      return {
        ...defaults,
        name: "Hoạt động",
        category: "Khác",
        date: now.split("T")[0],
        ...overrides
      };
    case "award":
      return {
        ...defaults,
        studentId: "",
        name: "Giải thưởng",
        level: "Trường",
        date: now.split("T")[0],
        ...overrides
      };
    case "user":
      return {
        ...defaults,
        username: `user_${Math.random().toString(36).slice(2, 6)}`,
        role: "viewer",
        displayName: "Người dùng",
        ...overrides
      };
    case "notification":
      return {
        ...defaults,
        message: "Thông báo mới",
        type: "info",
        read: false,
        ...overrides
      };
    default:
      return { ...defaults, ...overrides };
  }
}

/**
 * Trả về mô tả ngắn gọn về schema (dùng cho UI/Docs)
 */
export function describeSchema(type) {
  const s = schemas[type];
  if (!s) return null;
  return {
    name: s.meta?.name || type,
    description: s.meta?.description || "",
    required: s.meta?.required || [],
    props: s.props || {}
  };
}

// Export default (tiện import)
export default {
  schemas,
  allEntityTypes,
  entityDefaults,
  describeSchema
};
