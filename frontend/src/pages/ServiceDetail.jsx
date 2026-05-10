import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BadgeCheck, IndianRupee, MapPin, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { SkeletonGrid } from '../components/Skeleton';

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const { data } = await api.get(`/services/${id}`);
        if (!cancel) setService(data);
      } catch {
        toast.error('Unable to fetch service details.');
        if (!cancel) setService(null);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [id]);

  if (!service)
    return (
      <div className="pb-24">
        <SkeletonGrid count={1} />
      </div>
    );

  const vendor = service.vendor || {};
  const vendorUser = vendor.user || {};

  return (
    <div className="pb-24">
      <Link
        to="/services"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-10"
      >
        <ArrowLeft className="h-4 w-4" /> Back to services
      </Link>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,.94fr)]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="rounded-[44px] overflow-hidden border border-white/70 dark:border-slate-800 shadow-2xl">
            <img src={service.image} alt={service.title} className="h-[480px] w-full object-cover" />
          </div>
          <div className="glass-panel px-10 py-8 space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
              <span className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.25em] text-orange-700 bg-orange-500/15">
                {service.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-4 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {service.rating?.toFixed(1)}{' '}
                <span className="opacity-65">• {service.reviewCount ?? 120}+ reviews</span>
              </span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{service.title}</h1>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{service.description}</p>
          </div>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel px-10 py-10 space-y-6 h-fit lg:sticky lg:top-32"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Investment</p>
            <div className="mt-5 flex flex-wrap gap-10 items-start">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Starting</p>
                <p className="text-5xl font-black text-transparent bg-gradient-to-r from-orange-500 to-orange-800 bg-clip-text mt-3 flex items-start gap-1">
                  <IndianRupee className="h-10 w-10 text-orange-500" /> {service.price}
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <p className="font-semibold flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-emerald-500" /> Transparent pricing & GST ready
                </p>
                <p className="text-slate-600 dark:text-slate-400">Includes ServiceHub Happiness assurance.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-orange-400/35 bg-orange-500/10 px-5 py-6 space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-orange-900 dark:text-orange-200">Hosted by</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{vendor.businessName}</h3>
            <div className="text-sm space-y-1 text-slate-700 dark:text-slate-300">
              <p>Partner concierge: {vendorUser.name}</p>
              <p>{vendorUser.phone}</p>
              <p className="inline-flex gap-2 items-start">
                <MapPin className="h-4 w-4 text-orange-500 mt-1" /> {vendor.serviceType} specialist
              </p>
            </div>
          </div>

          <Link
            to={`/booking/${service._id}`}
            className="block text-center px-10 py-4 rounded-[22px] text-base font-semibold bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 text-white shadow-2xl"
          >
            Continue to itinerary
          </Link>
          <Link
            to="/services"
            className="block text-center text-sm font-semibold text-slate-600 dark:text-slate-300 underline-offset-8 hover:text-orange-500"
          >
            Compare other experiences
          </Link>
        </motion.aside>
      </div>
    </div>
  );
}
