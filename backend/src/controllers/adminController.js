import User from '../models/User.js';
import Campaign from '../models/Campaign.js';
import Donation from '../models/Donation.js';
import Participation from '../models/Participation.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/errorHandler.js';
import { getAdminAnalytics, getPublicStats } from '../services/analyticsService.js';

// @desc    Public stats for homepage
// @route   GET /api/stats/public
export const getStats = asyncHandler(async (_req, res) => {
  const stats = await getPublicStats();
  res.json({ success: true, stats });
});

// @desc    Admin dashboard
// @route   GET /api/admin/dashboard
export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalCampaigns,
    totalDonations,
    activeCampaigns,
    volunteerCount,
    pendingCampaigns,
    analytics,
    recentActivities,
  ] = await Promise.all([
    User.countDocuments(),
    Campaign.countDocuments(),
    Donation.countDocuments(),
    Campaign.countDocuments({ status: { $in: ['approved', 'ongoing'] } }),
    User.countDocuments({ role: 'volunteer' }),
    Campaign.countDocuments({ status: 'pending' }),
    getAdminAnalytics(),
    getRecentActivities(),
  ]);

  const donationSum = await Donation.aggregate([
    { $match: { type: 'monetary' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  res.json({
    success: true,
    dashboard: {
      totalUsers,
      totalCampaigns,
      totalDonations,
      totalDonationAmount: donationSum[0]?.total || 0,
      activeCampaigns,
      volunteerCount,
      pendingCampaigns,
      analytics,
      recentActivities,
    },
  });
});

async function getRecentActivities() {
  const [recentUsers, recentCampaigns, recentDonations] = await Promise.all([
    User.find().select('fullName role createdAt').sort({ createdAt: -1 }).limit(5),
    Campaign.find().select('title status createdAt').sort({ createdAt: -1 }).limit(5),
    Donation.find()
      .populate('donor', 'fullName')
      .populate('campaign', 'title')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  return { recentUsers, recentCampaigns, recentDonations };
}

// @desc    Admin reports
// @route   GET /api/admin/reports
export const getAdminReports = asyncHandler(async (_req, res) => {
  const [usersByRole, campaignsByStatus, donationsByType] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Campaign.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Donation.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 }, total: { $sum: '$amount' } } },
    ]),
  ]);

  res.json({
    success: true,
    reports: { usersByRole, campaignsByStatus, donationsByType },
  });
});
