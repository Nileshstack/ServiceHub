import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Search, Shield, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api';
import ServiceCard from '../components/ServiceCard';
import { SkeletonGrid } from '../components/Skeleton';
import { SERVICE_CATEGORIES } from '../constants/options';

export default function Home() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const { data } = await api.get('/services', { params: { sort: 'rating' } });
        if (!cancel) setServices(Array.isArray(data) ? data.slice(0, 6) : []);
      } catch {
        if (!cancel) setServices([]);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/services?search=${encodeURIComponent(q)}` : '/services');
  };

  return (
    <>
      <section className="relative overflow-hidden rounded-[40px] border border-white/70 dark:border-slate-800 bg-gradient-to-br from-sky-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 px-6 py-16 sm:py-22 shadow-xl">
        <div className="absolute inset-x-24 -bottom-52 h-[420px] bg-gradient-to-br from-orange-400/36 via-purple-600/34 to-indigo-500/40 blur-3xl" />
        <div className="relative grid lg:grid-cols-[1.08fr,.92fr] gap-14 items-start">
          <motion.div initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="text-xs uppercase tracking-[0.4em] text-orange-600 font-semibold flex items-center gap-3">
              <Shield className="h-5 w-5" /> Trusted local experts
            </p>
            <h1 className="mt-4 text-[2.95rem] sm:text-[3.65rem] font-extrabold leading-[1.02] tracking-tighter text-slate-900 dark:text-white">
              Book brilliance for your every day —
              <span className="text-gradient-brand">&nbsp;cinematic care</span>.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Home services with premium scheduling, concierge communication, and live journey updates modeled after
              your favorite travel planners.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-8 glass-panel px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 max-w-xl"
            >
              <label className="flex-1 flex items-center gap-3 text-left">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300">
                  <Search className="h-5 w-5" />
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search cleaning, grooming, gadgets…"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-700 shadow-xl"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-10 grid sm:grid-cols-3 gap-4">
              {[
                { icon: Sparkles, label: 'Premium partners', caption: 'Rigorous verification' },
                { icon: MapPin, label: 'Pan-India rollout', caption: 'Book from anywhere' },
                { icon: Users, label: 'Live updates', caption: 'Toast-worthy journeys' },
              ].map(({ icon: Icon, label, caption }) => (
                <div
                  key={label}
                  className="rounded-3xl border border-white/70 dark:border-slate-800 px-5 py-4 bg-white/60 dark:bg-slate-900/60 backdrop-blur"
                >
                  <Icon className="h-6 w-6 text-orange-500" />
                  <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">{label}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{caption}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="glass-panel px-8 py-8 space-y-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Categories</p>
                <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">Popular right now</p>
              </div>
              <span className="px-4 py-1 rounded-full text-xs font-bold bg-orange-400/25 text-orange-700 dark:text-orange-200">
                MMT vibes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SERVICE_CATEGORIES.map((cat, i) => (
                <motion.button
                  type="button"
                  key={cat}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/services?category=${encodeURIComponent(cat)}`)}
                  className="rounded-2xl px-4 py-3 text-left bg-gradient-to-br from-white/95 to-orange-50/80 dark:from-slate-900 dark:to-orange-950/40 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-orange-400/35 transition-all"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{cat}</p>
                  <p className="mt-2 text-[11px] text-slate-500">Exclusive partners</p>
                </motion.button>
              ))}
            </div>
            <Link to="/signup" className="block rounded-3xl px-5 py-4 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-semibold shadow-lg text-center hover:opacity-90">
              Become a concierge partner →
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Handpicked escapes</p>
            <h2 className="text-3xl sm:text-[2.55rem] font-bold text-slate-900 dark:text-white mt-2">
              Immersive home services at a glance.
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full border border-orange-400/70 text-orange-600 font-semibold hover:bg-orange-500/15"
          >
            View catalogue
          </Link>
        </div>
        <div className="mt-10">
          {loading ? (
            <SkeletonGrid />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, idx) => (
                <ServiceCard key={service._id} service={service} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
