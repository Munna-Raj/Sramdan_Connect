import Certificate from '../models/Certificate.js';
import Participation from '../models/Participation.js';
import User from '../models/User.js';
import Campaign from '../models/Campaign.js';
import { generateCertificateNumber } from '../utils/certificateUtils.js';
import { createNotification } from './notificationService.js';

export const generateCertificatesForCampaign = async (campaignId) => {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) return [];

  const participations = await Participation.find({
    campaign: campaignId,
    status: { $in: ['joined', 'attended', 'completed'] },
  }).populate('user');

  const certificates = [];

  for (const participation of participations) {
    const existing = await Certificate.findOne({
      volunteer: participation.user._id,
      campaign: campaignId,
    });

    if (existing) {
      certificates.push(existing);
      continue;
    }

    participation.status = 'completed';
    await participation.save();

    const certificate = await Certificate.create({
      volunteer: participation.user._id,
      campaign: campaignId,
      volunteerName: participation.user.fullName,
      campaignName: campaign.title,
      completionDate: new Date(),
      certificateNumber: generateCertificateNumber(),
    });

    await createNotification({
      userId: participation.user._id,
      type: 'campaign_completion',
      title: 'Certificate Available',
      message: `Your certificate for "${campaign.title}" is ready to download.`,
      relatedId: certificate._id,
      relatedModel: 'Campaign',
    });

    certificates.push(certificate);
  }

  return certificates;
};

export const verifyCertificate = async (certificateNumber) => {
  const certificate = await Certificate.findOne({ certificateNumber })
    .populate('volunteer', 'fullName email')
    .populate('campaign', 'title date district');

  if (!certificate) {
    return { valid: false, message: 'Certificate not found' };
  }

  return {
    valid: certificate.isVerified,
    certificate,
  };
};
