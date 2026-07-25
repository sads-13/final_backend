"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Question_1 = __importDefault(require("../models/Question"));
const Student_1 = __importDefault(require("../models/Student"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Content filter
const BLOCKED_PATTERNS = [
    /\b(instagram|snapchat|facebook|twitter|tiktok|whatsapp|telegram)\b/i,
    /\b(phone|mobile|number|contact)\s*(no|num|number)?\s*[:=]?\s*\d/i,
    /\b\d{10,}\b/,
    /\b(sex|porn|nude|nsfw|vulgar|abuse|fuck|shit|damn|bitch)\b/i,
    /[\u0900-\u097F\u0600-\u06FF\u0B80-\u0BFF]/u,
    /\b(dm|dms|message me|follow me|add me)\b/i,
    /\b(confess|confession|crush|date|dating|love|relationship|gossip|rumor)\b/i,
];
const ALLOWED_KEYWORDS = [
    'exam', 'timetable', 'syllabus', 'lab', 'programming', 'code', 'academic',
    'assignment', 'marks', 'attendance', 'faculty', 'class', 'semester', 'college',
    'fee', 'hostel', 'canteen', 'library', 'project', 'placement', 'internship',
    'gate', 'gre', 'study', 'doubt', 'question', 'help', 'how', 'what', 'when', 'where', 'why',
];
function filterContent(content) {
    for (const pattern of BLOCKED_PATTERNS) {
        if (pattern.test(content)) {
            return { blocked: true, reason: 'Content contains blocked information (social media, phone numbers, or inappropriate language)' };
        }
    }
    const words = content.toLowerCase().split(/\s+/);
    const hasAllowedContext = ALLOWED_KEYWORDS.some((kw) => content.toLowerCase().includes(kw));
    if (content.length < 10) {
        return { blocked: true, reason: 'Question too short — please provide more details' };
    }
    if (!hasAllowedContext && content.split(' ').length < 4) {
        return { blocked: true, reason: 'Question must be related to academic or college matters' };
    }
    return { blocked: false, reason: '' };
}
// Student: Submit anonymous question
router.post('/', auth_1.verifyStudentToken, async (req, res) => {
    try {
        const { content, category } = req.body;
        if (!content) {
            res.status(400).json({ success: false, message: 'Question content is required' });
            return;
        }
        const filter = filterContent(content);
        if (filter.blocked) {
            res.status(400).json({ success: false, message: filter.reason });
            return;
        }
        const question = await Question_1.default.create({
            content,
            category: category || 'other',
            status: 'pending',
            isBlocked: false,
            authorBatchNumber: req.student?.batchNumber || 'Unknown',
        });
        res.status(201).json({
            success: true,
            message: 'Your anonymous question has been submitted successfully',
            questionId: question._id,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to submit question' });
    }
});
// Public: Get answered questions (no identity revealed)
router.get('/answered', async (_req, res) => {
    try {
        const questions = await Question_1.default.find({ status: 'answered', isBlocked: false })
            .select('content category answer answeredBy answeredAt createdAt')
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ success: true, questions });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch questions' });
    }
});
// Admin: Get all questions
router.get('/admin/all', auth_1.verifyAdminToken, async (_req, res) => {
    try {
        const questions = await Question_1.default.find().sort({ createdAt: -1 }).lean();
        // Attach sender info
        const enrichedQuestions = await Promise.all(questions.map(async (q) => {
            if (q.authorBatchNumber && q.authorBatchNumber !== 'Unknown') {
                const student = await Student_1.default.findOne({ batchNumber: q.authorBatchNumber }).lean();
                if (student) {
                    return {
                        ...q,
                        senderInfo: {
                            name: student.name,
                            category: student.category,
                            busNumber: student.busNumber,
                        },
                    };
                }
            }
            return q;
        }));
        res.json({ success: true, questions: enrichedQuestions });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch questions' });
    }
});
// Admin: Answer a question
router.put('/admin/:id/answer', auth_1.verifyAdminToken, async (req, res) => {
    try {
        const { answer, answeredBy } = req.body;
        const question = await Question_1.default.findByIdAndUpdate(req.params.id, {
            answer,
            answeredBy: answeredBy || 'admin',
            answeredAt: new Date(),
            status: 'answered',
        }, { new: true });
        if (!question) {
            res.status(404).json({ success: false, message: 'Question not found' });
            return;
        }
        res.json({ success: true, message: 'Question answered', question });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to answer question' });
    }
});
// Admin: Block/reject a question
router.put('/admin/:id/block', auth_1.verifyAdminToken, async (req, res) => {
    try {
        const { reason } = req.body;
        const question = await Question_1.default.findByIdAndUpdate(req.params.id, { isBlocked: true, blockReason: reason || 'Violates community guidelines', status: 'rejected' }, { new: true });
        res.json({ success: true, message: 'Question blocked', question });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to block question' });
    }
});
exports.default = router;
//# sourceMappingURL=questions.js.map