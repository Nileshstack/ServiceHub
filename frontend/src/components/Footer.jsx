import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
  <div className="max-w-7xl mx-auto px-5 py-14 grid gap-10 md:grid-cols-3">
    
    {/* Brand */}
    <div>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
        ServiceHub
      </h2>

      <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400 max-w-sm">
        Reliable on-demand services with trusted professionals, transparent pricing,
        and seamless booking experience.
      </p>
    </div>

    {/* Links */}
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-white mb-4">
        Quick Links
      </h3>

      <div className="space-y-3 text-sm">
        <Link
          to="/"
          className="block text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Home
        </Link>

        <Link
          to="/services"
          className="block text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Services
        </Link>

        <Link
          to="/signup"
          className="block text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Become a Vendor
        </Link>
      </div>
    </div>

    {/* Contact */}
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-white mb-4">
        Contact
      </h3>

      <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 mt-0.5" />
          <p>Manyata Tech Park, Bengaluru, India</p>
        </div>

        <p>support@servicehub.app</p>

        <p>+91 98765 43210</p>
      </div>
    </div>
  </div>

  {/* Bottom */}
  <div className="border-t border-slate-200 dark:border-slate-800">
    <div className="max-w-7xl mx-auto px-5 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
      
      <p>
        © {new Date().getFullYear()} ServiceHub. All rights reserved.
      </p>

      <div className="flex items-center gap-5">
        <Link
          to="/privacy"
          className="hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Privacy Policy
        </Link>

        <Link
          to="/terms"
          className="hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Terms
        </Link>
      </div>
    </div>
  </div>
</footer>
  );
}
