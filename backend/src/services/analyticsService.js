import User from '../models/User.js';
import Campaign from '../models/Campaign.js';
import Donation from '../models/Donation.js';
import Participation from '../models/Participation.js';

export const getPublicStats = async () => {
  const [totalVolunteers, totalCampaigns, totalDonations, donationSum] = await Promise.all([
    User.countDocuments({ role: 'volunteer' }),
    Campaign.countDocuments({ status: { $in: ['approved', 'ongoing', 'completed'] } }),
    Donation.countDocuments(),
    Donation.aggregate([
      { $match: { type: 'monetary', paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  return {
    totalVolunteers,
    totalCampaigns,
    totalDonations,
    totalDonationAmount: donationSum[0]?.total || 0,
    totalParticipations: await Participation.countDocuments({ status: { $ne: 'left' } }),
  };
};

export const getAdminAnalytics = async () => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [userGrowth, campaignGrowth, donationTrends, participationStats] = await Promise.all([
    User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Campaign.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Donation.aggregate([
      { $match: { type: 'monetary', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Participation.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return { userGrowth, campaignGrowth, donationTrends, participationStats };
};

export const getOrganizerAnalytics = async (organizerId) => {
  const campaigns = await Campaign.find({ organizer: organizerId });
  const campaignIds = campaigns.map((c) => c._id);

  const [donations, participations, campaignStats] = await Promise.all([
    Donation.aggregate([
      { $match: { campaign: { $in: campaignIds }, type: 'monetary' } },
      { $group: { _id: '$campaign', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Participation.aggregate([
      { $match: { campaign: { $in: campaignIds }, status: { $ne: 'left' } } },
      { $group: { _id: '$campaign', count: { $sum: 1 } } },
    ]),
    Campaign.aggregate([
      { $match: { organizer: organizerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  return { donations, participations, campaignStats, totalCampaigns: campaigns.length };
};
