import { Router, Response } from 'express';
import Teacher from '../models/Teacher';
import { verifyAdminToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Public: Get all teachers
router.get('/', async (_req, res: Response) => {
  try {
    const teachers = await Teacher.find().sort({ department: 1, name: 1 });
    res.json({ success: true, teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch teachers' });
  }
});

// Admin: Create teacher
router.post('/', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json({ success: true, message: 'Teacher added successfully', teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add teacher' });
  }
});

// Admin: Update teacher
router.put('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!teacher) {
      res.status(404).json({ success: false, message: 'Teacher not found' });
      return;
    }
    res.json({ success: true, teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update teacher' });
  }
});

// Admin: Delete teacher
router.delete('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    await Teacher.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Teacher removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete teacher' });
  }
});

export default router;
