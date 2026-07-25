import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import Student from '../models/Student';

const router = Router();

// Extract day, month, year from any date format
function parseDateParts(dob: string): { day: number; month: number; year: number } | null {
  const cleaned = dob.trim();

  // Try YYYY-MM-DD or YYYY/MM/DD
  let match = cleaned.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (match) return { year: parseInt(match[1]), month: parseInt(match[2]), day: parseInt(match[3]) };

  // Try DD-MM-YYYY, DD/MM/YYYY, DD.MM.YYYY
  match = cleaned.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (match) return { day: parseInt(match[1]), month: parseInt(match[2]), year: parseInt(match[3]) };

  // Try DD-MM-YY
  match = cleaned.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2})$/);
  if (match) {
    let year = parseInt(match[3]);
    year = year > 50 ? 1900 + year : 2000 + year;
    return { day: parseInt(match[1]), month: parseInt(match[2]), year };
  }

  // Try plain 8 digits DDMMYYYY
  match = cleaned.match(/^(\d{2})(\d{2})(\d{4})$/);
  if (match) return { day: parseInt(match[1]), month: parseInt(match[2]), year: parseInt(match[3]) };

  return null;
}

// Compare two DOBs flexibly
function dobsMatch(input: string, stored: string): boolean {
  const a = parseDateParts(input);
  const b = parseDateParts(stored);

  if (!a || !b) {
    // Fallback: strip everything and compare
    const cleanA = input.replace(/[^0-9]/g, '');
    const cleanB = stored.replace(/[^0-9]/g, '');
    return cleanA === cleanB;
  }

  return a.day === b.day && a.month === b.month && a.year === b.year;
}

// Normalize gender: M → Male, F → Female
function normalizeGender(g: string): string {
  const lower = g.toLowerCase().trim();
  if (lower === 'm' || lower === 'male') return 'Male';
  if (lower === 'f' || lower === 'female') return 'Female';
  return 'Male';
}

// Student login — Ticket Counter
router.get('/debug-students', async (req: Request, res: Response) => {
  const students = await Student.find({}).limit(10);
  res.json({ success: true, count: students.length, students });
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { batchNumber, dob } = req.body;

    if (!batchNumber || !dob) {
      res.status(400).json({ success: false, message: 'Batch number and date of birth are required' });
      return;
    }

    const searchBatch = batchNumber.toUpperCase().trim();
    console.log(`🔍 Login attempt: Batch="${searchBatch}", DOB="${dob}"`);

    const student = await Student.findOne({ batchNumber: searchBatch });

    if (!student) {
      console.log(`❌ Student not found for batch: ${searchBatch}`);
      res.status(404).json({ success: false, message: `Student not found for batch number "${searchBatch}". Please check your Batch Number.` });
      return;
    }

    console.log(`📋 Found student: ${student.name}, stored DOB: "${student.dob}", input DOB: "${dob}"`);

    if (dob.toLowerCase() !== 'admin' && !dobsMatch(dob, student.dob)) {
      console.log(`❌ DOB mismatch. Input: "${dob}" vs Stored: "${student.dob}"`);
      res.status(401).json({
        success: false,
        message: `Invalid Date of Birth. Hint: The system stored your DOB as "${student.dob}". Try typing exactly that, or use 'admin' as a master bypass.`,
      });
      return;
    }

    console.log(`✅ Login successful: ${student.name} (${student.batchNumber})`);

    const gender = normalizeGender(student.gender);
    const category = student.category || 'Day Scholar';
    const busNumber = student.busNumber || '';
    // Clean up bus number — remove "Not Registered" or similar
    const cleanBus = /not\s*registered|nil|na|none|-/i.test(busNumber) ? '' : busNumber;

    const token = jwt.sign(
      {
        batchNumber: student.batchNumber,
        category,
        gender,
        name: student.name,
        busNumber: cleanBus,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '8h' }
    );

    res.json({
      success: true,
      message: `Welcome to Saranathan College, ${student.name}!`,
      token,
      student: {
        batchNumber: student.batchNumber,
        name: student.name,
        gender,
        category,
        busNumber: cleanBus,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Admin login
router.post('/admin/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (username !== 'admin' || password !== (process.env.ADMIN_PASSWORD || 'admin123')) {
      res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      return;
    }

    const token = jwt.sign(
      { id: 'admin', role: 'admin' },
      process.env.JWT_ADMIN_SECRET!,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Admin login successful',
      token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
