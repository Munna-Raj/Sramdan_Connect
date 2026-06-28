import express from 'express';
import {
  createCampaign,
  getCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  approveCampaign,
  rejectCampaign,
  addCampaignUpdate,
  uploadCampaignPhotos,
  completeCampaign,
  markAttendance,
  getOrganizerDashboard,
} from '../controllers/campaignController.js';
import { protect, authorize } from '../middleware/auth.js';
import { campaignValidation, validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getCampaigns);
router.get('/organizer/dashboard', protect, authorize('organizer', 'admin'), getOrganizerDashboard);
router.get('/:id', getCampaign);

router.use(protect);

router.post('/', authorize('organizer', 'admin'), upload.single('banner'), campaignValidation, validate, createCampaign);
router.put('/:id', authorize('organizer', 'admin'), upload.single('banner'), campaignValidation, validate, updateCampaign);
router.delete('/:id', authorize('organizer', 'admin'), deleteCampaign);
router.put('/:id/approve', authorize('admin'), approveCampaign);
router.put('/:id/reject', authorize('admin'), rejectCampaign);
router.post('/:id/updates', authorize('organizer'), addCampaignUpdate);
router.post('/:id/photos', authorize('organizer'), upload.array('photos', 5), uploadCampaignPhotos);
router.put('/:id/complete', authorize('organizer', 'admin'), completeCampaign);
router.put('/:id/attendance/:userId', authorize('organizer'), markAttendance);

export default router;
