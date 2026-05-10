import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import Modal from '../components/Modal';
import { SkeletonGrid } from '../components/Skeleton';

export default function BookingPage() {
  const { serviceId } = useParams();
  const [service, setService] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [created, setCreated] = useState(null);
  const { register, handleSubmit, formState, reset } = useForm();

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const { data } = await api.get(`/services/${serviceId}`);
        if (!cancel) setService(data);
      } catch {
        toast.error('Unable to load service before booking.');
        if (!cancel) setService(null);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [serviceId]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { data } = await api.post('/bookings', {
        serviceId,
        scheduledDate: values.scheduledDate,
        scheduledTime: values.scheduledTime,
        address: values.address,
        notes: values.notes,
      });
      toast.success(`Booking staged — partner has been alerted. (${data.status})`);
      setCreated(data);
      setModalOpen(true);
      reset({
        scheduledDate: values.scheduledDate,
        scheduledTime: values.scheduledTime,
        address: values.address,
        notes: '',
      });
    } catch (error) {
      toast.error(error.message);
    }
  });

  if (!service)
    return (
      <div className="py-24">
        <SkeletonGrid count={2} />
      </div>
    );

  const vendor = service.vendor || {};

  return (
    <div className="pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
        <Link to={`/services/${service._id}`} className="text-sm font-semibold text-orange-600">
          ← Overview
        </Link>
      </div>
      <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }}>
        <div className="grid gap-12 lg:grid-cols-[1.08fr,minmax(0,.92fr)]">
          <div className="space-y-5">
            <div className="rounded-[40px] overflow-hidden border border-slate-200/70 dark:border-slate-800 shadow-2xl">
              <img src={service.image} alt="" className="h-80 object-cover w-full" />
              <div className="glass-panel px-8 py-6 space-y-2">
                <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">Service</p>
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{service.title}</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Hosted by {vendor.businessName} · {vendor.serviceType}
                </p>
              </div>
            </div>
          </div>
          <div className="glass-panel px-10 py-10 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Itinerary builder</p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-3">Finalize schedule</h2>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Lock your slot and share the exact address — our concierge copy mirrors premium travel confirmations.
              </p>
            </div>
            <form className="space-y-5" onSubmit={onSubmit}>
              <label className="block text-sm font-semibold">
                Visiting date
                <input type="date" {...register('scheduledDate', { required: true })} className={inputCls} />
              </label>
              <label className="block text-sm font-semibold">
                Preferred arrival window
                <input {...register('scheduledTime', { required: true })} className={inputCls} placeholder="10:30 AM — 11:45 AM" />
              </label>
              <label className="block text-sm font-semibold">
                Residential / office address
                <textarea {...register('address', { required: true })} rows={4} className={`${inputCls} min-h-[120px] resize-none`} />
              </label>
              <label className="block text-sm font-semibold">
                Instructions (optional)
                <textarea {...register('notes')} rows={3} className={`${inputCls} min-h-[100px] resize-none`} />
              </label>
              <button
                type="submit"
                disabled={formState.isSubmitting}
                className="w-full rounded-3xl py-4 text-white font-semibold shadow-2xl bg-gradient-to-r from-orange-500 to-orange-800 disabled:opacity-60"
              >
                {formState.isSubmitting ? 'Transmitting itinerary…' : 'Confirm concierge booking'}
              </button>
            </form>
          </div>
        </div>
      </motion.div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Booking confirmed ✨"
        footer={
          <>
            <button
              type="button"
              className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 py-3 text-sm font-semibold bg-white dark:bg-slate-900"
              onClick={() => setModalOpen(false)}
            >
              Explore more trips
            </button>
            <Link
              to="/dashboard/customer"
              className="flex-1 text-center rounded-2xl bg-slate-900 text-white py-3 text-sm font-semibold dark:bg-white dark:text-slate-900"
              onClick={() => setModalOpen(false)}
            >
              Open My Trips
            </Link>
          </>
        }
      >
        <p>
          <strong>Trip #{created?._id?.slice?.(-8)}</strong> is now queued with{' '}
          <span className="font-semibold text-orange-500">{vendor.businessName}</span>. Current status:&nbsp;
          <span className="font-semibold text-sky-700 dark:text-sky-300">{created?.status || 'Pending'}</span>.
        </p>
        <p>You’ll earn friendly toast pings as statuses evolve — revisit My Trips to track milestones.</p>
      </Modal>
    </div>
  );
}

const inputCls =
  'mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-400';
