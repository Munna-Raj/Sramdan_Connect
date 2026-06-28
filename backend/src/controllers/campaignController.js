import Campaign from '../models/Campaign.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import Donation from '../models/Donation.js';
import Participation from '../models/Participation.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { createNotification } from '../services/notificationService.js';
import { generateCertificatesForCampaign } from '../services/certificateService.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

const ensureActiveCategory = async (categoryId) => {
  const category = await Category.findOne({ _id: categoryId, isActive: true });
  if (!category) {
    throw new AppError('Selected category is not available', 400);
  }
  return category;
};

// @desc    Create campaign
// @route   POST /api/campaigns
export const createCampaign = asyncHandler(async (req, res) => {
  const data = { ...req.body, organizer: req.user._id };
  await ensureActiveCategory(data.category);
  data.location = {
    type: 'Point',
    coordinates: [parseFloat(data.longitude), parseFloat(data.latitude)],
  };

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'campaigns');
    data.banner = result.secure_url;
  }

  const campaign = await Campaign.create(data);

  // Notify admins
  const admins = await User.find({ role: 'admin' });
  for (const admin of admins) {
    await createNotification({
      userId: admin._id,
      type: 'general',
      title: 'New Campaign Pending',
      message: `"${campaign.title}" is awaiting approval.`,
      relatedId: campaign._id,
      relatedModel: 'Campaign',
    });
  }

  const populated = await Campaign.findById(campaign._id)
    .populate('category', 'name')
    .populate('organizer', 'fullName email');

  res.status(201).json({ success: true, campaign: populated });
});

// @desc    Get all campaigns with search/filter
// @route   GET /api/campaigns
export const getCampaigns = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    status,
    district,
    province,
    organizer,
    sort = '-createdAt',
    page = 1,
    limit = 12,
    lat,
    lng,
    radius = 50, // km
    featured,
  } = req.query;

  const query = {};

  // Public users see approved/ongoing/completed; organizers see own pending too
  if (req.user?.role === 'admin') {
    if (status) query.status = status;
  } else if (req.user?.role === 'organizer') {
    query.$or = [
      { status: { $in: ['approved', 'ongoing', 'completed'] } },
      { organizer: req.user._id },
    ];
    if (status) {
      delete query.$or;
      query.status = status;
      if (status === 'pending') query.organizer = req.user._id;
    }
  } else {
    query.status = status || { $in: ['approved', 'ongoing', 'completed'] };
  }

  if (category) query.category = category;
  if (district) query.district = { $regex: district, $options: 'i' };
  if (province) query.province = { $regex: province, $options: 'i' };
  if (organizer) query.organizer = organizer;

  if (search) {
    const organizers = await User.find({
      fullName: { $regex: search, $options: 'i' },
      role: 'organizer',
    }).select('_id');
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { organizer: { $in: organizers.map((o) => o._id) } },
    ];
  }

  if (featured === 'true') {
    query.status = { $in: ['approved', 'ongoing'] };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  let campaigns;
  let total;

  // Nearby search using geospatial query
  if (lat && lng) {
    const geoQuery = {
      ...query,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseFloat(radius) * 1000,
        },
      },
    };
    campaigns = await Campaign.find(geoQuery)
      .populate('category', 'name')
      .populate('organizer', 'fullName email avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    total = campaigns.length;
  } else {
    [campaigns, total] = await Promise.all([
      Campaign.find(query)
        .populate('category', 'name')
        .populate('organizer', 'fullName email avatar')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Campaign.countDocuments(query),
    ]);
  }

  res.json({
    success: true,
    count: campaigns.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    campaigns,
  });
});

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
export const getCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id)
    .populate('category', 'name description')
    .populate('organizer', 'fullName email phone avatar');

  if (!campaign) throw new AppError('Campaign not found', 404);

  const [volunteerCount, donations, participations] = await Promise.all([
    Participation.countDocuments({ campaign: campaign._id, status: { $ne: 'left' } }),
    Donation.find({ campaign: campaign._id }).populate('donor', 'fullName'),
    Participation.find({ campaign: campaign._id, status: { $ne: 'left' } })
      .populate('user', 'fullName email avatar')
      .limit(20),
  ]);

  res.json({
    success: true,
    campaign,
    volunteerCount,
    donations,
    volunteers: participations.map((p) => p.user),
  });
});

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
export const updateCampaign = asyncHandler(async (req, res) => {
  let campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (
    campaign.organizer.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('Not authorized to update this campaign', 403);
  }

  const updates = { ...req.body };
  if (updates.category) {
    await ensureActiveCategory(updates.category);
  }
  if (updates.latitude && updates.longitude) {
    updates.location = {
      type: 'Point',
      coordinates: [parseFloat(updates.longitude), parseFloat(updates.latitude)],
    };
  }

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'campaigns');
    updates.banner = result.secure_url;
  }

  // Non-admin organizers can't change status directly except via specific actions
  if (req.user.role !== 'admin') {
    delete updates.status;
  }

  campaign = await Campaign.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('category', 'name')
    .populate('organizer', 'fullName email');

  res.json({ success: true, campaign });
});

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
export const deleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (
    campaign.organizer.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('Not authorized', 403);
  }

  await campaign.deleteOne();
  res.json({ success: true, message: 'Campaign deleted' });
});

