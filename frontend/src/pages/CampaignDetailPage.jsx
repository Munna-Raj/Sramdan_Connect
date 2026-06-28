import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { campaignAPI, participationAPI, donationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CampaignMap from '../components/maps/CampaignMap';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../utils/helpers';

const CampaignDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [donationForm, setDonationForm] = useState({ type: 'monetary', amount: '', message: '', materialName: '', quantity: '', materialDescription: '' });
  const [showDonate, setShowDonate] = useState(false);

  const fetchCampaign = () => {
    campaignAPI.getById(id)
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Campaign not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCampaign(); }, [id]);

  const handleJoin = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      await participationAPI.join(id);
      toast.success('Successfully joined campaign!');
      fetchCampaign();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join');
    }
  };

  const handleLeave = async () => {
    try {
      await participationAPI.leave(id);
      toast.success('Left campaign');
      fetchCampaign();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave');
    }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    try {
      await donationAPI.create({ ...donationForm, campaign: id, amount: Number(donationForm.amount), quantity: Number(donationForm.quantity) });
      toast.success('Donation recorded successfully!');
      setShowDonate(false);
      fetchCampaign();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Donation failed');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!data) return null;

  const { campaign, volunteerCount, donations, volunteers } = data;
  const isJoined = volunteers?.some((v) => v._id === user?._id);
  const canJoin = user?.role === 'volunteer' && ['approved', 'ongoing'].includes(campaign.status) && !isJoined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8">
        <img src={campaign.banner || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200'} alt={campaign.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <StatusBadge status={campaign.status} />
          <h1 className="text-3xl md:text-4xl font-bold mt-2">{campaign.title}</h1>
          <p className="text-green-100 mt-1">{campaign.district}, {campaign.province}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">About This Campaign</h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{campaign.description}</p>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">Location</h2>
            <p className="mb-4 text-gray-600 dark:text-gray-300">{campaign.address}</p>
            <CampaignMap campaigns={[campaign]} center={[campaign.latitude, campaign.longitude]} zoom={14} height="300px" />
          </div>

          {campaign.updates?.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Updates</h2>
              <div className="space-y-3">
                {campaign.updates.map((u, i) => (
                  <div key={i} className="border-l-4 border-primary pl-4 py-2">
                    <p>{u.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(u.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {donations?.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Recent Donations</h2>
              <div className="space-y-2">
                {donations.slice(0, 5).map((d) => (
                  <div key={d._id} className="flex justify-between text-sm py-2 border-b dark:border-gray-700">
                    <span>{d.donor?.fullName} — {d.type === 'monetary' ? formatCurrency(d.amount) : `${d.quantity} ${d.materialName}`}</span>
                    <span className="text-gray-500">{formatDate(d.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-bold mb-4">Campaign Details</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Date</dt><dd>{formatDate(campaign.date)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Time</dt><dd>{campaign.startTime} - {campaign.endTime}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Category</dt><dd>{campaign.category?.name}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Organizer</dt><dd>{campaign.organizer?.fullName}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Volunteers</dt><dd>{volunteerCount}/{campaign.requiredVolunteers}</dd></div>
            </dl>

            <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min((volunteerCount / campaign.requiredVolunteers) * 100, 100)}%` }} />
            </div>

            <div className="mt-6 space-y-2">
              {canJoin && <button onClick={handleJoin} className="btn-primary w-full">Join Campaign</button>}
              {isJoined && user?.role === 'volunteer' && campaign.status !== 'completed' && (
                <button onClick={handleLeave} className="btn-danger w-full">Leave Campaign</button>
              )}
              <button onClick={() => setShowDonate(!showDonate)} className="btn-secondary w-full">Donate</button>
            </div>
          </div>

          {campaign.requiredMaterials?.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-3">Required Materials</h3>
              <ul className="space-y-2 text-sm">
                {campaign.requiredMaterials.map((m, i) => (
                  <li key={i} className="flex justify-between"><span>{m.name}</span><span>{m.quantity} {m.unit}</span></li>
                ))}
              </ul>
            </div>
          )}

          {volunteers?.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-3">Volunteers ({volunteers.length})</h3>
              <div className="flex flex-wrap gap-2">
                {volunteers.slice(0, 10).map((v) => (
                  <span key={v._id} className="badge bg-primary/10 text-primary">{v.fullName}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showDonate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full animate-slide-up">
            <h3 className="text-xl font-bold mb-4">Make a Donation</h3>
            <form onSubmit={handleDonate} className="space-y-4">
              <select className="input-field" value={donationForm.type} onChange={(e) => setDonationForm({ ...donationForm, type: e.target.value })}>
                <option value="monetary">Monetary</option>
                <option value="material">Material</option>
              </select>
              {donationForm.type === 'monetary' ? (
                <>
                  <input type="number" className="input-field" placeholder="Amount (NPR)" value={donationForm.amount} onChange={(e) => setDonationForm({ ...donationForm, amount: e.target.value })} required min="1" />
                  <textarea className="input-field" placeholder="Message (optional)" value={donationForm.message} onChange={(e) => setDonationForm({ ...donationForm, message: e.target.value })} />
                </>
              ) : (
                <>
                  <input className="input-field" placeholder="Material Name" value={donationForm.materialName} onChange={(e) => setDonationForm({ ...donationForm, materialName: e.target.value })} required />
                  <input type="number" className="input-field" placeholder="Quantity" value={donationForm.quantity} onChange={(e) => setDonationForm({ ...donationForm, quantity: e.target.value })} required min="1" />
                  <textarea className="input-field" placeholder="Description" value={donationForm.materialDescription} onChange={(e) => setDonationForm({ ...donationForm, materialDescription: e.target.value })} />
                </>
              )}
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">Donate</button>
                <button type="button" onClick={() => setShowDonate(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignDetailPage;
