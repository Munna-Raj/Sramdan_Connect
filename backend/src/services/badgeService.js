import Participation from '../models/Participation.js';
import User from '../models/User.js';

const BADGE_RULES = {
  'First Volunteer': async (userId) => {
    const count = await Participation.countDocuments({ user: userId, status: { $ne: 'left' } });
    return count >= 1;
  },
  'Active Volunteer': async (userId) => {
    const count = await Participation.countDocuments({
      user: userId,
      status: { $in: ['attended', 'completed'] },
    });
    return count >= 3;
  },
  'Top Contributor': async (userId) => {
    const count = await Participation.countDocuments({ user: userId, status: 'completed' });
    return count >= 5;
  },
  'Community Hero': async (userId) => {
    const count = await Participation.countDocuments({ user: userId, status: 'completed' });
    return count >= 10;
  },
};

export const checkAndAwardBadges = async (userId) => {
  const user = await User.findById(userId);
  if (!user) return;

  const newBadges = [];
  for (const [badge, checkFn] of Object.entries(BADGE_RULES)) {
    if (!user.badges.includes(badge) && (await checkFn(userId))) {
      newBadges.push(badge);
    }
  }

  if (newBadges.length > 0) {
    user.badges.push(...newBadges);
    await user.save();
  }

  return newBadges;
};

export const awardDonorBadge = async (userId, totalDonations) => {
  const user = await User.findById(userId);
  if (!user) return;

  if (totalDonations >= 3 && !user.badges.includes('Top Contributor')) {
    user.badges.push('Top Contributor');
    await user.save();
  }
};
