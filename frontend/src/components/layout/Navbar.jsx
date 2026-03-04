import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { HiMenu, HiX, HiSun, HiMoon, HiBell, HiUser, HiLogout, HiViewGrid } from 'react-icons/hi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Events', path: '/events' },
    { name: 'Services', path: '/services' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    const paths = { admin: '/dashboard/admin', planner: '/dashboard/planner', vendor: '/dashboard/vendor', client: '/dashboard/client' };
    return paths[user.role] || '/dashboard/client';
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setProfileOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-navy-950/90 backdrop-blur-lg border-b border-navy-100 dark:border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
              <span className="text-navy-950 font-bold text-xl">E</span>
            </div>
            <span className="text-xl font-display font-bold text-navy-900 dark:text-white">
              Event<span className="text-gold-500">Pro</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-navy-600 dark:text-navy-300 hover:text-gold-500 dark:hover:text-gold-400 font-medium transition-colors duration-200"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden lg:flex items-center space-x-4">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-navy-500 dark:text-navy-300 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors">
              {isDark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
              <>
                <Link to="/notifications" className="relative p-2 rounded-lg text-navy-500 dark:text-navy-300 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors">
                  <HiBell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                      <span className="text-navy-950 font-semibold text-sm">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </span>
                    </div>
                    <span className="text-navy-700 dark:text-navy-200 font-medium text-sm">
                      {user?.firstName}
                    </span>
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-56 bg-white dark:bg-navy-900 rounded-xl shadow-xl border border-navy-100 dark:border-navy-800 py-2"
                      >
                        <div className="px-4 py-3 border-b border-navy-100 dark:border-navy-800">
                          <p className="text-sm font-semibold text-navy-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                          <p className="text-xs text-navy-500 capitalize">{user?.role}</p>
                        </div>
                        <Link to={getDashboardPath()} onClick={() => setProfileOpen(false)} className="flex items-center space-x-3 px-4 py-2.5 text-navy-600 dark:text-navy-300 hover:bg-navy-50 dark:hover:bg-navy-800 transition-colors">
                          <HiViewGrid className="w-4 h-4" />
                          <span className="text-sm">Dashboard</span>
                        </Link>
                        <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center space-x-3 px-4 py-2.5 text-navy-600 dark:text-navy-300 hover:bg-navy-50 dark:hover:bg-navy-800 transition-colors">
                          <HiUser className="w-4 h-4" />
                          <span className="text-sm">Profile</span>
                        </Link>
                        <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full">
                          <HiLogout className="w-4 h-4" />
                          <span className="text-sm">Logout</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-navy-600 dark:text-navy-300 hover:text-gold-500 font-medium transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2.5 px-5">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-navy-500 dark:text-navy-300">
              {isDark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg text-navy-500 dark:text-navy-300">
              {isOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white dark:bg-navy-950 border-t border-navy-100 dark:border-navy-800"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 rounded-lg text-navy-600 dark:text-navy-300 hover:bg-navy-50 dark:hover:bg-navy-800 font-medium transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 border-t border-navy-100 dark:border-navy-800">
                {isAuthenticated ? (
                  <>
                    <Link to={getDashboardPath()} onClick={() => setIsOpen(false)} className="block px-4 py-3 rounded-lg text-navy-600 dark:text-navy-300 hover:bg-navy-50 dark:hover:bg-navy-800 font-medium">
                      Dashboard
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium">
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Link to="/login" onClick={() => setIsOpen(false)} className="block px-4 py-3 rounded-lg text-center btn-secondary">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setIsOpen(false)} className="block px-4 py-3 rounded-lg text-center btn-primary">
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
