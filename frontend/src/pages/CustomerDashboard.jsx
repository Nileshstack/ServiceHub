import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const hydrated = useRef(false);
  const statuses = useRef({});

  const loadBookings = useCallback(async ({ silent } = {}) => {
    try {
      const { data } = await api.get('/bookings/me');
      const list = Array.isArray(data) ? data : [];

      if (hydrated.current) {
        list.forEach((booking) => {
          const prior = statuses.current[booking._id];
          if (prior && prior !== booking.status) {
            toast.success(`“${booking.service?.title || 'Trip'}” is now ${booking.status}.`, {
              duration: 4500,
            });
          }
          statuses.current[booking._id] = booking.status;
        });
      } else {
        list.forEach((booking) => {
          statuses.current[booking._id] = booking.status;
        });
        hydrated.current = true;
      }

      setBookings(list);
    } catch {
      if (!silent) toast.error('Unable to fetch your bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    const id = setInterval(() => loadBookings({ silent: true }), 15000);
    return () => clearInterval(id);
  }, [loadBookings]);

  return (
    <div className="pb-24">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.32em] text-orange-600 font-semibold">My trips</p>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-2">Service itinerary board</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 max-w-2xl leading-relaxed">
          Track partner acceptance, fulfilment checkpoints, or cancellations without leaving ServiceHub&apos;s luminous
          console.
        </p>
      </div>

      {loading ? (
        <div className="glass-panel animate-pulse h-60" />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No curated trips yet."
          subtitle="Browse handpicked escapes and elevate your chores into experiences."
        >
          <Link
            to="/services"
            className="rounded-full px-10 py-3 text-white font-semibold bg-gradient-to-r from-orange-500 to-orange-700"
          >
            Start exploring
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const srv = booking.service || {};
            return (
              <div key={booking._id} className="glass-panel p-8 flex flex-col gap-8 lg:flex-row lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{srv.title}</h3>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                    <p className="inline-flex gap-2 items-center">
                      <CalendarClock className="h-4 w-4 text-orange-400" /> {new Date(booking.scheduledDate).toDateString()}
                      · {booking.scheduledTime}
                    </p>
                    <p>Drop-off zone: {booking.address}</p>
                    <p>Partner concierge: {srv.vendor?.businessName}</p>
                  </div>
                  {booking.notes && (
                    <p className="text-sm text-orange-900/70 dark:text-orange-200 italic">Guest note: “{booking.notes}”</p>
                  )}
                </div>
                <Link
                  to={`/services/${srv._id}`}
                  className="self-start rounded-[22px] px-8 py-3 text-sm font-semibold border border-slate-200 dark:border-slate-700"
                >
                  Revisit playbook
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
