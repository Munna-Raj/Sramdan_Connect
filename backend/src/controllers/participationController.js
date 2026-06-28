import Participation from '../models/Participation.js';
import Campaign from '../models/Campaign.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { createNotification } from '../services/notificationService.js';
import { checkAndAwardBadges } from '../services/badgeService.js';

// @desc    Join campaign
// @route   POST /api/participation/join
export const joinCampaign = asyncHandler(async (req, res) => {
  const { campaignId } = req.body;

  const campaign = await Campaign.findById(campaignId);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (['completed', 'cancelled'].includes(campaign.status)) {
    throw new AppError('Cannot join completed or cancelled campaigns', 400);
  }

  if (!['approved', 'ongoing'].includes(campaign.status)) {
    throw new AppError('Campaign is not open for volunteers yet', 400);
  }

  const existing = await Participation.findOne({
    user: req.user._id,
    campaign: campaignId,
    status: { $ne: 'left' },
  });

  if (existing) {
    throw new AppError('You have already joined this campaign', 400);
  }

  if (campaign.currentVolunteers >= campaign.requiredVolunteers) {
    throw new AppError('Campaign has reached maximum volunteers', 400);
  }

  const participation = await Participation.create({
    user: req.user._id,
    campaign: campaignId,
  });

  campaign.currentVolunteers += 1;
  if (campaign.status === 'approved') campaign.status = 'ongoing';
  await campaign.save();

  await createNotification({
    userId: campaign.organizer,
    type: 'volunteer_joined',
    title: 'New Volunteer',
    message: `${req.user.fullName} joined "${campaign.title}"`,
    relatedId: participation._id,
    relatedModel: 'Participation',
  });

  const newBadges = await checkAndAwardBadges(req.user._id);

  const populated = await Participation.findById(participation._id)
    .populate('campaign', 'title date status')
    .populate('user', 'fullName email');

  res.status(201).json({ success: true, participation: populated, newBadges });
});

// @desc    Leave campaign
// @route   POST /api/participation/leave
export const leaveCampaign = asyncHandler(async (req, res) => {
  const { campaignId } = req.body;

  const participation = await Participation.findOne({
    user: req.user._id,
    campaign: campaignId,
    status: { $ne: 'left' },
  });

  if (!participation) throw new AppError('You are not part of this campaign', 404);

  const campaign = await Campaign.findById(campaignId);
  if (campaign?.status === 'completed') {
    throw new AppError('Cannot leave a completed campaign', 400);
  }

  participation.status = 'left';
  await participation.save();

  if (campaign && campaign.currentVolunteers > 0) {
    campaign.currentVolunteers -= 1;
    await campaign.save();
  }

  res.json({ success: true, message: 'Left campaign successfully' });
});

// @desc    Get my participations
// @route   GET /api/participation/my
export const getMyParticipations = asyncHandler(async (req, res) => {
  const participations = await Participation.find({
    user: req.user._id,
    status: { $ne: 'left' },
  })
    .populate({
      path: 'campaign',
      populate: [{ path: 'category', select: 'name' }, { path: 'organizer', select: 'fullName' }],
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, participations });
});

// @desc    Get participation history
// @route   GET /api/participation/history
export const getParticipationHistory = asyncHandler(async (req, res) => {
  const participations = await Participation.find({ user: req.user._id })
    .populate('campaign', 'title date district status banner')
    .sort({ createdAt: -1 });

  res.json({ success: true, participations });
});

// @desc    Get campaign volunteers
// @route   GET /api/participation/campaign/:campaignId
export const getCampaignVolunteers = asyncHandler(async (req, res) => {
  const volunteers = await Participation.find({
    campaign: req.params.campaignId,
    status: { $ne: 'left' },
  }).populate('user', 'fullName email phone avatar badges');

  res.json({ success: true, volunteers });
});

// @desc    Volunteer dashboard
// @route   GET /api/participation/dashboard
export const getVolunteerDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [joined, upcoming, history, badges] = await Promise.all([
    Participation.find({ user: userId, status: { $ne: 'left' } })
      .populate('campaign', 'title date status banner district')
      .sort({ createdAt: -1 }),
    Participation.find({ user: userId, status: { $in: ['joined', 'attended'] } })
      .populate({
        path: 'campaign',
        match: { date: { $gte: new Date() }, status: { $in: ['approved', 'ongoing'] } },
      })
      .sort({ createdAt: -1 }),
    Participation.find({ user: userId, status: 'completed' }).populate(
      'campaign',
      'title date district'
    ),
    req.user.badges,
  ]);

  const filteredUpcoming = upcoming.filter((p) => p.campaign);

  res.json({
    success: true,
    joinedCampaigns: joined,
    upcomingActivities: filteredUpcoming,
    participationHistory: history,
    badges,
  });
});
