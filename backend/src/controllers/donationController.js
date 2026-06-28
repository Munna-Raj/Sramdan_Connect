import Donation from '../models/Donation.js';
import Campaign from '../models/Campaign.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { createNotification } from '../services/notificationService.js';
import { awardDonorBadge } from '../services/badgeService.js';

// Payment gateway architecture placeholder
const PAYMENT_GATEWAYS = {
  esewa: { name: 'eSewa', enabled: false, endpoint: '/api/payments/esewa' },
  khalti: { name: 'Khalti', enabled: false, endpoint: '/api/payments/khalti' },
  stripe: { name: 'Stripe', enabled: false, endpoint: '/api/payments/stripe' },
};

// @desc    Create donation
// @route   POST /api/donations
export const createDonation = asyncHandler(async (req, res) => {
  const { type, campaign, amount, message, materialName, quantity, materialDescription, paymentMethod } =
    req.body;

  const campaignDoc = await Campaign.findById(campaign);
  if (!campaignDoc) throw new AppError('Campaign not found', 404);

  if (['cancelled'].includes(campaignDoc.status)) {
    throw new AppError('Cannot donate to cancelled campaigns', 400);
  }

  const donationData = {
    type,
    donor: req.user._id,
    campaign,
    paymentMethod: paymentMethod || 'manual',
    paymentStatus: 'completed', // Manual donations marked complete; gateways would set pending
  };

  if (type === 'monetary') {
    donationData.amount = amount;
    donationData.message = message || '';
  } else {
    donationData.materialName = materialName;
    donationData.quantity = quantity;
    donationData.materialDescription = materialDescription || '';
  }

  const donation = await Donation.create(donationData);

  await createNotification({
    userId: campaignDoc.organizer,
    type: 'donation_received',
    title: 'New Donation Received',
    message:
      type === 'monetary'
        ? `${req.user.fullName} donated NPR ${amount} to "${campaignDoc.title}"`
        : `${req.user.fullName} donated ${quantity} ${materialName} to "${campaignDoc.title}"`,
    relatedId: donation._id,
    relatedModel: 'Donation',
  });

  const donorDonationCount = await Donation.countDocuments({ donor: req.user._id });
  await awardDonorBadge(req.user._id, donorDonationCount);

  const populated = await Donation.findById(donation._id)
    .populate('campaign', 'title')
    .populate('donor', 'fullName email');

  res.status(201).json({ success: true, donation: populated });
});

// @desc    Get donations
// @route   GET /api/donations
export const getDonations = asyncHandler(async (req, res) => {
  const { campaign, donor, type, page = 1, limit = 10 } = req.query;
  const query = {};

  if (campaign) query.campaign = campaign;
  if (donor) query.donor = donor;
  if (type) query.type = type;

  // Donors see only their donations unless admin/organizer
  if (req.user.role === 'donor') {
    query.donor = req.user._id;
  } else if (req.user.role === 'organizer') {
    const campaigns = await Campaign.find({ organizer: req.user._id }).select('_id');
    query.campaign = { $in: campaigns.map((c) => c._id) };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [donations, total] = await Promise.all([
    Donation.find(query)
      .populate('campaign', 'title status')
      .populate('donor', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Donation.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: donations.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    donations,
  });
});

// @desc    Get single donation
// @route   GET /api/donations/:id
export const getDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id)
    .populate('campaign', 'title date district organizer')
    .populate('donor', 'fullName email phone');

  if (!donation) throw new AppError('Donation not found', 404);

  res.json({ success: true, donation });
});

// @desc    Donor dashboard
// @route   GET /api/donations/dashboard/me
export const getDonorDashboard = asyncHandler(async (req, res) => {
  const donorId = req.user._id;

  const [donations, stats] = await Promise.all([
    Donation.find({ donor: donorId })
      .populate('campaign', 'title status banner district')
      .sort({ createdAt: -1 }),
    Donation.aggregate([
      { $match: { donor: donorId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalAmount: { $sum: { $cond: [{ $eq: ['$type', 'monetary'] }, '$amount', 0] } },
        },
      },
    ]),
  ]);

  const monetary = stats.find((s) => s._id === 'monetary') || { count: 0, totalAmount: 0 };
  const material = stats.find((s) => s._id === 'material') || { count: 0 };

  res.json({
    success: true,
    donations,
    totalContributions: {
      monetaryTotal: monetary.totalAmount,
      monetaryCount: monetary.count,
      materialCount: material.count,
      totalDonations: donations.length,
    },
  });
});

// @desc    Get payment gateway info (future integration)
// @route   GET /api/donations/payment-gateways
export const getPaymentGateways = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    gateways: PAYMENT_GATEWAYS,
    message: 'Payment gateway integration ready for future implementation',
  });
});

// @desc    Donation reports (Admin)
// @route   GET /api/donations/reports
export const getDonationReports = asyncHandler(async (req, res) => {
  const reports = await Donation.aggregate([
    {
      $group: {
        _id: { type: '$type', month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } } },
        count: { $sum: 1 },
        totalAmount: { $sum: { $cond: [{ $eq: ['$type', 'monetary'] }, '$amount', 0] } },
      },
    },
    { $sort: { '_id.month': -1 } },
  ]);

  res.json({ success: true, reports });
});
