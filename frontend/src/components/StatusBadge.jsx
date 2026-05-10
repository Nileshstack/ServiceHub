const styles = {
  Pending: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200',
  Accepted: 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200',
  'In Progress': 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/15 dark:text-indigo-200',
  Delivered: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200',
};

export default function StatusBadge({ status }) {
  const cls =
    styles[status] ||
    'bg-slate-100 text-slate-800 dark:bg-slate-700/60 dark:text-slate-50';
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${cls}`}>
      {status}
    </span>
  );
}
