import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LocationPickerMap from '../../components/maps/LocationPickerMap';
import { campaignAPI, categoryAPI, statsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatCurrency, NEPAL_PROVINCES } from '../../utils/helpers';

const sidebarLinks = [
  { to: '/dashboard/organizer', label: 'Overview', icon: '📊' },
  { to: '/dashboard/organizer/campaigns', label: 'My Campaigns', icon: '📋' },
  { to: '/dashboard/organizer/create', label: 'Create Campaign', icon: '➕' },
  { to: '/profile', label: 'Profile', icon: '⚙️' },
];

export const OrganizerOverview = () => {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([
      campaignAPI.getOrganizerDashboard(),
      statsAPI.getOrganizerAnalytics(),
    ]).then(([dash, anal]) => {
      setData(dash.data);
      setAnalytics(anal.data.analytics);
    }).catch(() => {});
  }, []);

  if (!data) return <LoadingSpinner fullScreen />;

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">Organizer Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.myCampaigns.length}</div>
          <div className="text-sm text-gray-500">My Campaigns</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.upcoming.length}</div>
          <div className="text-sm text-gray-500">Upcoming</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{formatCurrency(data.donationsReceived.totalAmount)}</div>
          <div className="text-sm text-gray-500">Donations Received</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary">{data.donationsReceived.totalDonations}</div>
          <div className="text-sm text-gray-500">Total Donations</div>
        </div>
      </div>

      {analytics && (
        <div className="card mb-8">
          <h3 className="font-bold mb-4">Volunteer Statistics</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics.participations.map((p) => ({ name: p._id?.slice(-4) || 'Camp', volunteers: p.count }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="volunteers" fill="#16A34A" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <h3 className="font-bold mb-4">Upcoming Campaigns</h3>
        {data.upcoming.length === 0 ? (
          <p className="text-gray-500">No upcoming campaigns</p>
        ) : (
          data.upcoming.map((c) => (
            <Link key={c._id} to={`/campaigns/${c._id}`} className="block py-3 border-b dark:border-gray-700 hover:text-primary">
              {c.title} — {formatDate(c.date)}
            </Link>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export const OrganizerCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);

  const fetch = () => campaignAPI.getAll({ limit: 50 }).then(({ data }) => setCampaigns(data.campaigns));
  useEffect(() => { fetch(); }, []);

  const handleComplete = async (id) => {
    if (!confirm('Mark campaign as completed? Certificates will be generated.')) return;
    await campaignAPI.complete(id);
    toast.success('Campaign completed!');
    fetch();
  };

  const handleAddUpdate = async (id) => {
    const message = prompt('Update message:');
    if (!message) return;
    await campaignAPI.addUpdate(id, message);
    toast.success('Update posted');
    fetch();
  };

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Campaigns</h1>
        <Link to="/dashboard/organizer/create" className="btn-primary text-sm">+ Create</Link>
      </div>
      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c._id} className="card">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <Link to={`/campaigns/${c._id}`} className="font-bold text-lg hover:text-primary">{c.title}</Link>
                <p className="text-sm text-gray-500">{formatDate(c.date)} • {c.district}</p>
                <StatusBadge status={c.status} />
                <p className="text-sm mt-1">{c.currentVolunteers}/{c.requiredVolunteers} volunteers</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['approved', 'ongoing'].includes(c.status) && (
                  <>
                    <button onClick={() => handleAddUpdate(c._id)} className="btn-secondary text-sm py-1 px-3">Post Update</button>
                    <button onClick={() => handleComplete(c._id)} className="btn-primary text-sm py-1 px-3">Complete</button>
                  </>
                )}
                <Link to={`/dashboard/organizer/edit/${c._id}`} className="btn-secondary text-sm py-1 px-3">Edit</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export const CreateCampaign = ({ editId }) => {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [existingMaterials, setExistingMaterials] = useState([]);
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm();
  const watchedStartTime = watch('startTime');
  const watchedLatitude = watch('latitude');
  const watchedLongitude = watch('longitude');
  const selectedPosition = watchedLatitude && watchedLongitude
    ? [Number(watchedLatitude), Number(watchedLongitude)]
    : undefined;

  const fetchCategories = async (selectedCategoryId) => {
    const { data } = await categoryAPI.getAll();
    setCategories(data.categories);

    if (selectedCategoryId) {
      setValue('category', selectedCategoryId);
    }
  };

  useEffect(() => {
    fetchCategories().catch(() => {});
    if (editId) {
      campaignAPI.getById(editId).then(({ data }) => {
        const c = data.campaign;
        setExistingMaterials(c.requiredMaterials || []);
        Object.keys(c).forEach((key) => {
          if (key === 'category') setValue('category', c.category._id);
          else if (key === 'date') setValue('date', c.date.split('T')[0]);
          else if (!['_id', 'organizer', 'updates', 'photos', 'location', 'status'].includes(key)) {
            setValue(key, c[key]);
          }
        });
      });
    }
  }, [editId, setValue]);

  const handleLocationChange = ({ lat, lng }) => {
    setValue('latitude', lat.toFixed(6), { shouldDirty: true, shouldValidate: true });
    setValue('longitude', lng.toFixed(6), { shouldDirty: true, shouldValidate: true });
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();

    try {
      setIsCreatingCategory(true);
      const { data } = await categoryAPI.create({
        name: newCategoryName,
        description: newCategoryDescription,
      });
      await fetchCategories(data.category._id);
      setNewCategoryName('');
      setNewCategoryDescription('');
      toast.success(data.message || 'Category created');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category');
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      if (!data.endTime) {
        throw new Error('Please enter an end time');
      }

      if (data.startTime >= data.endTime) {
        throw new Error('End time must be later than start time');
      }

      const payload = {
        ...data,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        requiredVolunteers: parseInt(data.requiredVolunteers),
        requiredMaterials: existingMaterials,
      };
      if (editId) {
        await campaignAPI.update(editId, payload);
        toast.success('Campaign updated!');
      } else {
        await campaignAPI.create(payload);
        toast.success('Campaign created! Awaiting admin approval.');
      }
      window.location.href = '/dashboard/organizer/campaigns';
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save');
    }
  };

  return (
    <DashboardLayout sidebarLinks={sidebarLinks}>
      <h1 className="text-2xl font-bold mb-6">{editId ? 'Edit' : 'Create'} Campaign</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 max-w-2xl">
        <input className="input-field" placeholder="Title" {...register('title', { required: true })} />
        <textarea className="input-field" rows={4} placeholder="Description" {...register('description', { required: true })} />
        <select className="input-field" {...register('category', { required: true })}>
          <option value="">Select Category</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <div className="rounded-lg border border-dashed border-primary/40 p-4 space-y-3 bg-primary/5">
          <div>
            <h2 className="font-semibold">Need a new category?</h2>
            <p className="text-sm text-gray-500">Organizers can create a category here and use it immediately.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-[1fr,1fr,auto]">
            <input
              className="input-field"
              placeholder="New category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              required={false}
            />
            <input
              className="input-field"
              placeholder="Short description"
              value={newCategoryDescription}
              onChange={(e) => setNewCategoryDescription(e.target.value)}
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              disabled={isCreatingCategory || !newCategoryName.trim()}
              className="btn-secondary whitespace-nowrap"
            >
              {isCreatingCategory ? 'Adding...' : 'Add Category'}
            </button>
          </div>
        </div>
        <input className="input-field" placeholder="Address" {...register('address', { required: true })} />
        <div className="grid grid-cols-2 gap-4">
          <input className="input-field" placeholder="District" {...register('district', { required: true })} />
          <select className="input-field" {...register('province', { required: true })}>
            <option value="">Province</option>
            {NEPAL_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Pick Location From Map</label>
            <p className="text-sm text-gray-500 mb-3">Click on the map or drag the marker to set latitude and longitude.</p>
            <LocationPickerMap value={selectedPosition} onChange={handleLocationChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              step="any"
              className="input-field"
              placeholder="Latitude"
              readOnly
              {...register('latitude', { required: true })}
            />
            <input
              type="number"
              step="any"
              className="input-field"
              placeholder="Longitude"
              readOnly
              {...register('longitude', { required: true })}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Campaign Date</label>
          <input type="date" className="input-field" {...register('date', { required: true })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Start Time</label>
            <input type="time" className="input-field" {...register('startTime', { required: 'Start time is required' })} />
            {errors.startTime && <p className="text-red-500 text-sm mt-1">{errors.startTime.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">End Time</label>
            <input
              type="time"
              className="input-field"
              {...register('endTime', {
                required: 'End time is required',
                validate: (value) => !watchedStartTime || value > watchedStartTime || 'End time must be later than start time',
              })}
            />
            {errors.endTime && <p className="text-red-500 text-sm mt-1">{errors.endTime.message}</p>}
          </div>
        </div>
        <input type="number" className="input-field" placeholder="Required Volunteers" {...register('requiredVolunteers', { required: true })} />
        <input className="input-field" placeholder="Banner URL (optional)" {...register('banner')} />
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Saving...' : editId ? 'Update Campaign' : 'Create Campaign'}
        </button>
      </form>
    </DashboardLayout>
  );
};

export default OrganizerOverview;
