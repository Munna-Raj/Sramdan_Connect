import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { statsAPI, userAPI, campaignAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { toast } from 'react-toastify';

const COLORS = ['#16A34A', '#22C55E', '#15803D', '#4ADE80', '#86EFAC'];

const sidebarLinks = [
  { to: '/dashboard/admin', label: 'Overview', icon: '📊' },
  { to: '/dashboard/admin/users', label: 'Users', icon: '👥' },
  { to: '/dashboard/admin/campaigns', label: 'Campaigns', icon: '📋' },
  { to: '/dashboard/admin/categories', label: 'Categories', icon: '🏷️' },
  { to: '/dashboard/admin/reports', label: 'Reports', icon: '📈' },
  { to: '/profile', label: 'Profile', icon: '⚙️' },
];

export const AdminOverview = () => {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    statsAPI.getAdminDashboard().then(({ data }) => setDashboard(data.dashboard)).catch(() => {});
  }, []);

  if (!dashboard) return <LoadingSpinner />;

  const statCards = [
    { label: 'Total Users', value: dashboard.totalUsers, icon: '👥' },
    { label: 'Total Campaigns', value: dashboard.totalCampaigns, icon: '📋' },
    { label: 'Active Campaigns', value: dashboard.activeCampaigns, icon: '🟢' },
    { label: 'Total Donations', value: dashboard.totalDonations, icon: '💝' },
    { label: 'Donation Amount', value: formatCurrency(dashboard.totalDonationAmount), icon: '💰' },
    { label: 'Volunteers', value: dashboard.volunteerCount, icon: '🙋' },
  ];

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="card text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold text-primary">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-bold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dashboard.analytics.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#16A34A" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-bold mb-4">Donation Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dashboard.analytics.donationTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#16A34A" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="font-bold mb-4">Recent Activities</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">New Users</h4>
            {dashboard.recentActivities.recentUsers.map((u) => (
              <div key={u._id} className="text-sm py-1">{u.fullName} <span className="text-gray-400">({u.role})</span></div>
            ))}
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">New Campaigns</h4>
            {dashboard.recentActivities.recentCampaigns.map((c) => (
              <div key={c._id} className="text-sm py-1">{c.title}</div>
            ))}
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-2">Recent Donations</h4>
            {dashboard.recentActivities.recentDonations.map((d) => (
              <div key={d._id} className="text-sm py-1">{d.donor?.fullName} → {d.campaign?.title}</div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    userAPI.getAll({ limit: 50 }).then(({ data }) => setUsers(data.users)).catch(() => {});
  }, []);

  const handleSuspend = async (id) => {
    await userAPI.suspend(id);
    toast.success('User suspended');
    const { data } = await userAPI.getAll({ limit: 50 });
    setUsers(data.users);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    await userAPI.delete(id);
    toast.success('User deleted');
    setUsers(users.filter((u) => u._id !== id));
  };

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Manage Users</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-gray-700">
              <th className="text-left py-3 px-2">Name</th>
              <th className="text-left py-3 px-2">Email</th>
              <th className="text-left py-3 px-2">Role</th>
              <th className="text-left py-3 px-2">Status</th>
              <th className="text-left py-3 px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b dark:border-gray-700">
                <td className="py-3 px-2">{u.fullName}</td>
                <td className="py-3 px-2">{u.email}</td>
                <td className="py-3 px-2 capitalize">{u.role}</td>
                <td className="py-3 px-2">{u.isSuspended ? '🔴 Suspended' : '🟢 Active'}</td>
                <td className="py-3 px-2 space-x-2">
                  {!u.isSuspended && u.role !== 'admin' && (
                    <button onClick={() => handleSuspend(u._id)} className="text-yellow-600 text-xs">Suspend</button>
                  )}
                  {u.role !== 'admin' && (
                    <button onClick={() => handleDelete(u._id)} className="text-red-600 text-xs">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export const AdminCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);

  const fetch = () => campaignAPI.getAll({ limit: 50 }).then(({ data }) => setCampaigns(data.campaigns));
  useEffect(() => { fetch(); }, []);

  const handleApprove = async (id) => {
    await campaignAPI.approve(id);
    toast.success('Campaign approved');
    fetch();
  };

  const handleReject = async (id) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    await campaignAPI.reject(id, reason);
    toast.success('Campaign rejected');
    fetch();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete campaign?')) return;
    await campaignAPI.delete(id);
    toast.success('Deleted');
    fetch();
  };

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Manage Campaigns</h1>
      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c._id} className="card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <Link to={`/campaigns/${c._id}`} className="font-bold hover:text-primary">{c.title}</Link>
              <p className="text-sm text-gray-500">{c.organizer?.fullName} • {formatDate(c.date)}</p>
              <StatusBadge status={c.status} />
            </div>
            <div className="flex gap-2 flex-wrap">
              {c.status === 'pending' && (
                <>
                  <button onClick={() => handleApprove(c._id)} className="btn-primary text-sm py-1 px-3">Approve</button>
                  <button onClick={() => handleReject(c._id)} className="btn-danger text-sm py-1 px-3">Reject</button>
                </>
              )}
              <button onClick={() => handleDelete(c._id)} className="btn-danger text-sm py-1 px-3">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const fetch = () => statsAPI.getAdminDashboard().catch(() => {});
  useEffect(() => {
    import('../../services/api').then(({ categoryAPI }) => {
      categoryAPI.getAll().then(({ data }) => setCategories(data.categories));
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const { categoryAPI } = await import('../../services/api');
    await categoryAPI.create({ name, description: desc });
    toast.success('Category created');
    setName('');
    setDesc('');
    const { data } = await categoryAPI.getAll();
    setCategories(data.categories);
  };

  const handleDelete = async (id) => {
    const { categoryAPI } = await import('../../services/api');
    await categoryAPI.delete(id);
    toast.success('Category removed');
    const { data } = await categoryAPI.getAll();
    setCategories(data.categories);
  };

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Manage Categories</h1>
      <form onSubmit={handleCreate} className="card mb-6 flex flex-col md:flex-row gap-4">
        <input className="input-field" placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input-field" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <button type="submit" className="btn-primary whitespace-nowrap">Add Category</button>
      </form>
      <div className="grid md:grid-cols-2 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="card flex justify-between items-center">
            <div><h3 className="font-bold">{c.name}</h3><p className="text-sm text-gray-500">{c.description}</p></div>
            <button onClick={() => handleDelete(c._id)} className="text-red-500 text-sm">Delete</button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export const AdminReports = () => {
  const [reports, setReports] = useState(null);

  useEffect(() => {
    statsAPI.getAdminReports().then(({ data }) => setReports(data.reports)).catch(() => {});
  }, []);

  if (!reports) return <DashboardLayout sidebarLinks={sidebarLinks}><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Reports</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-bold mb-4">Users by Role</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={reports.usersByRole.map((r) => ({ name: r._id, value: r.count }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {reports.usersByRole.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-bold mb-4">Campaigns by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={reports.campaignsByStatus.map((r) => ({ name: r._id, count: r.count }))}>
              <XAxis dataKey="name" />
              <YAxis />
              <Bar dataKey="count" fill="#16A34A" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-bold mb-4">Donations by Type</h3>
          <ul className="space-y-2">
            {reports.donationsByType.map((d) => (
              <li key={d._id} className="flex justify-between text-sm">
                <span className="capitalize">{d._id}</span>
                <span>{d.count} ({d._id === 'monetary' ? formatCurrency(d.total) : 'items'})</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminOverview;
