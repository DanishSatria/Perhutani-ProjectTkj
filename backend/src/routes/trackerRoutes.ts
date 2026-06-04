import { Router } from "express";
import { getTrackerStatus, toggleTracker, triggerTrackerStep, getTrackerLogs } from "../controllers/trackerController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

// Protect all routes with authMiddleware
router.use(authMiddleware as any);

router.get("/status", getTrackerStatus);
router.post("/toggle", toggleTracker);
router.post("/trigger", triggerTrackerStep);
router.get("/logs", getTrackerLogs);

export default router;
