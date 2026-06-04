import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import authRoutes from "./routes/authRoutes";
import lahanRoutes from "./routes/lahanRoutes";
import pohonRoutes from "./routes/pohonRoutes";
import prisma from "./config/db";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/lahan", lahanRoutes);
app.use("/api/pohon", pohonRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ message: "Sistem Informasi Manajemen Perhutani API is running." });
});

// Seed Database Function
async function seedDatabase() {
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("admin123", salt);
      await prisma.user.create({
        data: {
          nama: "Administrator",
          email: "admin@perhutani.co.id",
          password: hashedPassword,
          role: "admin",
        }
      });
      console.log("Default admin seeded: admin@perhutani.co.id / admin123");
    }

    const lahanCount = await prisma.lahan.count();
    if (lahanCount === 0) {
      await prisma.lahan.createMany({
        data: [
          { namaBlok: "Blok A - Lahan Produksi", luas: "25 Ha", zonasi: "Hutan Produksi" },
          { namaBlok: "Blok B - Hutan Lindung", luas: "40 Ha", zonasi: "Hutan Lindung" },
          { namaBlok: "Blok C - Konservasi", luas: "15 Ha", zonasi: "Konservasi" },
          { namaBlok: "Blok D - Lahan Restorasi", luas: "20 Ha", zonasi: "Konservasi" },
        ]
      });
      console.log("Default lahan seeded.");
    }

    const pohonCount = await prisma.pohon.count();
    if (pohonCount === 0) {
      const now = new Date();
      const species = ["Jati Mas", "Mahoni", "Sengon", "Pinus Merkusii"];
      const lokasi = ["Blok A - Lahan Produksi", "Blok B - Hutan Lindung", "Blok C - Konservasi", "Blok D - Lahan Restorasi"];

      // Seed 24 tree records with back-dated timestamps across the last 12 months
      for (let i = 0; i < 24; i++) {
        const monthsAgo = Math.floor(i / 2); // 0 to 11 months ago
        const createdAt = new Date();
        createdAt.setMonth(now.getMonth() - monthsAgo);
        createdAt.setDate(Math.floor(Math.random() * 28) + 1);

        await prisma.pohon.create({
          data: {
            jenis: species[i % species.length],
            umur: `${Math.floor(Math.random() * 10) + 1} Tahun`,
            lokasi: lokasi[i % lokasi.length],
            status: i % 8 === 0 ? "Rawan Hama" : i % 5 === 0 ? "Siap Tebang" : "Pertumbuhan",
            createdAt,
            updatedAt: createdAt
          }
        });
      }
      console.log("Historical tree database seeded.");
    }
  } catch (err) {
    console.error("Database seeding failed:", err);
  }
}

// Start Server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedDatabase();
});
