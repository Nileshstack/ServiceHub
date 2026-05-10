import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SERVICE_CATEGORIES } from '../constants/options';

export default function Signup() {
  const [mode, setMode] = useState('customer');
  const customerForm = useForm();
  const vendorForm = useForm();
  const navigate = useNavigate();
  const { registerCustomer, registerVendor } = useAuth();

  const toggle = (next) => {
    setMode(next);
    customerForm.reset();
    vendorForm.reset();
  };

  const onCustomerSignup = customerForm.handleSubmit(async (values) => {
    try {
      await registerCustomer(values);
      toast.success('Verification code dispatched to your inbox.');
      navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      toast.error(error.message);
    }
  });

  const onVendorSignup = vendorForm.handleSubmit(async (values) => {
    try {
      await registerVendor({
        vendorName: values.vendorName,
        businessName: values.businessName,
        email: values.email,
        phone: values.phone,
        serviceType: values.serviceType,
        password: values.password,
      });
      toast.success('Vendor workspace activated.');
      navigate('/dashboard/vendor', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  });

  return (
    <div className="max-w-4xl mx-auto py-12">
      <div className="flex flex-wrap justify-center mb-12 gap-4">
        {['customer', 'vendor'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => toggle(type)}
            className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300 ${
              mode === type
                ? 'bg-gradient-to-r from-orange-500 to-orange-700 text-white shadow-xl'
                : 'border border-slate-300/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-300'
            }`}
          >
            {type === 'customer' ? 'I am travelling' : 'I am hosting'}
          </button>
        ))}
      </div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel px-8 sm:px-12 py-12"
      >
        {mode === 'customer' ? (
          <>
            <div className="mb-8 space-y-2">
              <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">
                Passenger onboarding
              </p>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white">Create traveller profile</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                We’ll email an OTP instantly before unlocking your itineraries.
              </p>
            </div>
            <form className="grid gap-5 sm:grid-cols-2" onSubmit={onCustomerSignup} noValidate>
              <label className="block text-sm font-semibold sm:col-span-2">
                Full name
                <input
                  {...customerForm.register('name', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Aarav Jain"
                />
              </label>
              <label className="block text-sm font-semibold">
                Email
                <input
                  type="email"
                  {...customerForm.register('email', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="you@company.com"
                />
              </label>
              <label className="block text-sm font-semibold">
                Phone number
                <input
                  {...customerForm.register('phone', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="+91 9876543210"
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Password
                <input
                  type="password"
                  {...customerForm.register('password', { required: true, minLength: 8 })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="At least 8 characters"
                />
              </label>
              <button
                type="submit"
                disabled={customerForm.formState.isSubmitting}
                className="sm:col-span-2 rounded-3xl py-4 text-white font-semibold shadow-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 disabled:opacity-55"
              >
                {customerForm.formState.isSubmitting ? 'Securing itinerary…' : 'Send OTP'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-8 space-y-2">
              <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">
                Vendor uplift
              </p>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white">Launch partner studio</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Showcase your marquee services on ServiceHub in minutes — no OTP lag for partners.
              </p>
            </div>
            <form className="grid gap-5 sm:grid-cols-2" onSubmit={onVendorSignup} noValidate>
              <label className="block text-sm font-semibold sm:col-span-2">
                Business legal name
                <input
                  {...vendorForm.register('businessName', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="ShineRight Facility Services Pvt Ltd"
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Vendor display name
                <input
                  {...vendorForm.register('vendorName', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Riya Malik"
                />
              </label>
              <label className="block text-sm font-semibold">
                Partner email
                <input
                  type="email"
                  {...vendorForm.register('email', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                />
              </label>
              <label className="block text-sm font-semibold">
                Phone desk
                <input
                  {...vendorForm.register('phone', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Service vertical
                <select
                  {...vendorForm.register('serviceType', { required: true })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Pick your specialty…
                  </option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Password
                <input
                  type="password"
                  {...vendorForm.register('password', { required: true, minLength: 8 })}
                  className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="At least 8 characters"
                />
              </label>
              <button
                type="submit"
                disabled={vendorForm.formState.isSubmitting}
                className="sm:col-span-2 rounded-3xl py-4 text-white font-semibold shadow-2xl bg-gradient-to-r from-orange-500 to-orange-700 disabled:opacity-55"
              >
                {vendorForm.formState.isSubmitting ? 'Activating cockpit…' : 'Launch Partner Hub'}
              </button>
            </form>
          </>
        )}
        <p className="mt-10 text-center text-sm text-slate-600 dark:text-slate-400">
          Already airborne?{' '}
          <Link to="/login" className="text-orange-600 font-semibold">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
