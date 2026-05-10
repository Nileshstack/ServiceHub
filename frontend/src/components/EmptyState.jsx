import { motion } from 'framer-motion';
import { ClipboardList } from 'lucide-react';

export default function EmptyState({ title, subtitle, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel px-10 py-16 flex flex-col items-center text-center space-y-4"
    >
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-purple-600 text-white shadow-xl">
        <ClipboardList className="h-8 w-8" />
      </span>
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  );
}
