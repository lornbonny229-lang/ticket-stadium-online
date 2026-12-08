import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMapPin, FiSun, FiMoon, FiMenu, FiX, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import NotificationBell from '../components/shared/NotificationBell';

const Header = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { lang, switchLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    // Navigate immediately — don't wait for API
    setIsMobileMenuOpen(false);
    navigate('/login');
    logout(); // fire and forget
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 shadow-sm backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95">
      <nav className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2 text-xl font-extrabold tracking-tight text-gray-950 dark:text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl shadow-md"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)', transition: 'transform 0.1s ease' }}
              onMouseEnter={e => e.currentTarget.style.transform='rotate(-6deg)'}
              onMouseLeave={e => e.currentTarget.style.transform='rotate(0deg)'}>
              <span className="text-white font-black text-sm">ET</span>
            </span>
            <span>Easy<span style={{ color: '#0d7a55' }} className="dark:text-emerald-400">Ticket</span></span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/"
              className={`rounded-full px-3 py-2 text-sm font-semibold ${
                isActive('/') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'text-gray-600 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white'
              }`}
              style={{ transition: 'color 0.1s ease, background-color 0.1s ease' }}>
              {t('home')}
            </Link>
            <Link to="/events"
              className={`rounded-full px-3 py-2 text-sm font-semibold ${
                isActive('/events') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'text-gray-600 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white'
              }`}
              style={{ transition: 'color 0.1s ease, background-color 0.1s ease' }}>
              {t('events')}
            </Link>
            <Link to="/about"
              className={`rounded-full px-3 py-2 text-sm font-semibold ${
                isActive('/about') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                   : 'text-gray-600 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white'
              }`}
              style={{ transition: 'color 0.1s ease, background-color 0.1s ease' }}>
              {t('about')}
            </Link>
            <Link to="/contact"
              className={`rounded-full px-3 py-2 text-sm font-semibold ${
                isActive('/contact') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                     : 'text-gray-600 hover:text-gray-950 dark:text-gray-300 dark:hover:text-white'
              }`}
              style={{ transition: 'color 0.1s ease, background-color 0.1s ease' }}>
              {t('contact')}
            </Link>

            {/* Language Toggle */}
            <button
              onClick={() => switchLanguage(lang === 'en' ? 'km' : 'en')}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition-all hover:scale-105"
              style={{ background: lang === 'km' ? '#0d7a5520' : '#f3f4f6', color: lang === 'km' ? '#0d7a55' : '#374151', border: lang === 'km' ? '1.5px solid #0d7a5540' : '1.5px solid #e5e7eb' }}
              title="Switch language"
            >
              {lang === 'en' ? '🇰🇭 KH' : '🇺🇸 EN'}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-xl p-2.5 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Toggle theme"
            >
              {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>

            {/* Notification Bell - Only show when logged in */}
            {user && <NotificationBell />}

            {/* Auth Buttons */}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-700 dark:text-gray-300">
                  {t('welcome')}, <span className="font-semibold">{user.name}</span>
                </span>
                <Link to="/profile"
                  className="flex items-center gap-2 text-gray-700 transition-colors hover:text-emerald-700 dark:text-gray-300 dark:hover:text-emerald-400">
                  <FiUser size={18} />
                  <span>{t('profile')}</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 btn-secondary">
                  <FiLogOut size={18} />
                  <span>{t('logout')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary">{t('login')}</Link>
                <Link to="/register" className="btn-primary">{t('register')}</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            {user && <NotificationBell />}
            <button
              onClick={toggleTheme}
              className="rounded-xl p-2.5 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Toggle theme"
            >
              {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>
            <button
              onClick={toggleMobileMenu}
              className="rounded-xl p-2.5 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700 md:hidden">
            <div className="flex flex-col gap-4">
              <Link 
                to="/" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActive('/') 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                Home
              </Link>
              <Link 
                to="/events" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActive('/events') 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                Events
              </Link>
              <Link
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActive('/about')
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                About
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActive('/contact')
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                Contact
              </Link>

              {user ? (
                <>
                  <div className="py-2 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Logged in as <span className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</span>
                    </p>
                  </div>
                  <Link 
                    to="/profile" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300"
                  >
                    <FiUser size={18} />
                    <span>Profile</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 btn-secondary w-full justify-center"
                  >
                    <FiLogOut size={18} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="btn-secondary text-center"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="btn-primary text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
