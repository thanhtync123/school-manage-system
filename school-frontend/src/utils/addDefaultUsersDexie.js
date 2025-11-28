// src/utils/addDefaultUsersDexie.js
import db from "../db";

// Hàm tạo/cập nhật user mặc định với mật khẩu mạnh
export async function addDefaultUsersDexie() {
  const defaultUsers = [
    { id: "admin1", username: "admin", password: "Edu@2025!", role: "admin", fullName: "Quản trị viên" },
    { id: "teacher1", username: "teacher1", password: "Teach@2025!", role: "teacher", fullName: "Giáo viên 1" },
    { id: "student1", username: "student1", password: "Stud@2025!", role: "student", fullName: "Học sinh 1" },
    { id: "principal1", username: "principal1", password: "Prin@2025!", role: "principal", fullName: "Hiệu trưởng 1" },
    { id: "youth1", username: "youth1", password: "Youth@2025!", role: "youth", fullName: "Đoàn viên 1" },
    { id: "guest1", username: "guest1", password: "Guest@2025!", role: "guest", fullName: "Khách 1" },
    { id: "department1", username: "department1", password: "Dept@2025!", role: "department", fullName: "Phòng ban 1" }
  ];

  for (const user of defaultUsers) {
    const exists = await db.users.where("username").equals(user.username).first();
    if (!exists) {
      await db.users.add(user);
      console.log(`✅ Tạo user: ${user.role} (${user.username})`);
    } else {
      await db.users.where("username").equals(user.username).modify({
        password: user.password,
        fullName: user.fullName
      });
      console.log(`⚠️ User ${user.username} đã tồn tại → cập nhật mật khẩu và tên`);
    }
  }

  console.log("🎉 Hoàn tất tạo/cập nhật tất cả user mặc định!");
}

// Chạy script ngay khi import
addDefaultUsersDexie();
