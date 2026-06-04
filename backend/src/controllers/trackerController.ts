import { Request, Response } from "express";
import prisma from "../config/db";
import { getSimulatorStatus, toggleSimulator, runSimulationStep } from "../config/simulator";

export async function getTrackerStatus(req: Request, res: Response) {
  try {
    const status = getSimulatorStatus();
    
    // Calculate global metrics from database
    const totalPohon = await prisma.pohon.count();
    const logsCount = await prisma.pohonTracker.count();
    
    let averageHeight = 0;
    let averageDiameter = 0;
    let healthRate = 100;

    if (totalPohon > 0) {
      // Find latest tracker for each tree
      const pohons = await prisma.pohon.findMany({
        include: {
          trackers: {
            orderBy: { createdAt: "desc" },
            take: 1
          }
        }
      });

      let totalHeight = 0;
      let totalDiameter = 0;
      let sickCount = 0;
      let countWithTracker = 0;

      for (const p of pohons) {
        if (p.status === "Rawan Hama") {
          sickCount++;
        }

        if (p.trackers.length > 0) {
          totalHeight += p.trackers[0].tinggi;
          totalDiameter += p.trackers[0].diameter;
          countWithTracker++;
        } else {
          // Fallback if no tracker records exist
          // Parse age as fallback
          const match = p.umur.match(/\d+/);
          const age = match ? parseInt(match[0]) : 1;
          totalHeight += age * 0.8;
          totalDiameter += age * 4.5;
          countWithTracker++;
        }
      }

      averageHeight = parseFloat((totalHeight / (countWithTracker || 1)).toFixed(2));
      averageDiameter = parseFloat((totalDiameter / (countWithTracker || 1)).toFixed(1));
      healthRate = Math.round(((totalPohon - sickCount) / totalPohon) * 100);
    }

    return res.json({
      active: status.active,
      intervalMs: status.intervalMs,
      logsCount,
      averageHeight,
      averageDiameter,
      healthRate
    });
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal memuat status tracker.", error: error.message });
  }
}

export async function toggleTracker(req: Request, res: Response) {
  try {
    const { active } = req.body;
    const currentState = toggleSimulator(active);
    return res.json({ active: currentState, message: `Simulator berhasil ${currentState ? "diaktifkan" : "dinonaktifkan"}.` });
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal mengubah status simulator.", error: error.message });
  }
}

export async function triggerTrackerStep(req: Request, res: Response) {
  try {
    await runSimulationStep();
    return res.json({ message: "Satu siklus simulasi berhasil dijalankan secara manual." });
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal memicu simulasi.", error: error.message });
  }
}

export async function getTrackerLogs(req: Request, res: Response) {
  try {
    const logs = await prisma.pohonTracker.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        pohon: {
          select: {
            jenis: true,
            lokasi: true
          }
        }
      }
    });
    return res.json(logs);
  } catch (error: any) {
    return res.status(500).json({ message: "Gagal mengambil log pertumbuhan.", error: error.message });
  }
}
