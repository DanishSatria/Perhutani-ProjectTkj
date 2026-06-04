"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllPohon = getAllPohon;
exports.createPohon = createPohon;
exports.updatePohon = updatePohon;
exports.deletePohon = deletePohon;
const db_1 = __importDefault(require("../config/db"));
async function getAllPohon(req, res) {
    try {
        const pohons = await db_1.default.pohon.findMany({
            orderBy: { id: "asc" },
        });
        return res.json(pohons);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal mengambil data pohon.", error: error.message });
    }
}
async function createPohon(req, res) {
    const { jenis, umur, lokasi, status } = req.body;
    if (!jenis || !umur || !lokasi || !status) {
        return res.status(400).json({ message: "Jenis, umur, lokasi, dan status wajib diisi." });
    }
    try {
        const pohon = await db_1.default.pohon.create({
            data: { jenis, umur, lokasi, status },
        });
        return res.status(201).json(pohon);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal menyimpan data pohon.", error: error.message });
    }
}
async function updatePohon(req, res) {
    const { id } = req.params;
    const { jenis, umur, lokasi, status } = req.body;
    try {
        const updated = await db_1.default.pohon.update({
            where: { id: parseInt(id) },
            data: { jenis, umur, lokasi, status },
        });
        return res.json(updated);
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal memperbarui data pohon.", error: error.message });
    }
}
async function deletePohon(req, res) {
    const { id } = req.params;
    try {
        await db_1.default.pohon.delete({
            where: { id: parseInt(id) },
        });
        return res.json({ message: "Data pohon berhasil dihapus." });
    }
    catch (error) {
        return res.status(500).json({ message: "Gagal menghapus data pohon.", error: error.message });
    }
}
