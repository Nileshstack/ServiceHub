import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Compass, Sun, Moon, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navLinkClass =
  'text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-black dark:hover:text-white px-4 py-2 rounded-xl transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-sm">
            
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3"
            >
              <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Compass className="h-5 w-5" />
              </div>

              <div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  ServiceHub
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Smart Booking Platform
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-2">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `${navLinkClass} ${
                    isActive ? 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white' : ''
                  }`
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/services"
                className={({ isActive }) =>
                  `${navLinkClass} ${
                    isActive ? 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white' : ''
                  }`
                }
              >
                Services
              </NavLink>

              {isAuthenticated && user?.role === 'customer' && (
                <NavLink
                  to="/dashboard/customer"
                  className={({ isActive }) =>
                    `${navLinkClass} ${
                      isActive ? 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white' : ''
                    }`
                  }
                >
                  My Bookings
                </NavLink>
              )}

              {isAuthenticated && user?.role === 'vendor' && (
                <NavLink
                  to="/dashboard/vendor"
                  className={({ isActive }) =>
                    `${navLinkClass} ${
                      isActive ? 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white' : ''
                    }`
                  }
                >
                  Vendor Panel
                </NavLink>
              )}
            </nav>

            {/* Right Side */}
            <div className="hidden md:flex items-center gap-3">
              
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5 text-slate-200" />
                ) : (
                  <Moon className="h-5 w-5 text-slate-700" />
                )}
              </button>

              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-sm"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/profile"
                    className="text-sm font-medium text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="border border-slate-300 dark:border-slate-700 text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* Mobile Buttons */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center bg-white dark:bg-slate-900"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-slate-200" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setOpen(true)}
                className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center bg-white dark:bg-slate-900"
              >
                <Menu className="h-5 w-5 text-slate-900 dark:text-white" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 md:hidden"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25 }}
              className="absolute right-0 top-0 h-full w-[85%] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 p-6"
            >
              
              {/* Top */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Menu
                  </h2>
                  <p className="text-sm text-slate-500">
                    Navigate through app
                  </p>
                </div>

                <button
                  onClick={() => setOpen(false)}
                  className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Links */}
              <div className="space-y-2">

                {[
                  { to: '/', label: 'Home' },
                  { to: '/services', label: 'Services' },

                  ...(isAuthenticated && user?.role === 'customer'
                    ? [{ to: '/dashboard/customer', label: 'My Bookings' }]
                    : []),

                  ...(isAuthenticated && user?.role === 'vendor'
                    ? [{ to: '/dashboard/vendor', label: 'Vendor Panel' }]
                    : []),
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-800 dark:text-slate-100 font-medium"
                  >
                    {item.label}

                    <ChevronRight className="h-4 w-4 opacity-60" />
                  </NavLink>
                ))}
              </div>

              {/* Bottom */}
              <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6 space-y-3">

                {!isAuthenticated ? (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="block text-center border border-slate-300 dark:border-slate-700 rounded-xl py-3 font-medium"
                    >
                      Login
                    </Link>

                    <Link
                      to="/signup"
                      onClick={() => setOpen(false)}
                      className="block text-center bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 font-medium"
                    >
                      Create Account
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="block text-center border border-slate-300 dark:border-slate-700 rounded-xl py-3 font-medium"
                    >
                      Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 font-medium"
                    >
                      Logout
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}