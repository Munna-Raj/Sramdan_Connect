import { useState, useEffect } from 'react';
import { campaignAPI, categoryAPI } from '../services/api';
import CampaignCard from '../components/campaigns/CampaignCard';
import CampaignMap from '../components/maps/CampaignMap';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { NEPAL_PROVINCES } from '../utils/helpers';

const CampaignsPage = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '', category: '', status: '', district: '', province: '', sort: '-createdAt',
  });
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    categoryAPI.getAll().then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    campaignAPI.getAll(params)
      .then(({ data }) => setCampaigns(data.campaigns))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="section-title">Discover Campaigns</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Find and join Sramdan campaigns near you</p>

      <div className="card mb-8">
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
          <input
            className="input-field md:col-span-2"
            placeholder="Search campaigns or organizers..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select className="input-field" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select className="input-field" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            <option value="approved">Approved</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          <select className="input-field" value={filters.province} onChange={(e) => setFilters({ ...filters, province: e.target.value })}>
            <option value="">All Provinces</option>
            {NEPAL_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="input-field" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="-createdAt">Newest</option>
            <option value="date">Date</option>
            <option value="-currentVolunteers">Most Popular</option>
          </select>
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setShowMap(!showMap)} className="btn-secondary text-sm">
            {showMap ? 'Hide Map' : 'Show Map'}
          </button>
        </div>
      </div>

      {showMap && (
        <div className="mb-8">
          <CampaignMap campaigns={campaigns} height="450px" />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No campaigns found</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((c) => <CampaignCard key={c._id} campaign={c} />)}
        </div>
      )}
    </div>
  );
};

export default CampaignsPage;
