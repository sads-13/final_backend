"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const Student_1 = __importDefault(require("../models/Student"));
const BusConfig_1 = __importDefault(require("../models/BusConfig"));
const excelParser_1 = require("../utils/excelParser");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
// Admin: Upload bus assignments Excel
router.post('/upload', auth_1.verifyAdminToken, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: 'No file uploaded' });
            return;
        }
        const busRows = (0, excelParser_1.parseBusExcel)(req.file.buffer);
        if (busRows.length === 0) {
            res.status(400).json({ success: false, message: 'No valid bus assignments found' });
            return;
        }
        let updated = 0;
        const errors = [];
        for (const row of busRows) {
            try {
                const result = await Student_1.default.findOneAndUpdate({ batchNumber: row.batchNumber }, { busNumber: row.busNumber }, { new: true });
                if (result)
                    updated++;
                else
                    errors.push(`${row.batchNumber}: Student not found`);
            }
            catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                errors.push(`${row.batchNumber}: ${msg}`);
            }
        }
        res.json({
            success: true,
            message: `Updated bus assignments for ${updated} students`,
            stats: { total: busRows.length, updated, errors: errors.length },
            errors: errors.slice(0, 10),
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to process bus file' });
    }
});
// Admin: Get or set notification time
router.get('/config', auth_1.verifyAdminToken, async (_req, res) => {
    try {
        let config = await BusConfig_1.default.findOne();
        if (!config) {
            config = await BusConfig_1.default.create({ notificationTime: '16:40' });
        }
        res.json({ success: true, config });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch bus config' });
    }
});
router.put('/config', auth_1.verifyAdminToken, async (req, res) => {
    try {
        const { notificationTime, notificationMessage } = req.body;
        let config = await BusConfig_1.default.findOne();
        if (!config) {
            config = await BusConfig_1.default.create({ notificationTime, notificationMessage });
        }
        else {
            if (notificationTime)
                config.notificationTime = notificationTime;
            if (notificationMessage)
                config.notificationMessage = notificationMessage;
            await config.save();
        }
        res.json({ success: true, message: 'Bus config updated', config });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update bus config' });
    }
});
// Student: Get own bus info
router.get('/my-bus', auth_1.verifyStudentToken, async (req, res) => {
    try {
        const student = await Student_1.default.findOne({ batchNumber: req.student?.batchNumber });
        if (!student) {
            res.status(404).json({ success: false, message: 'Student not found' });
            return;
        }
        let config = await BusConfig_1.default.findOne();
        if (!config)
            config = await BusConfig_1.default.create({ notificationTime: '16:40' });
        res.json({
            success: true,
            busNumber: student.busNumber || '',
            notificationTime: config.notificationTime,
            notificationMessage: config.notificationMessage,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch bus info' });
    }
});
// Public: Get notification config (no auth — frontend polls this)
router.get('/notification-config', async (_req, res) => {
    try {
        let config = await BusConfig_1.default.findOne();
        if (!config)
            config = await BusConfig_1.default.create({ notificationTime: '16:40' });
        res.json({ success: true, notificationTime: config.notificationTime });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch config' });
    }
});
exports.default = router;
//# sourceMappingURL=bus.js.map