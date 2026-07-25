"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const Student_1 = __importDefault(require("../models/Student"));
const excelParser_1 = require("../utils/excelParser");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
// ─── TEST ROUTE: Add a single student without auth (for quick testing) ──────
router.post('/add-test', async (req, res) => {
    try {
        const { batchNumber, name, dob, gender, category, busNumber } = req.body;
        if (!batchNumber || !name || !dob) {
            res.status(400).json({ success: false, message: 'batchNumber, name, and dob are required' });
            return;
        }
        const student = await Student_1.default.findOneAndUpdate({ batchNumber: batchNumber.toUpperCase().trim() }, {
            batchNumber: batchNumber.toUpperCase().trim(),
            name,
            dob,
            gender: gender || 'Male',
            category: category || 'Day Scholar',
            busNumber: busNumber || '',
        }, { upsert: true, new: true });
        res.json({ success: true, message: `Student ${student.name} saved successfully!`, student });
    }
    catch (error) {
        console.error('Add test student error:', error);
        res.status(500).json({ success: false, message: 'Failed to add student', error: String(error) });
    }
});
// ─── SEED EXCEL FROM DESKTOP PATH ──────────────────────────────────────────
const fs = __importStar(require("fs"));
router.post('/seed-excel-desktop', async (req, res) => {
    const EXCEL_PATH = `C:\\Users\\sadha\\OneDrive\\Pictures\\Desktop\\daa base for web\\saranathan_student_details.xlsx`;
    try {
        if (!fs.existsSync(EXCEL_PATH)) {
            res.status(404).json({ success: false, message: `Excel file not found at path: ${EXCEL_PATH}` });
            return;
        }
        const fileBuffer = fs.readFileSync(EXCEL_PATH);
        const students = (0, excelParser_1.parseStudentExcel)(fileBuffer);
        if (students.length === 0) {
            res.status(400).json({ success: false, message: 'No student records found in sheet' });
            return;
        }
        await Student_1.default.deleteMany({});
        let inserted = 0;
        for (const student of students) {
            // Normalize Gender to match model enum ['Male', 'Female']
            let gender = 'Male';
            const g = (student.gender || '').toLowerCase().trim();
            if (g === 'f' || g === 'female' || g === 'girl' || g === 'woman') {
                gender = 'Female';
            }
            // Normalize Category to match model enum ['Day Scholar', 'Day Scholar (College Bus)', 'Hosteller']
            let category = 'Day Scholar';
            const c = (student.category || '').toLowerCase().trim();
            if (c.includes('hostel') || c.includes('hosteller')) {
                category = 'Hosteller';
            }
            else if (c.includes('bus') || c.includes('college bus') || student.busNumber) {
                category = 'Day Scholar (College Bus)';
            }
            await Student_1.default.create({
                batchNumber: student.batchNumber,
                name: student.name,
                dob: student.dob,
                gender,
                category,
                busNumber: student.busNumber || ''
            });
            inserted++;
        }
        res.json({ success: true, message: `Successfully seeded ${inserted} students from Desktop Excel!` });
    }
    catch (error) {
        console.error('Desktop seed error:', error);
        res.status(500).json({ success: false, message: 'Failed to seed desktop excel', error: String(error) });
    }
});
// ─── UPLOAD EXCEL (Admin only) ───────────────────────────────────────────────
router.post('/upload', auth_1.verifyAdminToken, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: 'No file uploaded. Please select an Excel or CSV file.' });
            return;
        }
        console.log(`📂 Uploading file: ${req.file.originalname} (${req.file.size} bytes, type: ${req.file.mimetype})`);
        let students;
        try {
            students = (0, excelParser_1.parseStudentExcel)(req.file.buffer);
        }
        catch (parseError) {
            console.error('Parse error:', parseError);
            res.status(400).json({
                success: false,
                message: `Could not read the file. Make sure it is a valid Excel (.xlsx/.xls) or CSV file. Error: ${String(parseError)}`,
            });
            return;
        }
        if (students.length === 0) {
            res.status(400).json({
                success: false,
                message: 'No valid student records found. Make sure your Excel has columns: Batch Number, Name, DOB, Gender, Category (Bus Number optional).',
            });
            return;
        }
        let inserted = 0;
        let updated = 0;
        const errors = [];
        for (const s of students) {
            try {
                const existing = await Student_1.default.findOne({ batchNumber: s.batchNumber });
                await Student_1.default.findOneAndUpdate({ batchNumber: s.batchNumber }, {
                    batchNumber: s.batchNumber,
                    name: s.name,
                    dob: s.dob,
                    gender: s.gender || 'Male',
                    category: s.category || 'Day Scholar',
                    busNumber: s.busNumber || '',
                }, { upsert: true, new: true, runValidators: false });
                if (existing)
                    updated++;
                else
                    inserted++;
            }
            catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                errors.push(`${s.batchNumber}: ${msg}`);
            }
        }
        res.json({
            success: true,
            message: `Successfully processed ${students.length} students (${inserted} new, ${updated} updated${errors.length > 0 ? `, ${errors.length} errors` : ''})`,
            stats: { total: students.length, inserted, updated, errors: errors.length },
            errors: errors.slice(0, 10),
        });
    }
    catch (error) {
        console.error('Student upload error:', error);
        res.status(500).json({
            success: false,
            message: `Server error while processing file: ${String(error)}`,
        });
    }
});
// ─── GET ALL STUDENTS (Admin only) ──────────────────────────────────────────
router.get('/', auth_1.verifyAdminToken, async (_req, res) => {
    try {
        const students = await Student_1.default.find().select('-__v').sort({ batchNumber: 1 });
        res.json({ success: true, count: students.length, students });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
});
// ─── DELETE ALL STUDENTS ─────────────────────────────────────────────────────
router.delete('/all', auth_1.verifyAdminToken, async (_req, res) => {
    try {
        const result = await Student_1.default.deleteMany({});
        res.json({ success: true, message: `Deleted ${result.deletedCount} student records` });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete students' });
    }
});
exports.default = router;
//# sourceMappingURL=students.js.map