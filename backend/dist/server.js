"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const lahanRoutes_1 = __importDefault(require("./routes/lahanRoutes"));
const pohonRoutes_1 = __importDefault(require("./routes/pohonRoutes"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use("/api/auth", authRoutes_1.default);
app.use("/api/lahan", lahanRoutes_1.default);
app.use("/api/pohon", pohonRoutes_1.default);
// Health check endpoint
app.get("/", (req, res) => {
    res.json({ message: "Sistem Informasi Manajemen Perhutani API is running." });
});
// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
