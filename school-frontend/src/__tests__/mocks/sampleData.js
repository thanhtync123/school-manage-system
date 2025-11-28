// sampleData.js
// Dữ liệu giả toàn bộ hệ thống giáo dục theo chuẩn Bộ GDĐT

export const students = [
  {
    id: "HS001",
    fullName: "Nguyen Van A",
    gender: "Nam",
    dateOfBirth: "2010-05-15",
    schoolId: "SCH001",
    classId: "C001",
    grade: 5,
    updatedAt: "2025-11-15T10:00:00Z",
    version: 1,
    portfolio: []
  },
  {
    id: "HS002",
    fullName: "Tran Thi B",
    gender: "Nữ",
    dateOfBirth: "2010-08-20",
    schoolId: "SCH001",
    classId: "C001",
    grade: 5,
    updatedAt: "2025-11-15T10:00:00Z",
    version: 1,
    portfolio: []
  }
];

export const schools = [
  {
    id: "SCH001",
    name: "Trường Tiểu học A",
    address: "123 Đường A, Quận 1, TP.HCM",
    level: "Tiểu học",
    updatedAt: "2025-11-10T08:00:00Z",
    version: 1
  }
];

export const classes = [
  {
    id: "C001",
    name: "Lớp 5A",
    schoolId: "SCH001",
    grade: 5,
    teacherId: "T001",
    updatedAt: "2025-11-10T08:00:00Z",
    version: 1
  }
];

export const teachers = [
  {
    id: "T001",
    fullName: "Le Van C",
    gender: "Nam",
    schoolId: "SCH001",
    subject: "Toán",
    updatedAt: "2025-11-10T08:00:00Z",
    version: 1
  }
];

export const awards = [
  {
    id: "AW001",
    studentId: "HS001",
    title: "Học sinh giỏi",
    year: 2025,
    issuer: "Trường Tiểu học A",
    updatedAt: "2025-11-12T10:00:00Z",
    version: 1
  }
];

export const portfolios = [
  {
    studentId: "HS001",
    items: [
      { type: "certificate", name: "Chứng chỉ tiếng Anh A1", date: "2025-06-15" },
      { type: "project", name: "Dự án khoa học nhỏ", date: "2025-05-20" }
    ]
  }
];
