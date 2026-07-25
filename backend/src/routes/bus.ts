import { Router, Response } from 'express';
import multer from 'multer';
import Student from '../models/Student';
import BusConfig from '../models/BusConfig';
import { parseBusExcel } from '../utils/excelParser';
import { verifyAdminToken, verifyStudentToken, AuthRequest } from '../middleware/auth';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Admin: Upload bus assignments Excel
router.post('/upload', verifyAdminToken, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const busRows = parseBusExcel(req.file.buffer);

    if (busRows.length === 0) {
      res.status(400).json({ success: false, message: 'No valid bus assignments found' });
      return;
    }

    let updated = 0;
    const errors: string[] = [];

    for (const row of busRows) {
      try {
        const result = await Student.findOneAndUpdate(
          { batchNumber: row.batchNumber },
          { busNumber: row.busNumber },
          { new: true }
        );
        if (result) updated++;
        else errors.push(`${row.batchNumber}: Student not found`);
      } catch (err: unknown) {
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
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process bus file' });
  }
});

// Admin: Get or set notification time
router.get('/config', verifyAdminToken, async (_req: AuthRequest, res: Response) => {
  try {
    let config = await BusConfig.findOne();
    if (!config) {
      config = await BusConfig.create({ notificationTime: '16:40' });
    }
    res.json({ success: true, config });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bus config' });
  }
});

router.put('/config', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const { notificationTime, notificationMessage } = req.body;
    let config = await BusConfig.findOne();
    if (!config) {
      config = await BusConfig.create({ notificationTime, notificationMessage });
    } else {
      if (notificationTime) config.notificationTime = notificationTime;
      if (notificationMessage) config.notificationMessage = notificationMessage;
      await config.save();
    }
    res.json({ success: true, message: 'Bus config updated', config });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update bus config' });
  }
});

// Student: Get own bus info
router.get('/my-bus', verifyStudentToken, async (req: AuthRequest, res: Response) => {
  try {
    const student = await Student.findOne({ batchNumber: req.student?.batchNumber });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    let config = await BusConfig.findOne();
    if (!config) config = await BusConfig.create({ notificationTime: '16:40' });

    res.json({
      success: true,
      busNumber: student.busNumber || '',
      notificationTime: config.notificationTime,
      notificationMessage: config.notificationMessage,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bus info' });
  }
});

// Public: Get notification config (no auth — frontend polls this)
router.get('/notification-config', async (_req, res: Response) => {
  try {
    let config = await BusConfig.findOne();
    if (!config) config = await BusConfig.create({ notificationTime: '16:40' });
    res.json({ success: true, notificationTime: config.notificationTime });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch config' });
  }
});

export default router;
