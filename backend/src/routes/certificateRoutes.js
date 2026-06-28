import express from 'express';
import {
  getCertificates,
  getCertificate,
  verifyCertificateByNumber,
} from '../controllers/certificateController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/verify/:certificateNumber', verifyCertificateByNumber);

router.use(protect);

router.get('/', getCertificates);
router.get('/:id', getCertificate);

export default router;
