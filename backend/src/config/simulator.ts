import prisma from "./db";

let isSimulationActive = true;
let intervalId: NodeJS.Timeout | null = null;
const SIMULATION_INTERVAL_MS = 15000; // Run every 15 seconds

const speciesList = ["Jati Mas", "Mahoni", "Sengon", "Pinus Merkusii"];

// Parse age string (e.g. "3 Tahun") to get numeric value
function parseAge(umurStr: string): number {
  const match = umurStr.match(/\d+/);
  return match ? parseInt(match[0]) : 1;
}

// Generate base height and diameter based on age
function getBaseMeasurements(ageYears: number) {
  return {
    tinggi: parseFloat((ageYears * 0.8 + Math.random() * 0.4 + 0.5).toFixed(2)), // in meters
    diameter: parseFloat((ageYears * 4.5 + Math.random() * 2.0 + 3.0).toFixed(1)) // in cm
  };
}

// Run one simulation step
export async function runSimulationStep() {
  try {
    // 1. Get all trees and land blocks
    const [pohons, lahans] = await Promise.all([
      prisma.pohon.findMany(),
      prisma.lahan.findMany()
    ]);

    if (pohons.length === 0 || lahans.length === 0) {
      console.log("[SIMULATOR] Belum ada data pohon atau lahan untuk disimulasikan.");
      return;
    }

    // Determine simulation event type
    // 80% chance: Growth update
    // 10% chance: Plant a new tree
    // 10% chance: Status change (e.g. Rawan Hama or Siap Tebang)
    const roll = Math.random();

    if (roll < 0.8) {
      // EVENT: Growth Update
      const randomPohon = pohons[Math.floor(Math.random() * pohons.length)];
      
      // Get the latest tracking record for this tree
      const latestTracker = await prisma.pohonTracker.findFirst({
        where: { pohonId: randomPohon.id },
        orderBy: { createdAt: "desc" }
      });

      let currentTinggi: number;
      let currentDiameter: number;

      if (latestTracker) {
        currentTinggi = latestTracker.tinggi;
        currentDiameter = latestTracker.diameter;
      } else {
        // Compute base measurements based on age
        const ageYears = parseAge(randomPohon.umur);
        const base = getBaseMeasurements(ageYears);
        currentTinggi = base.tinggi;
        currentDiameter = base.diameter;
      }

      // Increment height and diameter
      const deltaTinggi = parseFloat((0.05 + Math.random() * 0.15).toFixed(2)); // +5 to +20 cm
      const deltaDiameter = parseFloat((0.1 + Math.random() * 0.5).toFixed(1)); // +1 to +6 mm
      const newTinggi = parseFloat((currentTinggi + deltaTinggi).toFixed(2));
      const newDiameter = parseFloat((currentDiameter + deltaDiameter).toFixed(1));

      // 10% chance tree gets sick / pest warning, otherwise keeps growing
      let newStatus = randomPohon.status;
      if (Math.random() < 0.05) {
        newStatus = "Rawan Hama";
      } else if (newTinggi >= 6.0 && randomPohon.status === "Pertumbuhan") {
        newStatus = "Siap Tebang";
      }

      // Update tree table
      const updatedPohon = await prisma.pohon.update({
        where: { id: randomPohon.id },
        data: {
          status: newStatus,
          // Update age string slightly if height grows significantly
          umur: newTinggi > (parseAge(randomPohon.umur) + 1) * 1.2
            ? `${parseAge(randomPohon.umur) + 1} Tahun`
            : randomPohon.umur
        }
      });

      // Write tracking log
      await prisma.pohonTracker.create({
        data: {
          pohonId: randomPohon.id,
          tinggi: newTinggi,
          diameter: newDiameter,
          status: newStatus,
          petugas: "Sensor Otomatis Perhutani"
        }
      });

      console.log(`[SIMULATOR] Update Pertumbuhan: ${updatedPohon.jenis} (ID: ${updatedPohon.id}) tumbuh menjadi ${newTinggi}m / ${newDiameter}cm [${newStatus}].`);
    } 
    else if (roll < 0.9 && lahans.length > 0) {
      // EVENT: Plant New Tree
      const randomLahan = lahans[Math.floor(Math.random() * lahans.length)];
      const jenis = speciesList[Math.floor(Math.random() * speciesList.length)];
      
      const newPohon = await prisma.pohon.create({
        data: {
          jenis,
          umur: "1 Tahun",
          lokasi: randomLahan.namaBlok,
          status: "Pertumbuhan"
        }
      });

      // Initial tracker record
      await prisma.pohonTracker.create({
        data: {
          pohonId: newPohon.id,
          tinggi: 0.5,
          diameter: 2.0,
          status: "Pertumbuhan",
          petugas: "Sensor Otomatis Perhutani"
        }
      });

      console.log(`[SIMULATOR] Penanaman Baru: ${jenis} (ID: ${newPohon.id}) ditanam di ${randomLahan.namaBlok}.`);
    } 
    else {
      // EVENT: Status Update (Pest or Harvest Check)
      const randomPohon = pohons[Math.floor(Math.random() * pohons.length)];
      
      let newStatus = randomPohon.status;
      if (randomPohon.status === "Pertumbuhan") {
        newStatus = Math.random() > 0.5 ? "Rawan Hama" : "Siap Tebang";
      } else if (randomPohon.status === "Rawan Hama") {
        newStatus = "Pertumbuhan"; // recovered
      }

      if (newStatus !== randomPohon.status) {
        await prisma.pohon.update({
          where: { id: randomPohon.id },
          data: { status: newStatus }
        });

        // Get latest measurement or use default
        const latestTracker = await prisma.pohonTracker.findFirst({
          where: { pohonId: randomPohon.id },
          orderBy: { createdAt: "desc" }
        });

        const tinggi = latestTracker ? latestTracker.tinggi : 1.0;
        const diameter = latestTracker ? latestTracker.diameter : 5.0;

        await prisma.pohonTracker.create({
          data: {
            pohonId: randomPohon.id,
            tinggi,
            diameter,
            status: newStatus,
            petugas: "Petugas Lapangan (Patroli)"
          }
        });

        console.log(`[SIMULATOR] Perubahan Status Patroli: ${randomPohon.jenis} (ID: ${randomPohon.id}) berubah status menjadi ${newStatus}.`);
      }
    }
  } catch (error) {
    console.error("[SIMULATOR] Error running simulation step:", error);
  }
}

// Start background interval
export function startSimulator() {
  if (intervalId) return;
  
  isSimulationActive = true;
  console.log(`[SIMULATOR] Memulai simulasi pertumbuhan berkala (${SIMULATION_INTERVAL_MS / 1000} detik).`);
  
  intervalId = setInterval(async () => {
    if (isSimulationActive) {
      await runSimulationStep();
    }
  }, SIMULATION_INTERVAL_MS);
}

// Stop background interval
export function stopSimulator() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  isSimulationActive = false;
  console.log("[SIMULATOR] Simulasi pertumbuhan dinonaktifkan.");
}

// Check status
export function getSimulatorStatus() {
  return {
    active: isSimulationActive,
    intervalMs: SIMULATION_INTERVAL_MS
  };
}

// Toggle status
export function toggleSimulator(active?: boolean) {
  const targetState = active !== undefined ? active : !isSimulationActive;
  
  if (targetState) {
    startSimulator();
  } else {
    stopSimulator();
  }
  
  return isSimulationActive;
}
