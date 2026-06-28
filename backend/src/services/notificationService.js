import Notification from '../models/Notification.js';

export const createNotification = async ({
  userId,
  type,
  title,
  message,
  relatedId,
  relatedModel,
}) => {
  return Notification.create({
    user: userId,
    type,
    title,
    message,
    relatedId,
    relatedModel,
  });
};

export const createBulkNotifications = async (notifications) => {
  return Notification.insertMany(notifications);
};
