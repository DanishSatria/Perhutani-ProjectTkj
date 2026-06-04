"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const pohonController_1 = require("../controllers/pohonController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
// Protect all routes with authMiddleware
router.use(authMiddleware_1.authMiddleware);
router.get("/", pohonController_1.getAllPohon);
router.post("/", pohonController_1.createPohon);
router.put("/:id", pohonController_1.updatePohon);
router.delete("/:id", pohonController_1.deletePohon);
exports.default = router;
