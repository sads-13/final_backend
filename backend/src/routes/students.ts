import { Router, Request, Response } from 'express';
import multer from 'multer';
import Student from '../models/Student';
import { parseStudentExcel } from '../utils/excelParser';
import { verifyAdminToken, AuthRequest } from '../middleware/auth';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// ─── TEST ROUTE: Add a single student without auth (for quick testing) ──────
router.post('/add-test', async (req: Request, res: Response) => {
  try {
    const { batchNumber, name, dob, gender, category, busNumber } = req.body;
    if (!batchNumber || !name || !dob) {
      res.status(400).json({ success: false, message: 'batchNumber, name, and dob are required' });
      return;
    }
    const student = await Student.findOneAndUpdate(
      { batchNumber: batchNumber.toUpperCase().trim() },
      {
        batchNumber: batchNumber.toUpperCase().trim(),
        name,
        dob,
        gender: gender || 'Male',
        category: category || 'Day Scholar',
        busNumber: busNumber || '',
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: `Student ${student.name} saved successfully!`, student });
  } catch (error) {
    console.error('Add test student error:', error);
    res.status(500).json({ success: false, message: 'Failed to add student', error: String(error) });
  }
});

// ─── SEED EXCEL FROM DESKTOP PATH ──────────────────────────────────────────
import * as fs from 'fs';
router.post('/seed-excel-desktop', async (req: Request, res: Response) => {
  const EXCEL_PATH = `C:\\Users\\sadha\\OneDrive\\Pictures\\Desktop\\daa base for web\\saranathan_student_details.xlsx`;
  try {
    if (!fs.existsSync(EXCEL_PATH)) {
      res.status(404).json({ success: false, message: `Excel file not found at path: ${EXCEL_PATH}` });
      return;
    }
    const fileBuffer = fs.readFileSync(EXCEL_PATH);
    const students = parseStudentExcel(fileBuffer);
    
    if (students.length === 0) {
      res.status(400).json({ success: false, message: 'No student records found in sheet' });
      return;
    }

    await Student.deleteMany({});
    let inserted = 0;
    for (const student of students) {
      // Normalize Gender to match model enum ['Male', 'Female']
      let gender: 'Male' | 'Female' = 'Male';
      const g = (student.gender || '').toLowerCase().trim();
      if (g === 'f' || g === 'female' || g === 'girl' || g === 'woman') {
        gender = 'Female';
      }

      // Normalize Category to match model enum ['Day Scholar', 'Day Scholar (College Bus)', 'Hosteller']
      let category: 'Day Scholar' | 'Day Scholar (College Bus)' | 'Hosteller' = 'Day Scholar';
      const c = (student.category || '').toLowerCase().trim();
      if (c.includes('hostel') || c.includes('hosteller')) {
        category = 'Hosteller';
      } else if (c.includes('bus') || c.includes('college bus') || student.busNumber) {
        category = 'Day Scholar (College Bus)';
      }

      await Student.create({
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
  } catch (error) {
    console.error('Desktop seed error:', error);
    res.status(500).json({ success: false, message: 'Failed to seed desktop excel', error: String(error) });
  }
});

// ─── UPLOAD EXCEL (Admin only) ───────────────────────────────────────────────
router.post('/upload', verifyAdminToken, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded. Please select an Excel or CSV file.' });
      return;
    }

    console.log(`📂 Uploading file: ${req.file.originalname} (${req.file.size} bytes, type: ${req.file.mimetype})`);

    let students;
    try {
      students = parseStudentExcel(req.file.buffer);
    } catch (parseError) {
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
    const errors: string[] = [];

    for (const s of students) {
      try {
        const existing = await Student.findOne({ batchNumber: s.batchNumber });
        await Student.findOneAndUpdate(
          { batchNumber: s.batchNumber },
          {
            batchNumber: s.batchNumber,
            name: s.name,
            dob: s.dob,
            gender: s.gender || 'Male',
            category: s.category || 'Day Scholar',
            busNumber: s.busNumber || '',
          },
          { upsert: true, new: true, runValidators: false }
        );
        if (existing) updated++;
        else inserted++;
      } catch (err: unknown) {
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
  } catch (error) {
    console.error('Student upload error:', error);
    res.status(500).json({
      success: false,
      message: `Server error while processing file: ${String(error)}`,
    });
  }
});

// ─── GET ALL STUDENTS (Admin only) ──────────────────────────────────────────
router.get('/', verifyAdminToken, async (_req: AuthRequest, res: Response) => {
  try {
    const students = await Student.find().select('-__v').sort({ batchNumber: 1 });
    res.json({ success: true, count: students.length, students });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch students' });
  }
});

// ─── DELETE ALL STUDENTS ─────────────────────────────────────────────────────
router.delete('/all', verifyAdminToken, async (_req: AuthRequest, res: Response) => {
  try {
    const result = await Student.deleteMany({});
    res.json({ success: true, message: `Deleted ${result.deletedCount} student records` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete students' });
  }
});

export default router;
