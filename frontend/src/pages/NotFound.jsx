import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPinOff } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex items-center justify-center py-36">
      <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }}>
        <div className="glass-panel px-12 py-14 text-center max-w-xl mx-auto space-y-6 border border-orange-400/35">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-xl">
            <MapPinOff className="h-8 w-8" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-orange-500 font-semibold">404 waypoint</p>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-4">Looks like wanderlust wandered off-route.</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
              Double-check your URL compass or glide back toward our curated concierge marketplace.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 pt-6">
            <Link
              to="/"
              className="rounded-[22px] px-10 py-3 bg-gradient-to-r from-orange-500 to-orange-700 text-white font-semibold shadow-xl"
            >
              Beam me home
            </Link>
            <Link to="/services" className="rounded-[22px] px-10 py-3 border border-slate-200 dark:border-slate-800 font-semibold">
              Dive into services
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
