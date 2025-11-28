import prisma from "../config/prisma";
import bcrypt from "bcrypt";

export interface CreateUserDTO {
  username: string;
  password: string;
  fullName?: string;
  role?: string;
}

// Tạo user mới
export async function createUser(data: CreateUserDTO) {
  const hashed = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      username: data.username,
      fullName: data.fullName,
      password: hashed,
      role: data.role || "student",
    },
  });
}

// Tìm user theo username
export async function findUser(username: string) {
  return prisma.user.findUnique({
    where: { username },
  });
}
