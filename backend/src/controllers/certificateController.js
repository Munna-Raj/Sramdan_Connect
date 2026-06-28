import Certificate from '../models/Certificate.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { verifyCertificate } from '../services/certificateService.js';

// @desc    Get certificates
// @route   GET /api/certificates
export const getCertificates = asyncHandler(async (req, res) => {
  const query = {};

  if (req.user.role === 'volunteer') {
    query.volunteer = req.user._id;
  } else if (req.query.volunteer) {
    query.volunteer = req.query.volunteer;
  }

  if (req.query.campaign) query.campaign = req.query.campaign;

  const certificates = await Certificate.find(query)
    .populate('volunteer', 'fullName email')
    .populate('campaign', 'title date district')
    .sort({ createdAt: -1 });

  res.json({ success: true, certificates });
});

// @desc    Get single certificate
// @route   GET /api/certificates/:id
export const getCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findById(req.params.id)
    .populate('volunteer', 'fullName email')
    .populate('campaign', 'title date district province');

  if (!certificate) throw new AppError('Certificate not found', 404);

  if (
    req.user.role === 'volunteer' &&
    certificate.volunteer._id.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Not authorized', 403);
  }

  res.json({ success: true, certificate });
});

// @desc    Verify certificate by number
// @route   GET /api/certificates/verify/:certificateNumber
export const verifyCertificateByNumber = asyncHandler(async (req, res) => {
  const result = await verifyCertificate(req.params.certificateNumber);
  res.json({ success: true, ...result });
});
