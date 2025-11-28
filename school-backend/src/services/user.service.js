import prisma from "../config/prisma";
import bcrypt from "bcrypt";
// Tạo user mới
export async function createUser(data) {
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
export async function findUser(username) {
    return prisma.user.findUnique({
        where: { username },
    });
}
//# sourceMappingURL=user.service.js.map