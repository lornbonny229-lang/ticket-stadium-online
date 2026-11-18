import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
  FiCreditCard
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import NotificationBell from '../components/shared/NotificationBell';

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const navItems = [
    { path: '/admin', icon: FiHome, label: 'Dashboard', exact: true },
    { path: '/admin/homepage-sections', icon: FiGrid, label: 'Homepage Sections' },
    { path: '/admin/homepage-items', icon: FiBarChart2, label: 'Homepage Items' },
    { path: '/admin/hero-banners', icon: FiGrid, label: 'Hero Banners' },
    { path: '/admin/promotional-offers', icon: FiBarChart2, label: 'Promo Offers' },
    { path: '/admin/stadiums', icon: FiMapPin, label: 'Stadiums' },
    { path: '/admin/events', icon: FiCalendar, label: 'Events' },
    { path: '/admin/seats', icon: FiGrid, label: 'Seats' },
    { path: '/admin/bookings', icon: FiShoppingBag, label: 'Bookings' },
    { path: '/admin/users', icon: FiUsers, label: 'Users' },
    { path: '/admin/reports', icon: FiBarChart2, label: 'Reports' },
    { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
    { path: '/admin/payment-settings', icon: FiCreditCard, label: 'Payment Settings' }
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
                    <span>{item.label}</span>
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
