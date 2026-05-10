import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IndianRupee, Star } from 'lucide-react';

export default function ServiceCard({ service, index = 0 }) {
  const vendorBusiness = service.vendor?.businessName || 'Premium partner';
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group glass-panel hover:-translate-y-1 hover:shadow-orange-400/40 transition-all duration-500 overflow-hidden"
    >
      <Link to={`/services/${service._id}`} className="block">
        <div className="relative h-52 overflow-hidden">
          <motion.img
            src={service.image}
            alt={service.title}
            className="h-full w-full object-cover scale-105 group-hover:scale-110 transition-transform duration-[1200ms] ease-out"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-black/35" />
          <div className="absolute bottom-4 left-4 right-4 flex justify-between gap-4">
            <p className="text-xs uppercase tracking-[0.25em] text-white/85 font-semibold">
              {service.category}
            </p>
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 text-slate-900 text-[11px] font-bold shadow-xl">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {service.rating?.toFixed(1)}
            </div>
          </div>
        </div>
      </Link>
      <div className="p-6 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{service.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{vendorBusiness}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-lg font-black text-orange-600">
            <IndianRupee className="h-4 w-4" />
            {service.price}
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{service.description}</p>
        <Link
          to={`/booking/${service._id}`}
          className="inline-flex w-full items-center justify-center rounded-2xl py-3 text-sm font-bold text-white shadow-lg shadow-sky-600/35 bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600"
        >
          Book Now
        </Link>
      </div>
    </motion.article>
  );
}
