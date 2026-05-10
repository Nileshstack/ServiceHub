import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import ServiceCard from '../components/ServiceCard';
import { SkeletonGrid } from '../components/Skeleton';
import { SERVICE_CATEGORIES, SORT_OPTIONS } from '../constants/options';

export default function Services() {
  const [params, setParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const search = params.get('search') || '';
  const category = params.get('category') || 'all';
  const sort = params.get('sort') || 'recommended';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';

  const querySignature = useMemo(
    () => JSON.stringify({ search, category, sort, minPrice, maxPrice }),
    [search, category, sort, minPrice, maxPrice]
  );

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/services', {
          params: {
            search,
            category: category === 'all' ? '' : category,
            sort,
            minPrice,
            maxPrice,
          },
        });
        if (!cancel) setServices(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Unable to refresh services catalogue.');
        if (!cancel) setServices([]);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [querySignature]);

  const patchParams = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, String(v));
    });
    setParams(next);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[300px,minmax(0,1fr)]">
      <div className={`${sidebarOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="glass-panel sticky top-32 px-7 py-7 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Sculpt view
              </p>
              <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">Fine-tuned filters</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setParams(new URLSearchParams(), { replace: true })
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700"
              aria-label="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-50">
            Search
            <div className="mt-3 flex gap-3 items-center px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                key={search}
                defaultValue={search}
                onBlur={(e) => patchParams({ search: e.target.value })}
                placeholder="Try “deep cleaning”"
                className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-white"
              />
            </div>
          </label>

          <div className="space-y-4">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Category</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => patchParams({ category: '' })}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  category === 'all'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-900/80 dark:text-slate-300'
                }`}
              >
                All
              </button>
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => patchParams({ category: cat })}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                    category === cat
                      ? 'bg-gradient-to-r from-orange-500 to-orange-700 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border border-transparent'
                  }`}
                >
                  {cat.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Pricing</p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                inputMode="numeric"
                placeholder="Min"
                value={minPrice}
                min={0}
                onChange={(e) =>
                  patchParams({ minPrice: e.target.value, maxPrice })
                }
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="Max"
                value={maxPrice}
                min={0}
                onChange={(e) =>
                  patchParams({ minPrice, maxPrice: e.target.value })
                }
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          </div>

          <label className="block text-sm font-semibold">
            Sort
            <select
              value={sort}
              onChange={(e) => patchParams({ sort: e.target.value })}
              className="mt-3 w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900 px-4 py-3 text-sm focus:ring-2 focus:ring-orange-400"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Experiences</p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-2"
            >
              Curated services for every corner of your life.
            </motion.h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              {loading ? 'Scanning partners…' : `${services.length} offerings ready to book.`}
            </p>
          </div>
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-sm font-semibold"
            onClick={() => setSidebarOpen((s) => !s)}
          >
            <Filter className="h-4 w-4" />
            {sidebarOpen ? 'Hide filters' : 'Show filters'}
          </button>
        </div>

        <div className="mt-10">
          {loading ? (
            <SkeletonGrid />
          ) : services.length === 0 ? (
            <div className="glass-panel px-8 py-16 text-center text-slate-600 dark:text-slate-300">
              No services match these filters. Try resetting or broadening your search.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {services.map((service, idx) => (
                <ServiceCard key={service._id} service={service} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
