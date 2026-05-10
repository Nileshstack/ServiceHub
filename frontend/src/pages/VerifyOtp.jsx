import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function VerifyOtp() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const emailFromQuery = params.get('email') || '';

  const { register, handleSubmit, formState, reset, getValues } = useForm({
    defaultValues: { otp: '', email: emailFromQuery },
  });
  const { verifyOtp, resendOtp } = useAuth();

  useEffect(() => {
    reset({ email: emailFromQuery, otp: '' });
  }, [emailFromQuery, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await verifyOtp({ email: values.email.trim(), otp: values.otp });
      toast.success('Email verified. Your travels begin now!');
      navigate('/dashboard/customer', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  });

  const handleResend = async () => {
    const email = getValues('email')?.trim();
    if (!email) {
      toast.error('Enter your email before resending the OTP.');
      return;
    }
    try {
      await resendOtp({ email });
      toast.success('Fresh OTP on its way.');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="max-w-lg mx-auto py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel px-10 py-12 space-y-8"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-orange-500 font-semibold">
            Verify inbox
          </p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-2">Enter OTP</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">
            We emailed a numeric code via Nodemailer. Watch the backend console during local development — Ethereal URLs
            are logged when SMTP previews are enabled.
          </p>
        </div>
        <form className="space-y-5" noValidate onSubmit={onSubmit}>
          <label className="block text-sm font-semibold">
            Email address
            <input
              type="email"
              {...register('email', { required: true })}
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-sm font-semibold">
            One-time password
            <input
              inputMode="numeric"
              {...register('otp', { required: true, minLength: 6, maxLength: 6 })}
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-lg tracking-[0.55em] text-center outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="000000"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              disabled={formState.isSubmitting}
              type="submit"
              className="flex-1 rounded-3xl px-6 py-3 text-white font-semibold bg-gradient-to-r from-orange-500 to-orange-700 disabled:opacity-60"
            >
              {formState.isSubmitting ? 'Validating…' : 'Activate account'}
            </button>
            <button
              type="button"
              className="px-6 py-3 rounded-3xl border border-slate-200 dark:border-slate-700 text-sm font-semibold bg-white dark:bg-slate-900"
              onClick={handleResend}
            >
              Resend OTP
            </button>
          </div>
        </form>
        <Link to="/login" className="block text-center text-sm text-orange-600 font-semibold">
          Back to sign in
        </Link>
      </motion.div>
    </div>
  );
}
