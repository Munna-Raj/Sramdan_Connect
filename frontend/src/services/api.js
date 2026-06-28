import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Users
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  suspend: (id) => api.put(`/users/${id}/suspend`),
  unsuspend: (id) => api.put(`/users/${id}/unsuspend`),
};

// Campaigns
export const campaignAPI = {
  getAll: (params) => api.get('/campaigns', { params }),
  getById: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  delete: (id) => api.delete(`/campaigns/${id}`),
  approve: (id) => api.put(`/campaigns/${id}/approve`),
  reject: (id, reason) => api.put(`/campaigns/${id}/reject`, { reason }),
  addUpdate: (id, message) => api.post(`/campaigns/${id}/updates`, { message }),
  complete: (id) => api.put(`/campaigns/${id}/complete`),
  markAttendance: (campaignId, userId) => api.put(`/campaigns/${campaignId}/attendance/${userId}`),
  getOrganizerDashboard: () => api.get('/campaigns/organizer/dashboard'),
};

// Participation
export const participationAPI = {
  join: (campaignId) => api.post('/participation/join', { campaignId }),
  leave: (campaignId) => api.post('/participation/leave', { campaignId }),
  getMy: () => api.get('/participation/my'),
  getHistory: () => api.get('/participation/history'),
  getVolunteers: (campaignId) => api.get(`/participation/campaign/${campaignId}`),
  getDashboard: () => api.get('/participation/dashboard'),
};

// Donations
export const donationAPI = {
  create: (data) => api.post('/donations', data),
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  getDashboard: () => api.get('/donations/dashboard/me'),
  getReports: () => api.get('/donations/reports'),
  getPaymentGateways: () => api.get('/donations/payment-gateways'),
};

// Notifications
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
};

// Certificates
export const certificateAPI = {
  getAll: (params) => api.get('/certificates', { params }),
  getById: (id) => api.get(`/certificates/${id}`),
  verify: (certificateNumber) => api.get(`/certificates/verify/${certificateNumber}`),
};

// Categories
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Stats & Admin
export const statsAPI = {
  getPublic: () => api.get('/stats/public'),
  getAdminDashboard: () => api.get('/admin/dashboard'),
  getAdminReports: () => api.get('/admin/reports'),
  getOrganizerAnalytics: () => api.get('/organizer/analytics'),
};
