import { Router } from "express";
import { getAllPohon, createPohon, updatePohon, deletePohon } from "../controllers/pohonController";
import { authMiddleware, requireRole } from "../middleware/authMiddleware";

const router = Router();

// Protect all routes with authMiddleware
router.use(authMiddleware as any);

router.get("/", getAllPohon);
router.post("/", createPohon);
router.put("/:id", updatePohon);
router.delete("/:id", requireRole(["admin"]) as any, deletePohon);

export default router;
