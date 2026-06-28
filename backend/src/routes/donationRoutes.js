import express from 'express';
import {
  createDonation,
  getDonations,
  getDonation,
  getDonorDashboard,
  getPaymentGateways,
  getDonationReports,
} from '../controllers/donationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { donationValidation, validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/payment-gateways', getPaymentGateways);

router.use(protect);

router.post('/', authorize('donor', 'volunteer', 'organizer', 'admin'), donationValidation, validate, createDonation);
router.get('/dashboard/me', authorize('donor'), getDonorDashboard);
router.get('/reports', authorize('admin'), getDonationReports);
router.get('/', getDonations);
router.get('/:id', getDonation);

export default router;
