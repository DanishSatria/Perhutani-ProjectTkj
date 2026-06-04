import { Request, Response } from "express";
import prisma from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";

function parseAge(umurStr: string): number {
  const match = umurStr.match(/\d+/);
  return match ? parseInt(match[0]) : 1;
}

function getBaseMeasurements(ageYears: number) {
  return {
    tinggi: parseFloat((ageYears * 0.8 + Math.random() * 0.4 + 0.5).toFixed(2)),
    diameter: parseFloat((ageYears * 4.5 + Math.random() * 2.0 + 3.0).toFixed(1))
  };
}

export async function getAllPohon(req: AuthRequest, res: Response) {
  try {
    const pohons = await prisma.pohon.findMany({
      orderBy: { id: "asc" },
    });
    return res.json(pohons);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal mengambil data pohon.", error: error.message });
  }
}

export async function createPohon(req: AuthRequest, res: Response) {
  const { jenis, umur, lokasi, status, jumlah } = req.body;

  if (!jenis || !umur || !lokasi || !status) {
    return res.status(400).json({ message: "Jenis, umur, lokasi, dan status wajib diisi." });
  }

  const count = Math.max(1, parseInt(jumlah) || 1);

  try {
    const createdPohons = [];
    const age = parseAge(umur);

    for (let i = 0; i < count; i++) {
      const base = getBaseMeasurements(age);
      
      const newPohon = await prisma.pohon.create({
        data: { jenis, umur, lokasi, status },
      });

      await prisma.pohonTracker.create({
        data: {
          pohonId: newPohon.id,
          tinggi: base.tinggi,
          diameter: base.diameter,
          status: status,
          petugas: req.user?.nama || "Petugas Lapangan"
        }
      });
      createdPohons.push(newPohon);
    }

    return res.status(201).json(createdPohons[createdPohons.length - 1]);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal menyimpan data pohon.", error: error.message });
  }
}

export async function updatePohon(req: Request, res: Response) {
  const { id } = req.params;
  const { jenis, umur, lokasi, status } = req.body;

  try {
    const updated = await prisma.pohon.update({
      where: { id: parseInt(id) },
      data: { jenis, umur, lokasi, status },
    });
    return res.json(updated);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal memperbarui data pohon.", error: error.message });
  }
}

export async function deletePohon(req: Request, res: Response) {
  const { id } = req.params;

  try {
    await prisma.pohon.delete({
      where: { id: parseInt(id) },
    });
    return res.json({ message: "Data pohon berhasil dihapus." });
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal menghapus data pohon.", error: error.message });
  }
}
