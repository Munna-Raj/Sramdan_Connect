import express from 'express';
import { getStats } from '../controllers/adminController.js';
import { getAdminDashboard, getAdminReports } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { getOrganizerAnalytics } from '../services/analyticsService.js';
import { asyncHandler } from '../utils/errorHandler.js';

const router = express.Router();

router.get('/stats/public', getStats);

router.use(protect);

router.get('/admin/dashboard', authorize('admin'), getAdminDashboard);
router.get('/admin/reports', authorize('admin'), getAdminReports);
router.get(
  '/organizer/analytics',
  authorize('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const analytics = await getOrganizerAnalytics(req.user._id);
    res.json({ success: true, analytics });
  })
);

export default router;
