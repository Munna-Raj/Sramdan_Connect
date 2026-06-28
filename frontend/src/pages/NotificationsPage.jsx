import { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { formatDate } from '../utils/helpers';
import LoadingSpinner from '../components/common/LoadingSpinner';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    notificationAPI.getAll().then(({ data }) => {
      setNotifications(data.notifications);
      setLoading(false);
    });
  };

  useEffect(() => { fetch(); }, []);

  const handleMarkRead = async (id) => {
    await notificationAPI.markAsRead(id);
    fetch();
  };

  const handleMarkAll = async () => {
    await notificationAPI.markAllAsRead();
    fetch();
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={handleMarkAll} className="text-sm text-primary hover:underline">Mark all as read</button>
      </div>
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No notifications</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`card cursor-pointer transition-colors ${!n.isRead ? 'border-l-4 border-primary bg-primary/5' : ''}`}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
            >
              <div className="flex justify-between">
                <h3 className="font-medium">{n.title}</h3>
                <span className="text-xs text-gray-500">{formatDate(n.createdAt)}</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
