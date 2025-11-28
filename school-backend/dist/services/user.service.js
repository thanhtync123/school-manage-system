"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.findUser = findUser;
const prisma_1 = __importDefault(require("../config/prisma"));
const bcrypt_1 = __importDefault(require("bcrypt"));
// Tạo user mới
async function createUser(data) {
    const hashed = await bcrypt_1.default.hash(data.password, 10);
    return prisma_1.default.user.create({
        data: {
            username: data.username,
            fullName: data.fullName,
            password: hashed,
            role: data.role || "student",
        },
    });
}
// Tìm user theo username
async function findUser(username) {
    return prisma_1.default.user.findUnique({
        where: { username },
    });
}
//# sourceMappingURL=user.service.js.map