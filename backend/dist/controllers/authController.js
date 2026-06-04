"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.getMe = getMe;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
async function register(req, res) {
    const { nama, email, password, role } = req.body;
    if (!nama || !email || !password) {
        return res.status(400).json({ message: "Nama, email, dan password wajib diisi." });
    }
    try {
        // Check if email already exists
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar." });
        }
        // Hash password
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        // Create user
        const user = await db_1.default.user.create({
            data: {
                nama,
                email,
                password: hashedPassword,
                role: role || "petugas",
            },
        });
        return res.status(201).json({
            message: "Registrasi berhasil.",
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Terjadi kesalahan server.", error: error.message });
    }
}
async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email dan password wajib diisi." });
    }
    try {
        // Check user existence
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: "Email atau password salah." });
        }
        // Check password
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Email atau password salah." });
        }
        // Generate JWT
        const secret = process.env.JWT_SECRET || "supersecret";
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, secret, { expiresIn: "24h" });
        return res.json({
            message: "Login berhasil.",
            token,
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Terjadi kesalahan server.", error: error.message });
    }
}
async function getMe(req, res) {
    if (!req.user) {
        return res.status(401).json({ message: "Tidak diizinkan." });
    }
    return res.json({ user: req.user });
}
