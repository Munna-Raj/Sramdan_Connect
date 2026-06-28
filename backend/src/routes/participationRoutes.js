import express from 'express';
import {
  joinCampaign,
  leaveCampaign,
  getMyParticipations,
  getParticipationHistory,
  getCampaignVolunteers,
  getVolunteerDashboard,
} from '../controllers/participationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/join', authorize('volunteer'), joinCampaign);
router.post('/leave', authorize('volunteer'), leaveCampaign);
router.get('/my', authorize('volunteer'), getMyParticipations);
router.get('/history', authorize('volunteer'), getParticipationHistory);
router.get('/dashboard', authorize('volunteer'), getVolunteerDashboard);
router.get('/campaign/:campaignId', getCampaignVolunteers);

export default router;
