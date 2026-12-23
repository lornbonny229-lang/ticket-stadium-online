import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiSun, FiMoon, FiMenu, FiX, FiUser, FiLogOut, FiMail } from 'react-icons/fi';
import { IoTicketOutline } from 'react-icons/io5';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import NotificationBell from '../components/shared/NotificationBell';
import api from '../api/axios';

/* ── Message icon with unread badge ────────────────────────────────────────── */
const MessageIcon = ({ userRole }) => {
  const [unread, setUnread]     = useState(0);
  const [messages, setMessages] = useState([]);
  const [isOpen, setIsOpen]     = useState(false);
  const dropdownRef             = useRef(null);
  const isAdmin                 = userRole === 'admin';

  const fetchMessages = async () => {
    if (!isAdmin) return;
    try {
      const res = await api.get('/admin/contact-messages');
      const data = res.data?.data;
      setMessages((data?.messages || []).slice(0, 5)); // show latest 5
      setUnread(data?.unread || 0);
    } catch (_) {}
  };

  useEffect(() => {
    fetchMessages();
    const t = setInterval(fetchMessages, 30000);
    return () => clearInterval(t);
  }, [isAdmin]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.put(`/admin/contact-messages/${id}/read`);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
      setUnread(prev => Math.max(0, prev - 1));
    } catch (_) {}
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '';

  // For non-admin, just show a link to contact page
  if (!isAdmin) {
    return (
      <Link to="/contact"
        className="relative p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title="Contact Us">
        <FiMail size={20} />
      </Link>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(o => !o)}
        className="relative p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="Messages"
      >
        <FiMail size={20} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-sky-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-black animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 flex flex-col overflow-hidden"
          style={{ maxHeight: 480 }}>

          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
            <div className="flex items-center gap-2">
              <FiMail size={16} className="text-white"/>
              <span className="font-black text-white text-sm">Customer Messages</span>
              {unread > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-black bg-white/20 text-white">{unread} new</span>
              )}
            </div>
            <Link to="/admin/contact-messages" onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-xs font-bold hover:underline">
              View all →
            </Link>
          </div>

          {/* Message list */}
          <div className="overflow-y-auto flex-1">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <FiMail size={32} className="mb-2 opacity-30"/>
                <p className="text-sm font-medium">No messages yet</p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id}
                  className={`px-4 py-3 border-b border-gray-50 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!msg.is_read ? 'bg-sky-50 dark:bg-sky-900/10' : ''}`}>
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0"
                      style={{ background: !msg.is_read ? '#38bdf820' : '#f3f4f6', color: !msg.is_read ? '#0ea5e9' : '#6b7280' }}>
                      {msg.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-gray-900 dark:text-white text-sm">{msg.name}</span>
                        {!msg.is_read && <span className="w-2 h-2 rounded-full bg-sky-400 flex-shrink-0"/>}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{msg.email}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2 leading-relaxed">{msg.message}</p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-xs text-gray-400">{fmtDate(msg.created_at)}</span>
                        {!msg.is_read && (
                          <button onClick={(e) => handleMarkRead(msg.id, e)}
                            className="text-xs font-bold px-2 py-0.5 rounded-lg transition-all hover:scale-105"
                            style={{ background: '#0d7a5515', color: '#0d7a55' }}>
                            ✓ Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 flex-shrink-0 text-center">
            <Link to="/admin/contact-messages" onClick={() => setIsOpen(false)}
              className="text-sm font-bold hover:underline"
              style={{ color: '#0d7a55' }}>
              Open Messages Page →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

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
              className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-black transition-all hover:scale-105"
              style={{ background: lang === 'km' ? '#0d7a5520' : '#f3f4f6', color: lang === 'km' ? '#0d7a55' : '#374151', border: lang === 'km' ? '1.5px solid #0d7a5540' : '1.5px solid #e5e7eb' }}
              title={lang === 'en' ? 'Switch to Khmer' : 'Switch to English'}
            >
              {lang === 'en' ? '🇰🇭' : '🇺🇸'} {lang === 'en' ? 'KH' : 'EN'}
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

            {/* Message Icon - only for admin */}
            {user?.role === 'admin' && <MessageIcon userRole={user.role} />}

            {/* Auth Buttons */}
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/bookings"
                  className="flex items-center gap-2 text-gray-700 transition-colors hover:text-emerald-700 dark:text-gray-300 dark:hover:text-emerald-400">
                  <IoTicketOutline size={18}/>
                  <span>My Bookings</span>
                </Link>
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
            {user?.role === 'admin' && <MessageIcon userRole={user.role} />}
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
                  <div className="py-2 border-t border-gray-200 dark:border-gray-700"></div>
                  <Link
                    to="/bookings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium"
                  >
                    <IoTicketOutline size={18}/>
                    <span>My Bookings</span>
                  </Link>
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
