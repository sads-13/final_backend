"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyAdminToken = exports.verifyStudentToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const verifyStudentToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        res.status(401).json({ success: false, message: 'No token provided' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.student = decoded;
        next();
    }
    catch {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
};
exports.verifyStudentToken = verifyStudentToken;
const verifyAdminToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        res.status(401).json({ success: false, message: 'No admin token provided' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_ADMIN_SECRET);
        req.admin = decoded;
        next();
    }
    catch {
        res.status(401).json({ success: false, message: 'Invalid admin token' });
    }
};
exports.verifyAdminToken = verifyAdminToken;
//# sourceMappingURL=auth.js.map