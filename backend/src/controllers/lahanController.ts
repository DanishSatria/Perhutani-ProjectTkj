import { Request, Response } from "express";
import prisma from "../config/db";

export async function getAllLahan(req: Request, res: Response) {
  try {
    const lahans = await prisma.lahan.findMany({
      orderBy: { id: "asc" },
    });
    return res.json(lahans);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal mengambil data lahan.", error: error.message });
  }
}

export async function createLahan(req: Request, res: Response) {
  const { namaBlok, luas, zonasi } = req.body;

  if (!namaBlok || !luas || !zonasi) {
    return res.status(400).json({ message: "Nama blok, luas, dan zonasi wajib diisi." });
  }

  try {
    const lahan = await prisma.lahan.create({
      data: { namaBlok, luas, zonasi },
    });
    return res.status(201).json(lahan);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal menyimpan data lahan.", error: error.message });
  }
}

export async function updateLahan(req: Request, res: Response) {
  const { id } = req.params;
  const { namaBlok, luas, zonasi } = req.body;

  try {
    const updated = await prisma.lahan.update({
      where: { id: parseInt(id) },
      data: { namaBlok, luas, zonasi },
    });
    return res.json(updated);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal memperbarui data lahan.", error: error.message });
  }
}

export async function deleteLahan(req: Request, res: Response) {
  const { id } = req.params;

  try {
    await prisma.lahan.delete({
      where: { id: parseInt(id) },
    });
    return res.json({ message: "Data lahan berhasil dihapus." });
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal menghapus data lahan.", error: error.message });
  }
}
