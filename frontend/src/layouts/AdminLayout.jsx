import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { 
  FiHome, 
  FiMapPin, 
  FiCalendar, 
  FiGrid, 
  FiShoppingBag, 
  FiUsers, 
  FiBarChart2,
  FiMenu,
  FiX,
  FiLogOut,
  FiSun,
  FiMoon,
  FiSettings,
  FiCreditCard,
  FiMail
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import NotificationBell from '../components/shared/NotificationBell';

/* ── Admin Message Dropdown ─────────────────────────────────────────────────── */
const AdminMessageIcon = ({ unread, messages, onMarkRead, onRefresh }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '';

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setIsOpen(o => !o); if (!isOpen) onRefresh(); }}
        className="relative rounded-xl p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        aria-label="Messages">
        <FiMail size={20}/>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-sky-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-black animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 flex flex-col overflow-hidden"
          style={{ maxHeight: 460 }}>
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
            <div className="flex items-center gap-2">
              <FiMail size={15} className="text-white"/>
              <span className="font-black text-white text-sm">Messages</span>
              {unread > 0 && <span className="px-2 py-0.5 rounded-full text-xs font-black bg-white/20 text-white">{unread} new</span>}
            </div>
            <Link to="/admin/contact-messages" onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-xs font-bold hover:underline">View all →</Link>
          </div>
          {/* List */}
          <div className="overflow-y-auto flex-1">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <FiMail size={32} className="mb-2 opacity-30"/>
                <p className="text-sm">No messages yet</p>
              </div>
            ) : messages.map(msg => (
              <div key={msg.id}
                className={`px-4 py-3 border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${!msg.is_read ? 'bg-sky-50 dark:bg-sky-900/10' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0"
                    style={{ background: !msg.is_read ? '#38bdf820' : '#f3f4f6', color: !msg.is_read ? '#0ea5e9' : '#6b7280' }}>
                    {msg.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-gray-900 dark:text-white text-sm">{msg.name}</span>
                      {!msg.is_read && <span className="w-2 h-2 rounded-full bg-sky-400"/>}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{msg.email}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">{msg.message}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs text-gray-400">{fmtDate(msg.created_at)}</span>
                      {!msg.is_read && (
                        <button onClick={(e) => { e.stopPropagation(); onMarkRead(msg.id); }}
                          className="text-xs font-bold px-2 py-0.5 rounded-lg"
                          style={{ background: '#0d7a5515', color: '#0d7a55' }}>✓ Read</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 text-center flex-shrink-0">
            <Link to="/admin/contact-messages" onClick={() => setIsOpen(false)}
              className="text-sm font-bold hover:underline" style={{ color: '#0d7a55' }}>
              Open Messages Page →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [adminMessages, setAdminMessages]   = useState([]);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const fetchUnread = async () => {
    try {
      const res = await api.get('/admin/contact-messages');
      const data = res.data?.data;
      setUnreadMessages(data?.unread || 0);
      setAdminMessages((data?.messages || []).slice(0, 5));
    } catch (_) {}
  };

  const handleMarkReadAdmin = async (id) => {
    try {
      await api.put(`/admin/contact-messages/${id}/read`);
      setAdminMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
      setUnreadMessages(prev => Math.max(0, prev - 1));
    } catch (_) {}
  };

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const navItems = [
    { path: '/admin', icon: FiHome, label: 'Dashboard', exact: true },
    { path: '/admin/stadiums', icon: FiMapPin, label: 'Stadiums' },
    { path: '/admin/events', icon: FiCalendar, label: 'Events' },
    { path: '/admin/seats', icon: FiGrid, label: 'Seats' },
    { path: '/admin/bookings', icon: FiShoppingBag, label: 'Bookings' },
    { path: '/admin/users', icon: FiUsers, label: 'Users' },
    { path: '/admin/reports', icon: FiBarChart2, label: 'Reports' },
    { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
    { path: '/admin/payment-settings', icon: FiCreditCard, label: 'Payment Settings' },
    { path: '/admin/contact-messages', icon: FiMail, label: 'Messages', badge: true },
  ];

  return (
    <div className="flex h-screen bg-[#f6f8f7] dark:bg-gray-950">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed lg:static inset-y-0 left-0 z-50 w-64 border-r border-emerald-950 bg-gray-950 text-gray-100 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div className="flex items-center gap-3 text-lg font-bold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl font-black text-sm"
                style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>ET</span>
              <div>
                <p className="font-black text-sm leading-none text-emerald-400">EasyTicket</p>
                <p className="text-xs text-gray-400 leading-none mt-0.5">Admin Panel</p>
              </div>
            </div>
            <button
              onClick={toggleSidebar}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 lg:hidden"
              aria-label="Close sidebar"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-1.5">
              {navItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.exact}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-300 font-semibold shadow-sm ring-1 ring-inset ring-emerald-400/15'
                            : 'text-gray-400 hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    <item.icon size={20} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && unreadMessages > 0 && (
                      <span className="ml-auto px-2 py-0.5 rounded-full text-xs font-black"
                        style={{ background: '#38bdf8', color: '#0f172a' }}>
                        {unreadMessages}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Info */}
          <div className="border-t border-white/10 p-4">
            {/* Back to Homepage Button */}
            <button
              onClick={() => window.open('/', '_blank')}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-gray-950 transition-colors hover:bg-emerald-400"
            >
              🌐 View Website
            </button>
            
            <div className="mb-3 border-b border-white/10 pb-3">
              <p className="text-sm text-gray-500">Logged in as</p>
              <p className="font-semibold text-white">{user?.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-red-300 transition-colors hover:bg-red-500/10"
            >
              <FiLogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white/90 px-6 py-4 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <div className="flex items-center justify-between">
            <button
              onClick={toggleSidebar}
              className="rounded-xl p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
              aria-label="Toggle sidebar"
            >
              <FiMenu size={24} />
            </button>
            
            <div className="flex-1 lg:flex-none"></div>

            <div className="flex items-center gap-4">
              {/* Message Icon Dropdown */}
              <AdminMessageIcon unread={unreadMessages} messages={adminMessages} onMarkRead={handleMarkReadAdmin} onRefresh={fetchUnread}/>

              {/* Notification Bell */}
              <NotificationBell />
              
              <button
                onClick={toggleTheme}
                className="rounded-xl p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label="Toggle theme"
              >
                {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}
    </div>
  );
};

export default AdminLayout;
