export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-NP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    ongoing: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    completed: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };
  return colors[status] || colors.pending;
};

export const getRoleDashboardPath = (role) => {
  const paths = {
    admin: '/dashboard/admin',
    organizer: '/dashboard/organizer',
    volunteer: '/dashboard/volunteer',
    donor: '/dashboard/donor',
  };
  return paths[role] || '/';
};

export const NEPAL_PROVINCES = [
  'Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim',
];

export const BADGE_COLORS = {
  'First Volunteer': 'bg-blue-500',
  'Active Volunteer': 'bg-green-500',
  'Top Contributor': 'bg-yellow-500',
  'Community Hero': 'bg-purple-500',
};
