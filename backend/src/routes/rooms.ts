import { Router, Response } from 'express';
import Room from '../models/Room';
import { verifyAdminToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Public: Get all rooms (or filter by block)
router.get('/', async (req, res: Response) => {
  try {
    const { block } = req.query;
    const filter = block ? { block } : {};
    const rooms = await Room.find(filter).sort({ block: 1, roomNumber: 1 });
    res.json({ success: true, rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch rooms' });
  }
});

// Admin: Create room
router.post('/', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, message: 'Room added successfully', room });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add room' });
  }
});

// Admin: Update room
router.put('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!room) {
      res.status(404).json({ success: false, message: 'Room not found' });
      return;
    }
    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update room' });
  }
});

// Admin: Delete room
router.delete('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Room removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete room' });
  }
});

export default router;
