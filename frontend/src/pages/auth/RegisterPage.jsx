import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import PasswordField from '../../components/common/PasswordField';
import { getRoleDashboardPath } from '../../utils/helpers';

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      const result = await registerUser(data);
      toast.success('Account created successfully!');
      navigate(getRoleDashboardPath(result.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md animate-slide-up">
        <h2 className="text-2xl font-bold text-center mb-2">Join Sramdan Connect</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-8">Create your account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input className="input-field" {...register('fullName', { required: 'Name is required' })} />
            {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="input-field" {...register('email', { required: 'Email is required' })} />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input className="input-field" {...register('phone', { required: 'Phone is required' })} />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select className="input-field" {...register('role', { required: 'Role is required' })}>
              <option value="volunteer">Volunteer</option>
              <option value="organizer">Organizer</option>
              <option value="donor">Donor</option>
            </select>
          </div>
          <PasswordField
            label="Password"
            showPassword={showPassword}
            onToggleVisibility={() => setShowPassword((current) => !current)}
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Minimum 8 characters' },
              pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include upper, lower, and number' },
            })}
          />
          <PasswordField
            label="Confirm Password"
            showPassword={showConfirmPassword}
            onToggleVisibility={() => setShowConfirmPassword((current) => !current)}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Confirm password',
              validate: (v) => v === watch('password') || 'Passwords do not match',
            })}
          />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
