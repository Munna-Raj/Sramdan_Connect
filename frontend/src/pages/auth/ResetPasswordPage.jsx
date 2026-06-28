import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getRoleDashboardPath } from '../../utils/helpers';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await authAPI.resetPassword({ token, password: data.password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      updateUser(res.data.user);
      toast.success('Password reset successful!');
      navigate(getRoleDashboardPath(res.data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-8">Reset Password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            type="password"
            className="input-field"
            placeholder="New Password"
            {...register('password', { required: true, minLength: 8 })}
          />
          <input
            type="password"
            className="input-field"
            placeholder="Confirm Password"
            {...register('confirmPassword', { validate: (v) => v === watch('password') || 'Mismatch' })}
          />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Reset Password</button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
