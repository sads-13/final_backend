"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/resources.ts
const express_1 = require("express");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const xlsx_1 = __importDefault(require("xlsx"));
const mammoth_1 = __importDefault(require("mammoth"));
const mime_types_1 = __importDefault(require("mime-types"));
const router = (0, express_1.Router)();
// Helper to send a file with proper MIME type
function sendFile(res, filePath) {
    const mimeType = mime_types_1.default.lookup(filePath) || 'application/octet-stream';
    res.setHeader('Content-Type', mimeType);
    res.sendFile(path_1.default.resolve(filePath));
}
// Faculty details (Excel → JSON)
router.get('/faculty', (req, res) => {
    const filePath = path_1.default.join(__dirname, '../../public/resources/saranathan_faculty_details.xlsx');
    const workbook = xlsx_1.default.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx_1.default.utils.sheet_to_json(workbook.Sheets[sheetName]);
    res.json(data);
});
// Block information (Word → JSON)
router.get('/blocks', async (req, res) => {
    const filePath = path_1.default.join(__dirname, '../../public/resources/Block.docx');
    const buffer = fs_1.default.readFileSync(filePath);
    const { value } = await mammoth_1.default.convertToHtml({ buffer });
    // simple conversion – can be enhanced later
    res.json({ html: value });
});
// Timetable PDF per department
router.get('/timetables/:dept', (req, res) => {
    const dept = req.params.dept.toLowerCase();
    const filePath = path_1.default.join(__dirname, `../../public/timetables/${dept}_timetable.pdf`);
    if (fs_1.default.existsSync(filePath)) {
        sendFile(res, filePath);
    }
    else {
        res.status(404).json({ error: 'Timetable not found' });
    }
});
// Academic planner PDF
router.get('/academic-planner', (req, res) => {
    const filePath = path_1.default.join(__dirname, '../../public/resources/academic planner.pdf');
    sendFile(res, filePath);
});
// Stationery list (Word → JSON)
router.get('/stationery', async (req, res) => {
    const filePath = path_1.default.join(__dirname, '../../public/resources/stationary.docx');
    const buffer = fs_1.default.readFileSync(filePath);
    const { value } = await mammoth_1.default.convertToHtml({ buffer });
    res.json({ html: value });
});
exports.default = router;
//# sourceMappingURL=resources.js.map