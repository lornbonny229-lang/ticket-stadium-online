import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  IoMenuOutline,
  IoCloseOutline,
  IoGridOutline,
  IoBusinessOutline,
  IoCalendarOutline,
  IoTicketOutline,
  IoReceiptOutline,
  IoPeopleOutline,
  IoStatsChartOutline
} from 'react-icons/io5';
import Header from './Header';

/**
 * AdminLayout - Layout wrapper for admin pages with sidebar
 * @param {ReactNode} children - Page content
 */
const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const navigationItems = [
    { name: 'Dashboard', path: '/admin', icon: IoGridOutline },
    { name: 'Stadiums', path: '/admin/stadiums', icon: IoBusinessOutline },
    { name: 'Events', path: '/admin/events', icon: IoCalendarOutline },
    { name: 'Seats', path: '/admin/seats', icon: IoTicketOutline },
    { name: 'Bookings', path: '/admin/bookings', icon: IoReceiptOutline },
    { name: 'Users', path: '/admin/users', icon: IoPeopleOutline },
    { name: 'Reports', path: '/admin/reports', icon: IoStatsChartOutline }
  ];

  const isActiveRoute = (path) => {
    if (path === '/admin') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex flex-1">
        {/* Mobile Sidebar Toggle */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden fixed bottom-4 right-4 z-50 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-colors"
          aria-label="Toggle sidebar"
        >
          {isSidebarOpen ? <IoCloseOutline size={24} /> : <IoMenuOutline size={24} />}
        </button>

        {/* Sidebar */}
        <aside 
          className={`
            fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
            transform transition-transform duration-300 ease-in-out lg:translate-x-0
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
          style={{ top: '73px' }} // Account for header height
        >
          <nav className="p-4 space-y-2 overflow-y-auto h-full">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActiveRoute(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={closeSidebar}
            style={{ top: '73px' }}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
