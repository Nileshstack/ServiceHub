import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Layers, Receipt, RotateCcw, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const actions = [
  { label: 'Accept itinerary', status: 'Accepted', from: ['Pending'], tone: 'text-emerald-600' },
  {
    label: 'Decline / cancel',
    status: 'Cancelled',
    from: ['Pending', 'Accepted', 'In Progress'],
    tone: 'text-rose-500',
  },
  { label: 'Start work', status: 'In Progress', from: ['Accepted'], tone: 'text-indigo-500' },
  { label: 'Mark delivered', status: 'Delivered', from: ['In Progress'], tone: 'text-sky-600' },
];

export default function VendorDashboard() {
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    refresh({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const refresh = async ({ silent } = {}) => {
    try {
      const [biz, queue] = await Promise.all([
        api.get('/vendor/analytics'),
        api.get('/vendor/bookings', { params: { status: filter } }),
      ]);
      setAnalytics(biz.data);
      setBookings(queue.data || []);
      if (!silent) toast.success('Dashboard refreshed.', { duration: 1200 });
    } catch {
      toast.error('Unable to sync partner cockpit.');
    }
  };

  const cards = useMemo(
    () => [
      {
        label: 'Total bookings',
        value: analytics?.totals?.totalBookings ?? '—',
        icon: Layers,
      },
      {
        label: 'Pending attention',
        value: analytics?.totals?.pendingBookings ?? '—',
        icon: RotateCcw,
      },
      {
        label: 'Completed',
        value: analytics?.totals?.completedBookings ?? '—',
        icon: Sparkles,
      },
      {
        label: 'Estimated earnings',
        value: analytics ? `₹${analytics.earnings}` : '—',
        icon: Receipt,
      },
    ],
    [analytics]
  );

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/vendor/bookings/${id}`, { status });
      toast.success(`Moved booking to → ${status}`);
      refresh();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="pb-28">
      <div className="flex flex-wrap items-start justify-between gap-6 mb-14">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">Partner cockpit</p>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-2">
            Operational clarity, zero spreadsheet fatigue.
          </h1>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="rounded-full px-10 py-3 text-sm font-semibold border border-slate-200 dark:border-slate-700"
        >
          Hard refresh telemetry
        </button>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="glass-panel p-7 space-y-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-purple-600 text-white shadow-lg">
              <card.icon className="h-6 w-6" />
            </span>
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="text-4xl font-black text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </section>

      <div className="mt-14 flex flex-wrap gap-4">
        {['all', 'Pending', 'Accepted', 'In Progress', 'Delivered', 'Cancelled'].map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => setFilter(slot)}
            className={`px-5 py-2 rounded-full text-sm font-semibold ${
              filter === slot ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-900 text-slate-600'
            }`}
          >
            {slot === 'all' ? 'Everything' : slot}
          </button>
        ))}
      </div>

      <div className="mt-10 space-y-6">
        {bookings.length === 0 ? (
          <EmptyState
            title="No itineraries in view."
            subtitle="Toggle filters — new guest trips appear here instantly when customers book."
          />
        ) : (
          bookings.map((booking) => {
            const customer = booking.customer || {};
            const service = booking.service || {};
            return (
              <div key={booking._id} className="glass-panel p-8 grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(0,.72fr)_auto] lg:items-center">
                <div>
                  <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Guest concierge</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-4">{customer.name}</p>
                  <div className="text-sm space-y-1 text-slate-600 dark:text-slate-400 mt-2">
                    <p>{customer.email}</p>
                    <p>{customer.phone}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-4 items-start">
                    <div>
                      <p className="text-xs uppercase text-slate-500">Service capsule</p>
                      <p className="font-semibold text-lg text-slate-900 dark:text-white">{service.title}</p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Visiting {new Date(booking.scheduledDate).toDateString()} • {booking.scheduledTime}
                  </p>
                  <p className="text-xs text-orange-900/75 dark:text-orange-200 leading-relaxed break-words">
                    {booking.address}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  {actions
                    .filter((action) => action.from.includes(booking.status))
                    .map((action) => (
                      <button
                        key={`${booking._id}-${action.status}`}
                        type="button"
                        onClick={() => updateStatus(booking._id, action.status)}
                        className={`rounded-3xl px-6 py-3 text-sm font-bold border ${
                          action.status === 'Cancelled'
                            ? 'border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15'
                            : 'border-slate-200 dark:border-slate-700'
                        } ${action.tone}`}
                      >
                        {action.label}
                      </button>
                    ))}
                  {booking.status === 'Delivered' && (
                    <p className="text-xs uppercase tracking-[0.32em] text-emerald-500 font-semibold">Happiness delivered 💫</p>
                  )}
                  {booking.status === 'Cancelled' && (
                    <p className="text-xs uppercase tracking-[0.32em] text-rose-500 font-semibold">Guest cancelled itinerary</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
