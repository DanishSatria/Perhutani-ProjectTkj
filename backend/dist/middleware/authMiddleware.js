"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Akses ditolak. Token tidak ditemukan." });
    }
    const token = authHeader.split(" ")[1];
    try {
        const secret = process.env.JWT_SECRET || "supersecret";
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const user = await db_1.default.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, nama: true, email: true, role: true },
        });
        if (!user) {
            return res.status(401).json({ message: "Akses ditolak. Pengguna tidak ditemukan." });
        }
        req.user = user;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: "Akses ditolak. Token tidak valid." });
    }
}
function requireRole(roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Akses ditolak. Otoritas tidak mencukupi." });
        }
        next();
    };
}
