"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_service_1 = require("../services/user.service");
async function register(req, res) {
    try {
        const user = await (0, user_service_1.createUser)(req.body);
        return res.json({ success: true, user });
    }
    catch (error) {
        return res.status(400).json({ success: false, message: "Register failed" });
    }
}
async function login(req, res) {
    const { username, password } = req.body;
    const user = await (0, user_service_1.findUser)(username);
    if (!user) {
        return res.status(400).json({ success: false, message: "User not found" });
    }
    const valid = await bcrypt_1.default.compare(password, user.password);
    if (!valid) {
        return res.status(400).json({ success: false, message: "Wrong password" });
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return res.json({ success: true, token });
}
//# sourceMappingURL=auth.controller.js.map