import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { participationAPI, certificateAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, BADGE_COLORS } from '../../utils/helpers';
import { generateCertificatePDF } from '../../utils/pdfGenerator';

const sidebarLinks = [
  { to: '/dashboard/volunteer', label: 'Overview', icon: '📊' },
  { to: '/dashboard/volunteer/campaigns', label: 'My Campaigns', icon: '📋' },
  { to: '/dashboard/volunteer/certificates', label: 'Certificates', icon: '🏆' },
  { to: '/dashboard/volunteer/history', label: 'History', icon: '📜' },
  { to: '/profile', label: 'Profile', icon: '⚙️' },
];

export const VolunteerOverview = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    participationAPI.getDashboard().then(({ data }) => setData(data)).catch(() => {});
  }, []);

  if (!data) return <LoadingSpinner fullScreen />;

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Volunteer Dashboard</h1>

      {data.badges?.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-bold mb-3">Your Badges</h3>
          <div className="flex flex-wrap gap-2">
            {data.badges.map((badge) => (
              <span key={badge} className={`badge text-white ${BADGE_COLORS[badge] || 'bg-primary'}`}>{badge}</span>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.joinedCampaigns.length}</div>
          <div className="text-sm text-gray-500">Joined Campaigns</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.upcomingActivities.length}</div>
          <div className="text-sm text-gray-500">Upcoming Activities</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.participationHistory.length}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-bold mb-4">Upcoming Activities</h3>
        {data.upcomingActivities.length === 0 ? (
          <p className="text-gray-500">No upcoming activities. <Link to="/campaigns" className="text-primary">Browse campaigns</Link></p>
        ) : (
          data.upcomingActivities.map((p) => (
            <Link key={p._id} to={`/campaigns/${p.campaign._id}`} className="block py-3 border-b dark:border-gray-700 hover:text-primary">
              {p.campaign.title} — {formatDate(p.campaign.date)}
            </Link>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export const VolunteerCampaigns = () => {
  const [participations, setParticipations] = useState([]);

  useEffect(() => {
    participationAPI.getMy().then(({ data }) => setParticipations(data.participations));
  }, []);

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Joined Campaigns</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {participations.map((p) => (
          <Link key={p._id} to={`/campaigns/${p.campaign._id}`} className="card hover:border-primary border-2 border-transparent transition-colors">
            <h3 className="font-bold">{p.campaign.title}</h3>
            <p className="text-sm text-gray-500">{formatDate(p.campaign.date)} • {p.campaign.district}</p>
            <span className="badge bg-primary/10 text-primary capitalize mt-2">{p.status}</span>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
};

export const VolunteerCertificates = () => {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    certificateAPI.getAll().then(({ data }) => setCertificates(data.certificates));
  }, []);

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">My Certificates</h1>
      {certificates.length === 0 ? (
        <p className="text-gray-500">Complete campaigns to earn certificates.</p>
      ) : (
        <div className="space-y-4">
          {certificates.map((cert) => (
            <div key={cert._id} className="card flex justify-between items-center">
              <div>
                <h3 className="font-bold">{cert.campaignName}</h3>
                <p className="text-sm text-gray-500">{cert.certificateNumber} • {formatDate(cert.completionDate)}</p>
              </div>
              <button onClick={() => generateCertificatePDF(cert)} className="btn-primary text-sm">Download PDF</button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const VolunteerHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    participationAPI.getHistory().then(({ data }) => setHistory(data.participations));
  }, []);

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Participation History</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-gray-700">
              <th className="text-left py-3">Campaign</th>
              <th className="text-left py-3">Date</th>
              <th className="text-left py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {history.map((p) => (
              <tr key={p._id} className="border-b dark:border-gray-700">
                <td className="py-3">{p.campaign?.title}</td>
                <td className="py-3">{formatDate(p.campaign?.date)}</td>
                <td className="py-3 capitalize">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default VolunteerOverview;
