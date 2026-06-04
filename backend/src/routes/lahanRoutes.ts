import { Router } from "express";
import { getAllLahan, createLahan, updateLahan, deleteLahan } from "../controllers/lahanController";
import { authMiddleware, requireRole } from "../middleware/authMiddleware";

const router = Router();

// Protect all routes with authMiddleware
router.use(authMiddleware as any);

router.get("/", getAllLahan);
router.post("/", requireRole(["admin"]) as any, createLahan);
router.put("/:id", requireRole(["admin"]) as any, updateLahan);
router.delete("/:id", requireRole(["admin"]) as any, deleteLahan);

export default router;
