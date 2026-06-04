import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import prisma from "../config/db";

interface DecodedToken {
  id: number;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    nama: string;
    email: string;
    role: string;
  };
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Akses ditolak. Token tidak ditemukan." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.JWT_SECRET || "supersecret";
    const decoded = jwt.verify(token, secret) as DecodedToken;

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, nama: true, email: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ message: "Akses ditolak. Pengguna tidak ditemukan." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Akses ditolak. Token tidak valid." });
  }
}

export function requireRole(roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak. Otoritas tidak mencukupi." });
    }
    next();
  };
}
