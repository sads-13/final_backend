"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Announcement_1 = __importDefault(require("../models/Announcement"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public: Get active announcements
router.get('/', async (_req, res) => {
    try {
        const now = new Date();
        const announcements = await Announcement_1.default.find({
            isActive: true,
            $or: [{ expiresAt: { $gt: now } }, { expiresAt: { $exists: false } }],
        }).sort({ priority: -1, createdAt: -1 }).limit(20);
        res.json({ success: true, announcements });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch announcements' });
    }
});
// Admin: Create announcement
router.post('/', auth_1.verifyAdminToken, async (req, res) => {
    try {
        const { title, content, priority, targetAudience, expiresAt, imageUrl, link } = req.body;
        const announcement = await Announcement_1.default.create({
            title,
            content,
            priority: priority || 'low',
            targetAudience: targetAudience || ['all'],
            expiresAt: expiresAt ? new Date(expiresAt) : undefined,
            imageUrl,
            link,
        });
        res.status(201).json({ success: true, message: 'Announcement created', announcement });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create announcement' });
    }
});
// Admin: Update announcement
router.put('/:id', auth_1.verifyAdminToken, async (req, res) => {
    try {
        const announcement = await Announcement_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!announcement) {
            res.status(404).json({ success: false, message: 'Announcement not found' });
            return;
        }
        res.json({ success: true, announcement });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update announcement' });
    }
});
// Admin: Delete announcement
router.delete('/:id', auth_1.verifyAdminToken, async (req, res) => {
    try {
        await Announcement_1.default.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Announcement deleted' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete announcement' });
    }
});
exports.default = router;
//# sourceMappingURL=announcements.js.map