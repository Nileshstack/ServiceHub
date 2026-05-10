import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { SERVICE_CATEGORIES } from '../constants/options';

export default function Profile() {
  const { user, vendor, refreshProfile } = useAuth();
  const { register, handleSubmit, reset, formState } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      avatarUrl: '',
      businessName: '',
      serviceType: '',
    },
  });

  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name,
      phone: user.phone || '',
      avatarUrl: user.avatarUrl || '',
      businessName: vendor?.businessName || '',
      serviceType: vendor?.serviceType || '',
    });
  }, [user, vendor, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await api.patch('/profile', values);
      await refreshProfile();
      toast.success('Profile refreshed flawlessly.');
    } catch (error) {
      toast.error(error.message);
    }
  });

  return (
    <div className="max-w-3xl mx-auto py-14">
      <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">Concierge dossier</p>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-2 mb-12">Elevate identity</h1>

        <form onSubmit={submit} className="glass-panel px-12 py-10 space-y-6">
          <label className="block text-sm font-semibold">
            Display name
            <input
              {...register('name')}
              className={`${field}`}
              placeholder={user?.role === 'vendor' ? 'Vendor lead name' : 'Full name'}
            />
          </label>
          <label className="block text-sm font-semibold">
            Phone concierge
            <input {...register('phone')} className={`${field}`} />
          </label>
          <label className="block text-sm font-semibold">
            Portrait URL
            <input {...register('avatarUrl')} placeholder="https://…" className={`${field}`} />
          </label>

          {user?.role === 'vendor' && (
            <>
              <label className="block text-sm font-semibold">
                Business moniker
                <input {...register('businessName')} className={`${field}`} />
              </label>
              <label className="block text-sm font-semibold">
                Specialty vertical
                <select {...register('serviceType')} className={`${field}`}>
                  {SERVICE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="w-full rounded-3xl py-4 text-white font-semibold shadow-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 disabled:opacity-60"
          >
            {formState.isSubmitting ? 'Syncing dossier…' : 'Persist profile'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

const field =
  'mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400';
