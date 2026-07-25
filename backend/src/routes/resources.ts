// src/routes/resources.ts
import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';
import mammoth from 'mammoth';
import mime from 'mime-types';

const router = Router();

// Helper to send a file with proper MIME type
function sendFile(res: any, filePath: string) {
  const mimeType = mime.lookup(filePath) || 'application/octet-stream';
  res.setHeader('Content-Type', mimeType);
  res.sendFile(path.resolve(filePath));
}

// Faculty details (Excel → JSON)
router.get('/faculty', (req, res) => {
  const filePath = path.join(__dirname, '../../public/resources/saranathan_faculty_details.xlsx');
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
  res.json(data);
});

// Block information (Word → JSON)
router.get('/blocks', async (req, res) => {
  const filePath = path.join(__dirname, '../../public/resources/Block.docx');
  const buffer = fs.readFileSync(filePath);
  const { value } = await mammoth.convertToHtml({ buffer });
  // simple conversion – can be enhanced later
  res.json({ html: value });
});

// Timetable PDF per department
router.get('/timetables/:dept', (req, res) => {
  const dept = req.params.dept.toLowerCase();
  const filePath = path.join(__dirname, `../../public/timetables/${dept}_timetable.pdf`);
  if (fs.existsSync(filePath)) {
    sendFile(res, filePath);
  } else {
    res.status(404).json({ error: 'Timetable not found' });
  }
});

// Academic planner PDF
router.get('/academic-planner', (req, res) => {
  const filePath = path.join(__dirname, '../../public/resources/academic planner.pdf');
  sendFile(res, filePath);
});

// Stationery list (Word → JSON)
router.get('/stationery', async (req, res) => {
  const filePath = path.join(__dirname, '../../public/resources/stationary.docx');
  const buffer = fs.readFileSync(filePath);
  const { value } = await mammoth.convertToHtml({ buffer });
  res.json({ html: value });
});

export default router;
