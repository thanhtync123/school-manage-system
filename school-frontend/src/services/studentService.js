/**
 * studentService.js
 *
 * A backend-agnostic business service for STUDENT operations.
 * Designed for:
 *  - IndexedDB (browser)
 *  - REST API adapter
 *  - PostgreSQL adapter
 *  - In-memory adapter (unit tests)
 *
 * Architecture:
 *  - No component-side logic
 *  - All validation centralized
 *  - Normalization for consistent output
 *  - Proper error classes
 */

// ---------------------------------------------------------------------------
// VALIDATORS
// ---------------------------------------------------------------------------

const validators = {
  required: (val) => val !== undefined && val !== null && val !== "",
  isString: (val) => typeof val === "string",
  isDateString: (val) => !isNaN(Date.parse(val)),
  isNumber: (val) => typeof val === "number" && !isNaN(val),
};

// ---------------------------------------------------------------------------
// STUDENT SCHEMA
// ---------------------------------------------------------------------------

export const STUDENT_FIELDS = [
  "id",
  "firstName",
  "lastName",
  "dob", // ISO string
  "gender",
  "nationalId",
  "schoolId",
  "classId",
  "enrollmentYear",
  "gradeLevel",
  "contacts", // { guardianName, phone, email }
  "meta",     // flexible metadata block
];

// ---------------------------------------------------------------------------
// ERRORS
// ---------------------------------------------------------------------------

export class StudentError extends Error {}
export class NotFoundError extends StudentError {}
export class ValidationError extends StudentError {}

// ---------------------------------------------------------------------------
// UTILITIES
// ---------------------------------------------------------------------------

/**
 * Normalize the raw object from DB — keep only defined fields.
 * Add derived fields (e.g., fullName).
 */
function normalizeStudent(raw) {
  if (!raw) return null;
  const s = {};

  for (const f of STUDENT_FIELDS) {
    if (raw[f] !== undefined) s[f] = raw[f];
  }

  if (s.firstName && s.lastName) {
    s.fullName = `${s.firstName} ${s.lastName}`;
  }

  return s;
}

/**
 * Validate create/update inputs
 */
function validateStudentPayload(payload, forUpdate = false) {
  const errors = [];

  if (!forUpdate) {
    if (!validators.required(payload.firstName)) errors.push("firstName is required");
    if (!validators.required(payload.lastName)) errors.push("lastName is required");
  }

  if (payload.dob && !validators.isDateString(payload.dob)) {
    errors.push("dob must be a valid ISO date string");
  }

  if (payload.enrollmentYear && !validators.isNumber(payload.enrollmentYear)) {
    errors.push("enrollmentYear must be a number");
  }

  if (errors.length) throw new ValidationError(errors.join("; "));
}

// ---------------------------------------------------------------------------
// MAIN SERVICE FACTORY
// ---------------------------------------------------------------------------

export default function createStudentService(dbAdapter) {
  if (!dbAdapter) throw new Error("dbAdapter is required");

  const COLLECTION = "students";

  // -------------------------------------------------------------------------
  // GET BY ID
  // -------------------------------------------------------------------------
  async function getById(id) {
    if (!id) throw new ValidationError("id is required");
    const doc = await dbAdapter.findOne(COLLECTION, { id });
    if (!doc) throw new NotFoundError(`Student ${id} not found`);
    return normalizeStudent(doc);
  }

  // -------------------------------------------------------------------------
  // LIST
  // -------------------------------------------------------------------------
  async function list(query = {}, opts = {}) {
    const docs = await dbAdapter.find(COLLECTION, query, opts);
    return docs.map(normalizeStudent);
  }

  // -------------------------------------------------------------------------
  // CREATE
  // -------------------------------------------------------------------------
  async function create(payload) {
    validateStudentPayload(payload, false);

    const doc = {
      ...payload,
      id: payload.id || `stu_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      meta: payload.meta || {},
    };

    const inserted = await dbAdapter.insert(COLLECTION, doc);
    return normalizeStudent(inserted);
  }

  // -------------------------------------------------------------------------
  // UPDATE
  // -------------------------------------------------------------------------
  async function update(id, changes) {
    if (!id) throw new ValidationError("id is required");

    validateStudentPayload(changes, true);

    const updated = await dbAdapter.update(COLLECTION, { id }, { $set: changes });
    if (!updated) throw new NotFoundError(`Student ${id} not found`);

    return normalizeStudent(updated);
  }

  // -------------------------------------------------------------------------
  // REMOVE
  // -------------------------------------------------------------------------
  async function remove(id) {
    if (!id) throw new ValidationError("id is required");
    const deleted = await dbAdapter.delete(COLLECTION, { id });
    return deleted > 0;
  }

  // -------------------------------------------------------------------------
  // SEARCH
  // -------------------------------------------------------------------------
  async function search({ q, schoolId, classId, page = 1, pageSize = 50 } = {}) {
    const query = {};

    if (schoolId) query.schoolId = schoolId;
    if (classId) query.classId = classId;

    // Text search
    if (q) {
      query.$or = [
        { firstName: { $regex: q, $options: "i" } },
        { lastName: { $regex: q, $options: "i" } },
        { nationalId: q },
      ];
    }

    const opts = { skip: (page - 1) * pageSize, limit: pageSize };

    const results = await dbAdapter.find(COLLECTION, query, opts);
    const total = dbAdapter.count ? await dbAdapter.count(COLLECTION, query) : results.length;

    return {
      results: results.map(normalizeStudent),
      page,
      pageSize,
      total,
    };
  }

  // -------------------------------------------------------------------------
  // EXPORT STUDENT
  // -------------------------------------------------------------------------
  function exportStudent(student) {
    if (!student) throw new ValidationError("student is required");

    const s = normalizeStudent(student);

    return {
      id: s.id,
      firstName: s.firstName,
      lastName: s.lastName,
      dob: s.dob,
      gender: s.gender,
      nationalId: s.nationalId,
      schoolId: s.schoolId,
      classId: s.classId,
      enrollmentYear: s.enrollmentYear,
      gradeLevel: s.gradeLevel,
      contacts: s.contacts || {},
      meta: s.meta || {},
    };
  }

  // -------------------------------------------------------------------------
  // IMPORT STUDENTS (with optional transaction)
  // -------------------------------------------------------------------------
  async function importStudents(dataArray, { overwrite = false } = {}) {
    if (!Array.isArray(dataArray)) dataArray = [dataArray];

    const inserted = [];

    const exec = async (adapter) => {
      for (const raw of dataArray) {
        const payload = exportStudent(raw);
        validateStudentPayload(payload, false);

        const exists = await adapter.findOne(COLLECTION, { id: payload.id });

        if (exists && overwrite) {
          const u = await adapter.update(COLLECTION, { id: payload.id }, { $set: payload });
          inserted.push(normalizeStudent(u));
        } else if (!exists) {
          const ins = await adapter.insert(COLLECTION, payload);
          inserted.push(normalizeStudent(ins));
        }
      }
      return inserted;
    };

    return dbAdapter.transaction
      ? dbAdapter.transaction(exec)
      : exec(dbAdapter);
  }

  // -------------------------------------------------------------------------
  // PUBLIC API
  // -------------------------------------------------------------------------
  return {
    getById,
    list,
    create,
    update,
    remove,
    search,
    exportStudent,
    importStudents,
    normalizeStudent,
  };
}
