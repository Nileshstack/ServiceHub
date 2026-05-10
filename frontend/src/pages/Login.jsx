import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { register, handleSubmit, formState } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const wrappedSubmit = handleSubmit(async (values) => {
    try {
      const data = await login(values);
      toast.success('Welcome back to ServiceHub.');
      const dest = location.state?.from?.pathname;
      if (dest) navigate(dest, { replace: true });
      else {
        navigate(data.user.role === 'vendor' ? '/dashboard/vendor' : '/dashboard/customer', {
          replace: true,
        });
      }
    } catch (error) {
      toast.error(error.message);
    }
  });

  return (
    <div className="max-w-lg mx-auto py-14">
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel px-10 py-12 space-y-8"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-orange-500 font-semibold">
            Welcome back
          </p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-2">Sign in to continue</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">
            Use the seeded demo credentials or an account after OTP verification.
          </p>
        </div>
        <form className="space-y-6" noValidate onSubmit={wrappedSubmit}>
          <label className="block text-sm font-semibold">
            Email
            <input
              type="email"
              {...register('email', { required: true })}
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-sm font-semibold">
            Password
            <input
              type="password"
              {...register('password', { required: true })}
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Enter password"
            />
          </label>
          <button
            disabled={formState.isSubmitting}
            type="submit"
            className="w-full rounded-3xl px-8 py-3 text-white font-semibold shadow-xl bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 disabled:opacity-60"
          >
            {formState.isSubmitting ? 'Authenticating…' : 'Secure sign in'}
          </button>
        </form>

        <p className="text-sm text-center text-slate-600 dark:text-slate-400">
          New traveller?{' '}
          <Link to="/signup" className="text-orange-600 font-semibold">
            Create profile
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
