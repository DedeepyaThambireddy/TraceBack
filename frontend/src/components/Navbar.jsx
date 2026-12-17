import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Radar,
  PlusCircle,
  ShieldCheck,
  Inbox,
  LogOut,
  Compass,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout, notifications, markNotificationsRead } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showNotifs, setShowNotifs] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const isActive = (path) => location.pathname === path;

  const navLinkClass = (path) =>
    `flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition ${
      isActive(path)
        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const themeToggleBtn = (
    <button
      onClick={toggleTheme}
      title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
      aria-label="Toggle Light/Dark Theme"
      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
    >
      {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
    </button>
  );

  return (
    <nav className="sticky top-0 z-40 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight text-slate-900 dark:text-white"
        >
          <span className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-600/20">
            <Radar className="w-5 h-5" />
          </span>
          <span>
            Trace<span className="text-blue-600 dark:text-blue-400">Back</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={navLinkClass('/')}>
            <span>About</span>
          </Link>

          <Link to="/feed" className={navLinkClass('/feed')}>
            <Compass className="w-4 h-4" />
            <span>Recovery Feed</span>
          </Link>

          <Link to="/report" className={navLinkClass('/report')}>
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Report Item</span>
          </Link>

          <Link to="/my-activity" className={navLinkClass('/my-activity')}>
            <Inbox className="w-4 h-4" />
            <span className="hidden md:inline">My Activity</span>
          </Link>

          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border transition ${
                    isActive('/admin')
                      ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40'
                      : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin</span>
                </Link>
              )}

              {/* Notifications Button (available immediately after sign-in) */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifs(!showNotifs);
                    if (!showNotifs && unreadCount > 0) markNotificationsRead();
                  }}
                  title="Notifications"
                  className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-950">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 surface-card rounded-2xl shadow-xl p-3 z-50">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        Notifications
                      </span>
                      <span className="text-xs text-slate-400">{notifications.length} total</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 py-5 text-center">
                          You're all caught up
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n._id}
                            to={n.link || '/my-activity'}
                            onClick={() => setShowNotifs(false)}
                            className="block py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 px-2 rounded-lg transition"
                          >
                            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {n.message}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {themeToggleBtn}

              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-xl transition shadow-sm ml-1"
              >
                Get Started
              </Link>
              {/* Toggle button placed LAST after all buttons on Home / logged-out navbar */}
              {themeToggleBtn}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
