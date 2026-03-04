import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  HiHome, HiCalendar, HiTicket, HiCreditCard, HiStar, HiChat, HiBell,
  HiCog, HiLogout, HiMenu, HiX, HiSun, HiMoon, HiUsers, HiChartBar,
  HiShieldCheck, HiCollection, HiBriefcase, HiPhotograph, HiCurrencyDollar,
  HiHeart, HiClipboardList
} from 'react-icons/hi';

const sidebarLinks = {
  admin: [
    { name: 'Overview', path: '/dashboard/admin', icon: HiHome },
    { name: 'Users', path: '/dashboard/admin/users', icon: HiUsers },
    { name: 'Events', path: '/dashboard/admin/events', icon: HiCalendar },
    { name: 'Vendors', path: '/dashboard/admin/vendors', icon: HiBriefcase },
    { name: 'Analytics', path: '/dashboard/admin/analytics', icon: HiChartBar },
    { name: 'Reviews', path: '/dashboard/admin/reviews', icon: HiStar },
    { name: 'Payments', path: '/dashboard/admin/payments', icon: HiCreditCard },
  ],
  planner: [
    { name: 'Overview', path: '/dashboard/planner', icon: HiHome },
    { name: 'My Events', path: '/dashboard/planner/events', icon: HiCalendar },
    { name: 'Create Event', path: '/dashboard/planner/events/create', icon: HiCollection },
    { name: 'Bookings', path: '/dashboard/planner/bookings', icon: HiTicket },
    { name: 'Analytics', path: '/dashboard/planner/analytics', icon: HiChartBar },
    { name: 'Messages', path: '/dashboard/planner/messages', icon: HiChat },
  ],
  vendor: [
    { name: 'Overview', path: '/dashboard/vendor', icon: HiHome },
    { name: 'Services', path: '/dashboard/vendor/services', icon: HiBriefcase },
    { name: 'Portfolio', path: '/dashboard/vendor/portfolio', icon: HiPhotograph },
    { name: 'Bookings', path: '/dashboard/vendor/bookings', icon: HiClipboardList },
    { name: 'Earnings', path: '/dashboard/vendor/earnings', icon: HiCurrencyDollar },
    { name: 'Messages', path: '/dashboard/vendor/messages', icon: HiChat },
    { name: 'Reviews', path: '/dashboard/vendor/reviews', icon: HiStar },
  ],
  client: [
    { name: 'Overview', path: '/dashboard/client', icon: HiHome },
    { name: 'My Bookings', path: '/dashboard/client/bookings', icon: HiTicket },
    { name: 'My Tickets', path: '/dashboard/client/tickets', icon: HiCalendar },
    { name: 'Favorites', path: '/dashboard/client/favorites', icon: HiHeart },
    { name: 'Payments', path: '/dashboard/client/payments', icon: HiCreditCard },
    { name: 'Messages', path: '/dashboard/client/messages', icon: HiChat },
    { name: 'Reviews', path: '/dashboard/client/reviews', icon: HiStar },
  ],
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const links = sidebarLinks[user?.role] || sidebarLinks.client;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-navy-50 dark:bg-navy-950">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-navy-900 border-r border-navy-100 dark:border-navy-800 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 h-16 border-b border-navy-100 dark:border-navy-800">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
                <span className="text-navy-950 font-bold text-sm">E</span>
              </div>
              <span className="text-lg font-display font-bold text-navy-900 dark:text-white">
                Event<span className="text-gold-500">Pro</span>
              </span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-navy-500">
              <HiX className="w-5 h-5" />
            </button>
          </div>

          {/* User info */}
          <div className="px-6 py-4 border-b border-navy-100 dark:border-navy-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                <span className="text-navy-950 font-semibold text-sm">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-navy-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-navy-500 capitalize flex items-center">
                  <HiShieldCheck className="w-3 h-3 mr-1 text-gold-500" />
                  {user?.role}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {links.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gold-500/10 text-gold-600 dark:text-gold-400'
                      : 'text-navy-600 dark:text-navy-400 hover:bg-navy-50 dark:hover:bg-navy-800'
                  }`}
                >
                  <link.icon className={`w-5 h-5 ${isActive ? 'text-gold-500' : ''}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div className="px-3 py-4 border-t border-navy-100 dark:border-navy-800 space-y-1">
            <Link to="/dashboard/settings" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-navy-600 dark:text-navy-400 hover:bg-navy-50 dark:hover:bg-navy-800 transition-colors">
              <HiCog className="w-5 h-5" />
              <span>Settings</span>
            </Link>
            <button onClick={handleLogout} className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full">
              <HiLogout className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-navy-900/90 backdrop-blur-lg border-b border-navy-100 dark:border-navy-800">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-navy-500 hover:bg-navy-100 dark:hover:bg-navy-800">
              <HiMenu className="w-5 h-5" />
            </button>

            <div className="flex-1" />

            <div className="flex items-center space-x-3">
              <button onClick={toggleTheme} className="p-2 rounded-lg text-navy-500 dark:text-navy-300 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors">
                {isDark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
              </button>
              <Link to="/notifications" className="relative p-2 rounded-lg text-navy-500 dark:text-navy-300 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors">
                <HiBell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
