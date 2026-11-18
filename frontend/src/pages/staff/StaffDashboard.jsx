import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiCalendar, FiCheckCircle, FiUsers, FiCreditCard, FiSearch, FiClock, FiTrendingUp } from 'react-icons/fi';
import { useNotifications } from '../../contexts/NotificationContext';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const StaffDashboard = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayBookings: 0,
    ticketsVerified: 0,
    checkedIn: 0,
    totalRevenue: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [ticketCode, setTicketCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch bookings for today
      const response = await api.get('/bookings');
      const bookings = response.data.data?.data || response.data.data || [];
      
      // Filter today's bookings
      const today = new Date().toDateString();
      const todayBookings = bookings.filter(b => 
        new Date(b.created_at).toDateString() === today
      );
      
      // Calculate stats
      setStats({
        todayBookings: todayBookings.length,
        ticketsVerified: todayBookings.filter(b => b.status === 'confirmed').length,
        checkedIn: 0, // This would come from a check-in system
        totalRevenue: todayBookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0)
      });
      
      // Set recent bookings (last 5)
      setRecentBookings(bookings.slice(0, 5));
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTicket = async (e) => {
    e.preventDefault();
    if (!ticketCode.trim()) {
      toast.error('Please enter a ticket code');
      return;
    }

    setVerifying(true);
    try {
      // Search for ticket in bookings
      const response = await api.get('/bookings');
      const bookings = response.data.data?.data || response.data.data || [];
      
      const booking = bookings.find(b => 
        b.booking_number === ticketCode || 
        b.id.toString() === ticketCode
      );

      if (booking) {
        if (booking.status === 'confirmed') {
          toast.success(`✅ Ticket Valid! Booking ${booking.booking_number}`);
          addNotification({
            title: '✅ Ticket Verified',
            message: `Booking ${booking.booking_number} verified successfully`,
            icon: '🎫'
          });
          setTicketCode('');
          fetchDashboardData(); // Refresh stats
        } else {
          toast.error(`❌ Ticket Status: ${booking.status}`);
        }
      } else {
        toast.error('❌ Ticket not found');
      }
    } catch (error) {
      console.error('Error verifying ticket:', error);
      toast.error('Failed to verify ticket');
    } finally {
      setVerifying(false);
    }
  };

  const statCards = [
    {
      icon: FiCalendar,
      label: 'Today\'s Bookings',
      value: stats.todayBookings,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      icon: FiCheckCircle,
      label: 'Tickets Verified',
      value: stats.ticketsVerified,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600 dark:text-green-400'
    },
    {
      icon: FiUsers,
      label: 'Checked In',
      value: stats.checkedIn,
      color: 'purple',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      iconColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      icon: FiCreditCard,
      label: 'Today\'s Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      color: 'orange',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      iconColor: 'text-orange-600 dark:text-orange-400'
    }
  ];

  if (loading) {
    return (
      <ProtectedRoute staffOnly={true}>
        <StaffLayout>
          <div className="flex items-center justify-center min-h-[60vh]">
            <LoadingSpinner size="lg" />
          </div>
        </StaffLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Staff Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Welcome back! Here's what's happening today.
              </p>
            </div>
            <button 
              onClick={fetchDashboardData}
              className="btn-secondary flex items-center gap-2"
            >
              <FiTrendingUp size={18} />
              Refresh
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className={`${stat.bgColor} rounded-xl p-6 border border-gray-200 dark:border-gray-700`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {stat.label}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <Icon className={stat.iconColor} size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Ticket Verification */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <FiCheckCircle className="text-green-600" />
              Quick Ticket Verification
            </h2>
            <form onSubmit={handleVerifyTicket} className="flex gap-3">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  placeholder="Enter booking number or ID (e.g., BK-2026-0001)"
                  className="input-field pl-10"
                  disabled={verifying}
                />
              </div>
              <button 
                type="submit"
                disabled={verifying}
                className="btn-primary flex items-center gap-2 min-w-[140px] justify-center"
              >
                {verifying ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <FiCheckCircle size={18} />
                    Verify Ticket
                  </>
                )}
              </button>
            </form>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              💡 Tip: You can scan QR codes or manually enter booking numbers
            </p>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <FiClock className="text-blue-600" />
                Recent Bookings
              </h2>
            </div>
            
            {recentBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Booking #
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Event
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                          {booking.booking_number || `#${booking.id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {booking.user?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {booking.event?.event_name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                          ${parseFloat(booking.total_amount || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={booking.status || booking.booking_status} />
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {new Date(booking.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">No recent bookings</p>
              </div>
            )}
          </div>
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default StaffDashboard;
