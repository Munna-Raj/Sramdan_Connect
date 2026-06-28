import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../../services/api';

const ForgotPasswordPage = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await authAPI.forgotPassword(data.email);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-2">Forgot Password</h2>
        <p className="text-center text-gray-500 mb-8">Enter your email to receive a reset link</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="email" className="input-field" placeholder="Email" {...register('email', { required: true })} />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Send Reset Link</button>
        </form>
        <p className="text-center mt-4 text-sm"><Link to="/login" className="text-primary hover:underline">Back to Login</Link></p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
