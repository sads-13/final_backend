"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const auth_1 = __importDefault(require("./routes/auth"));
const students_1 = __importDefault(require("./routes/students"));
const questions_1 = __importDefault(require("./routes/questions"));
const announcements_1 = __importDefault(require("./routes/announcements"));
const bus_1 = __importDefault(require("./routes/bus"));
const sars_1 = __importDefault(require("./routes/sars"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Connect Database
(0, db_1.connectDB)();
// Security middleware
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
// CORS
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
}));
// Body parsers
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/students', students_1.default);
app.use('/api/questions', questions_1.default);
app.use('/api/announcements', announcements_1.default);
app.use('/api/bus', bus_1.default);
app.use('/api/sars', sars_1.default);
// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'OK', message: 'Sara Freshers Portal API is running', timestamp: new Date().toISOString() });
});
// Error handler
app.use((err, _req, res, _next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});
app.listen(PORT, () => {
    console.log(`🚀 Sara Freshers Portal API running on port ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV}`);
});
exports.default = app;
//# sourceMappingURL=server.js.map