// @desc    Approve campaign (Admin)
// @route   PUT /api/campaigns/:id/approve
export const approveCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  campaign.status = 'approved';
  campaign.rejectionReason = '';
  await campaign.save();

  await createNotification({
    userId: campaign.organizer,
    type: 'campaign_approval',
    title: 'Campaign Approved',
    message: `Your campaign "${campaign.title}" has been approved!`,
    relatedId: campaign._id,
    relatedModel: 'Campaign',
  });

  res.json({ success: true, campaign });
});

// @desc    Reject campaign (Admin)
// @route   PUT /api/campaigns/:id/reject
export const rejectCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  campaign.status = 'cancelled';
  campaign.rejectionReason = req.body.reason || 'Does not meet guidelines';
  await campaign.save();

  await createNotification({
    userId: campaign.organizer,
    type: 'campaign_rejection',
    title: 'Campaign Rejected',
    message: `Your campaign "${campaign.title}" was rejected. Reason: ${campaign.rejectionReason}`,
    relatedId: campaign._id,
    relatedModel: 'Campaign',
  });

  res.json({ success: true, campaign });
});

// @desc    Add campaign update
// @route   POST /api/campaigns/:id/updates
export const addCampaignUpdate = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (campaign.organizer.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  campaign.updates.push({ message: req.body.message });
  await campaign.save();

  const participations = await Participation.find({
    campaign: campaign._id,
    status: { $ne: 'left' },
  });

  for (const p of participations) {
    await createNotification({
      userId: p.user,
      type: 'campaign_update',
      title: 'Campaign Update',
      message: `Update on "${campaign.title}": ${req.body.message}`,
      relatedId: campaign._id,
      relatedModel: 'Campaign',
    });
  }

  res.json({ success: true, campaign });
});

// @desc    Upload campaign photos
// @route   POST /api/campaigns/:id/photos
export const uploadCampaignPhotos = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (campaign.organizer.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  if (!req.files?.length) throw new AppError('No files uploaded', 400);

  const urls = [];
  for (const file of req.files) {
    const result = await uploadToCloudinary(file.buffer, 'campaigns/photos');
    urls.push(result.secure_url);
  }

  campaign.photos.push(...urls);
  await campaign.save();

  res.json({ success: true, photos: campaign.photos });
});

// @desc    Mark campaign as completed
// @route   PUT /api/campaigns/:id/complete
export const completeCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (
    campaign.organizer.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('Not authorized', 403);
  }

  campaign.status = 'completed';
  await campaign.save();

  await generateCertificatesForCampaign(campaign._id);

  const participations = await Participation.find({
    campaign: campaign._id,
    status: { $ne: 'left' },
  });

  for (const p of participations) {
    await createNotification({
      userId: p.user,
      type: 'campaign_completion',
      title: 'Campaign Completed',
      message: `"${campaign.title}" has been completed. Check your certificates!`,
      relatedId: campaign._id,
      relatedModel: 'Campaign',
    });
  }

  res.json({ success: true, campaign });
});

// @desc    Mark attendance
// @route   PUT /api/campaigns/:id/attendance/:userId
export const markAttendance = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (campaign.organizer.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  const participation = await Participation.findOne({
    campaign: req.params.id,
    user: req.params.userId,
    status: { $ne: 'left' },
  });

  if (!participation) throw new AppError('Participation not found', 404);

  participation.attendanceMarked = true;
  participation.attendanceDate = new Date();
  participation.status = 'attended';
  await participation.save();

  res.json({ success: true, participation });
});

// @desc    Get organizer dashboard stats
// @route   GET /api/campaigns/organizer/dashboard
export const getOrganizerDashboard = asyncHandler(async (req, res) => {
  const organizerId = req.user._id;

  const [myCampaigns, upcoming, donations, volunteerStats] = await Promise.all([
    Campaign.find({ organizer: organizerId }).sort({ createdAt: -1 }),
    Campaign.find({
      organizer: organizerId,
      date: { $gte: new Date() },
      status: { $in: ['approved', 'ongoing'] },
    }).sort({ date: 1 }),
    Donation.aggregate([
      {
        $lookup: {
          from: 'campaigns',
          localField: 'campaign',
          foreignField: '_id',
          as: 'camp',
        },
      },
      { $unwind: '$camp' },
      { $match: { 'camp.organizer': organizerId } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: { $cond: [{ $eq: ['$type', 'monetary'] }, '$amount', 0] } },
          totalDonations: { $sum: 1 },
        },
      },
    ]),
    Participation.aggregate([
      {
        $lookup: {
          from: 'campaigns',
          localField: 'campaign',
          foreignField: '_id',
          as: 'camp',
        },
      },
      { $unwind: '$camp' },
      { $match: { 'camp.organizer': organizerId, status: { $ne: 'left' } } },
      { $group: { _id: '$camp._id', count: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    success: true,
    myCampaigns,
    upcoming,
    donationsReceived: donations[0] || { totalAmount: 0, totalDonations: 0 },
    volunteerStats,
  });
});
