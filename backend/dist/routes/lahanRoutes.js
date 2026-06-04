"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lahanController_1 = require("../controllers/lahanController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
// Protect all routes with authMiddleware
router.use(authMiddleware_1.authMiddleware);
router.get("/", lahanController_1.getAllLahan);
router.post("/", lahanController_1.createLahan);
router.put("/:id", lahanController_1.updateLahan);
router.delete("/:id", lahanController_1.deleteLahan);
exports.default = router;
