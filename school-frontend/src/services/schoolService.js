/*
schoolService.js

Service tiêu chuẩn hoá dữ liệu Trường học (School) theo đúng cấu trúc
CSDL ngành của Bộ GD&ĐT (EMIS).

Hỗ trợ:
- PostgreSQL Adapter
- REST API
- IndexedDB (nếu frontend dùng dbAdapter khác)
*/

export const SCHOOL_FIELDS = [
  'schoolCode',          // Mã định danh 6 ký tự do Bộ cấp
  'schoolName',
  'schoolLevel',         // TIEU_HOC / THCS / THPT / LIEN_CAP
  'establishedYear',
  'type',                // CONG_LAP / NGOAI_CONG_LAP
  'address',
  'ward',
  'district',
  'province',
  'districtEduDept',
  'provincialEduDept',
  'principal',           // { name, phone, email }
  'contact',             // { phone, email, website }
  'stats',               // { totalStudents, totalTeachers, totalClasses }
  'meta',
];

// ---------------------- ERROR CLASSES ----------------------
export class SchoolError extends Error {}
export class ValidationError extends SchoolError {}
export class NotFoundError extends SchoolError {}

// ---------------------- VALIDATORS -------------------------
const validators = {
  required: (v) => v !== undefined && v !== null && v !== '',
  isYear: (v) => Number.isInteger(v) && v >= 1900 && v <= new Date().getFullYear(),
  isCode: (v) => typeof v === 'string' && /^[A-Z0-9]{6}$/.test(v),
  isNonEmptyString: (v) => typeof v === 'string' && v.trim().length > 0,
};

// ---------------------- NORMALIZER -------------------------
function normalizeSchool(raw) {
  if (!raw) return null;
  const s = {};

  for (const f of SCHOOL_FIELDS) {
    if (raw[f] !== undefined) s[f] = raw[f];
  }

  // fullAddress tự động
  s.fullAddress = `${s.address || ''}, ${s.ward || ''}, ${s.district || ''}, ${s.province || ''}`;

  return s;
}

// ---------------------- VALIDATION -------------------------
function validateSchoolPayload(payload, forUpdate = false) {
  const err = [];

  if (!forUpdate) {
    if (!validators.isCode(payload.schoolCode)) err.push('schoolCode phải có 6 ký tự A-Z hoặc 0-9');
    if (!validators.required(payload.schoolName)) err.push('schoolName là bắt buộc');
  }

  if (payload.establishedYear && !validators.isYear(payload.establishedYear)) {
    err.push('establishedYear không hợp lệ');
  }

  if (payload.schoolLevel && !['TIEU_HOC','THCS','THPT','LIEN_CAP'].includes(payload.schoolLevel)) {
    err.push('schoolLevel không hợp lệ');
  }

  if (payload.type && !['CONG_LAP','NGOAI_CONG_LAP'].includes(payload.type)) {
    err.push('type không hợp lệ');
  }

  if (err.length) throw new ValidationError(err.join('; '));
}

// ---------------------- FACTORY SERVICE -------------------------
export default function createSchoolService(dbAdapter) {
  if (!dbAdapter) throw new Error('dbAdapter is required');

  const COLLECTION = 'schools';

  // ------ Lấy trường theo mã ------
  async function getByCode(schoolCode) {
    if (!validators.isCode(schoolCode)) throw new ValidationError('schoolCode không hợp lệ');
    const s = await dbAdapter.findOne(COLLECTION, { schoolCode });
    if (!s) throw new NotFoundError(`Không tìm thấy trường ${schoolCode}`);
    return normalizeSchool(s);
  }

  // ------ Liệt kê nhiều trường ------
  async function list(query = {}, opts = {}) {
    const docs = await dbAdapter.find(COLLECTION, query, opts);
    return docs.map(normalizeSchool);
  }

  // ------ Tạo trường ------
  async function create(payload) {
    validateSchoolPayload(payload, false);

    const doc = {
      ...payload,
      stats: payload.stats || { totalStudents:0, totalTeachers:0, totalClasses:0 },
      meta: payload.meta || {},
    };

    const inserted = await dbAdapter.insert(COLLECTION, doc);
    return normalizeSchool(inserted);
  }

  // ------ Cập nhật trường ------
  async function update(schoolCode, changes) {
    validateSchoolPayload(changes, true);

    const updated = await dbAdapter.update(COLLECTION, { schoolCode }, { $set: changes });
    if (!updated) throw new NotFoundError(`Không tìm thấy trường ${schoolCode}`);

    return normalizeSchool(updated);
  }

  // ------ Xoá trường ------
  async function remove(schoolCode) {
    const deleted = await dbAdapter.delete(COLLECTION, { schoolCode });
    return deleted > 0;
  }

  // ------ Tìm kiếm nâng cao ------
  async function search({ q, province, district, page = 1, pageSize = 50 } = {}) {
    const query = {};
    if (province) query.province = province;
    if (district) query.district = district;
    if (q) query.schoolName = { $regex: q, $options: 'i' };

    const opts = { skip: (page - 1) * pageSize, limit: pageSize };

    const results = await dbAdapter.find(COLLECTION, query, opts);
    const total = dbAdapter.count
      ? await dbAdapter.count(COLLECTION, query)
      : results.length;

    return {
      results: results.map(normalizeSchool),
      page,
      pageSize,
      total,
    };
  }

  // ------ Xuất dữ liệu EMIS JSON ------
  function exportSchool(school) {
    const s = normalizeSchool(school);

    return {
      schoolCode: s.schoolCode,
      schoolName: s.schoolName,
      schoolLevel: s.schoolLevel,
      type: s.type,
      establishedYear: s.establishedYear,
      address: s.address,
      ward: s.ward,
      district: s.district,
      province: s.province,
      districtEduDept: s.districtEduDept,
      provincialEduDept: s.provincialEduDept,
      principal: s.principal,
      contact: s.contact,
      stats: s.stats,
      meta: s.meta,
    };
  }

  // ------ Import nhiều trường ------
  async function importSchools(dataArray, { overwrite = false } = {}) {
    if (!Array.isArray(dataArray)) dataArray = [dataArray];

    const imported = [];

    const exec = async (adapter) => {
      for (const raw of dataArray) {
        validateSchoolPayload(raw, false);

        const exists = await adapter.findOne(COLLECTION, { schoolCode: raw.schoolCode });

        if (exists && overwrite) {
          const updated = await adapter.update(COLLECTION, { schoolCode: raw.schoolCode }, { $set: raw });
          imported.push(normalizeSchool(updated));
        } else if (!exists) {
          const inserted = await adapter.insert(COLLECTION, raw);
          imported.push(normalizeSchool(inserted));
        }
      }

      return imported;
    };

    return dbAdapter.transaction ? dbAdapter.transaction(exec) : exec(dbAdapter);
  }

  return {
    getByCode,
    list,
    create,
    update,
    remove,
    search,
    exportSchool,
    importSchools,
    normalizeSchool,
  };
}
