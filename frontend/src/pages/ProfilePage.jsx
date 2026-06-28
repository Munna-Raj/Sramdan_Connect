import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PasswordField from '../components/common/PasswordField';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { fullName: user?.fullName, phone: user?.phone },
  });

  const onUpdateProfile = async (data) => {
    try {
      const res = await authAPI.updateProfile(data);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      const res = await authAPI.changePassword({
        currentPassword: form.get('currentPassword'),
        newPassword: form.get('newPassword'),
      });
      updateUser(res.data.user);
      toast.success('Password changed!');
      e.target.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-8">Profile Settings</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user?.fullName?.charAt(0)}
          </div>
          <div>
            <h2 className="font-bold text-lg">{user?.fullName}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="badge bg-primary/10 text-primary capitalize">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input className="input-field" {...register('fullName', { required: true })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input className="input-field" {...register('phone', { required: true })} />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary">Update Profile</button>
        </form>
      </div>

      <div className="card">
        <h3 className="font-bold mb-4">Change Password</h3>
        <form onSubmit={onChangePassword} className="space-y-4">
          <PasswordField
            name="currentPassword"
            placeholder="Current Password"
            showPassword={showCurrentPassword}
            onToggleVisibility={() => setShowCurrentPassword((current) => !current)}
            required
          />
          <PasswordField
            name="newPassword"
            placeholder="New Password (min 8 chars)"
            showPassword={showNewPassword}
            onToggleVisibility={() => setShowNewPassword((current) => !current)}
            required
            minLength={8}
          />
          <button type="submit" className="btn-secondary">Change Password</button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
