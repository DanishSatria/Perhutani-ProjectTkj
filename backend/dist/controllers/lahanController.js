"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllLahan = getAllLahan;
exports.createLahan = createLahan;
exports.updateLahan = updateLahan;
exports.deleteLahan = deleteLahan;
const db_1 = __importDefault(require("../config/db"));
async function getAllLahan(req, res) {
    try {
        const lahans = await db_1.default.lahan.findMany({
            orderBy: { id: "asc" },
        });
        return res.json(lahans);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal mengambil data lahan.", error: error.message });
    }
}
async function createLahan(req, res) {
    const { namaBlok, luas, zonasi } = req.body;
    if (!namaBlok || !luas || !zonasi) {
        return res.status(400).json({ message: "Nama blok, luas, dan zonasi wajib diisi." });
    }
    try {
        const lahan = await db_1.default.lahan.create({
            data: { namaBlok, luas, zonasi },
        });
        return res.status(201).json(lahan);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal menyimpan data lahan.", error: error.message });
    }
}
async function updateLahan(req, res) {
    const { id } = req.params;
    const { namaBlok, luas, zonasi } = req.body;
    try {
        const updated = await db_1.default.lahan.update({
            where: { id: parseInt(id) },
            data: { namaBlok, luas, zonasi },
        });
        return res.json(updated);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal memperbarui data lahan.", error: error.message });
    }
}
async function deleteLahan(req, res) {
    const { id } = req.params;
    try {
        await db_1.default.lahan.delete({
            where: { id: parseInt(id) },
        });
        return res.json({ message: "Data lahan berhasil dihapus." });
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal menghapus data lahan.", error: error.message });
    }
}
