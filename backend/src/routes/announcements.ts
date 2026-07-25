import { Router, Response } from 'express';
import Announcement from '../models/Announcement';
import { verifyAdminToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Public: Get active announcements
router.get('/', async (_req, res: Response) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      isActive: true,
      $or: [{ expiresAt: { $gt: now } }, { expiresAt: { $exists: false } }],
    }).sort({ priority: -1, createdAt: -1 }).limit(20);
    res.json({ success: true, announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch announcements' });
  }
});

// Admin: Create announcement
router.post('/', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const { title, content, priority, targetAudience, expiresAt, imageUrl, link } = req.body;
    const announcement = await Announcement.create({
      title,
      content,
      priority: priority || 'low',
      targetAudience: targetAudience || ['all'],
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      imageUrl,
      link,
    });
    res.status(201).json({ success: true, message: 'Announcement created', announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create announcement' });
  }
});

// Admin: Update announcement
router.put('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!announcement) {
      res.status(404).json({ success: false, message: 'Announcement not found' });
      return;
    }
    res.json({ success: true, announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update announcement' });
  }
});

// Admin: Delete announcement
router.delete('/:id', verifyAdminToken, async (req: AuthRequest, res: Response) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete announcement' });
  }
});

export default router;
