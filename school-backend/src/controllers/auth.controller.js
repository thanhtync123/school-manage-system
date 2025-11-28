import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { createUser, findUser } from "../services/user.service";
export async function register(req, res) {
    try {
        const user = await createUser(req.body);
        return res.json({ success: true, user });
    }
    catch (error) {
        return res.status(400).json({ success: false, message: "Register failed" });
    }
}
export async function login(req, res) {
    const { username, password } = req.body;
    const user = await findUser(username);
    if (!user) {
        return res.status(400).json({ success: false, message: "User not found" });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
        return res.status(400).json({ success: false, message: "Wrong password" });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return res.json({ success: true, token });
}
//# sourceMappingURL=auth.controller.js.map