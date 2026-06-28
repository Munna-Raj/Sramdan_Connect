import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { donationAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { generateDonationReceipt } from '../../utils/pdfGenerator';

const sidebarLinks = [
  { to: '/dashboard/donor', label: 'Overview', icon: '📊' },
  { to: '/dashboard/donor/history', label: 'Donation History', icon: '💝' },
  { to: '/campaigns', label: 'Donate', icon: '🎁' },
  { to: '/profile', label: 'Profile', icon: '⚙️' },
];

export const DonorOverview = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    donationAPI.getDashboard().then(({ data }) => setData(data)).catch(() => {});
  }, []);

  if (!data) return <LoadingSpinner fullScreen />;

  const { totalContributions } = data;

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Donor Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{formatCurrency(totalContributions.monetaryTotal)}</div>
          <div className="text-sm text-gray-500">Total Monetary</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{totalContributions.monetaryCount}</div>
          <div className="text-sm text-gray-500">Money Donations</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{totalContributions.materialCount}</div>
          <div className="text-sm text-gray-500">Material Donations</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{totalContributions.totalDonations}</div>
          <div className="text-sm text-gray-500">Total Contributions</div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-bold mb-4">Recent Donations</h3>
        {data.donations.slice(0, 5).map((d) => (
          <div key={d._id} className="flex justify-between py-3 border-b dark:border-gray-700">
            <div>
              <Link to={`/campaigns/${d.campaign._id}`} className="font-medium hover:text-primary">{d.campaign.title}</Link>
              <p className="text-sm text-gray-500">{d.type === 'monetary' ? formatCurrency(d.amount) : `${d.quantity} ${d.materialName}`}</p>
            </div>
            <span className="text-sm text-gray-500">{formatDate(d.createdAt)}</span>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export const DonorHistory = () => {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    donationAPI.getDashboard().then(({ data }) => setDonations(data.donations));
  }, []);

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Donation History & Receipts</h1>
      <div className="space-y-4">
        {donations.map((d) => (
          <div key={d._id} className="card flex flex-col md:flex-row justify-between gap-4">
            <div>
              <h3 className="font-bold">{d.campaign?.title}</h3>
              <p className="text-sm text-gray-500">Receipt: {d.receiptNumber}</p>
              <p className="text-sm">{d.type === 'monetary' ? formatCurrency(d.amount) : `${d.quantity} × ${d.materialName}`}</p>
              <p className="text-xs text-gray-400">{formatDate(d.createdAt)}</p>
            </div>
            <button onClick={() => generateDonationReceipt(d)} className="btn-primary text-sm self-start">Download Receipt</button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default DonorOverview;
