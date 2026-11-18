import React, { useState, useEffect } from 'react';
import { FiUsers, FiCalendar, FiShoppingCart, FiDollarSign, FiMapPin, FiTrendingUp, FiCreditCard, FiActivity } from 'react-icons/fi';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import AdminLayout from '../../layouts/AdminLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import StatusBadge from '../../components/shared/StatusBadge';
import { getDashboardStats } from '../../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await getDashboardStats();
      console.log('Raw API response:', data); // Debug
      
      if (err) {
        setError(err);
        console.error('Dashboard error:', err);
      } else {
        // Extract the actual data from the nested structure
        const actualData = data?.data || data;
        console.log('Extracted stats:', actualData); // Debug
        console.log('Total bookings:', actualData?.total_bookings); // Debug
        setStats(actualData);
      }
    } catch (err) {
      console.error('Exception:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Sample data for charts (replace with real data from stats)
  const monthlyRevenueData = stats?.monthly_revenue?.map(item => ({
    month: new Date(item.year, item.month - 1).toLocaleDateString('en-US', { month: 'short' }),
    revenue: parseFloat(item.total || 0),
    bookings: 0
  })) || [
    { month: 'Jan', revenue: 0, bookings: 0 },
    { month: 'Feb', revenue: 0, bookings: 0 },
    { month: 'Mar', revenue: 0, bookings: 0 },
    { month: 'Apr', revenue: 0, bookings: 0 },
    { month: 'May', revenue: 0, bookings: 0 },
    { month: 'Jun', revenue: 0, bookings: 0 }
  ];

  // Add booking counts to revenue data
  if (stats?.monthly_bookings) {
    stats.monthly_bookings.forEach(item => {
      const monthName = new Date(item.year, item.month - 1).toLocaleDateString('en-US', { month: 'short' });
      const dataPoint = monthlyRevenueData.find(d => d.month === monthName);
      if (dataPoint) {
        dataPoint.bookings = item.count || 0;
      }
    });
  }

  const eventDistributionData = [
    { name: 'Concerts', value: 35, color: '#3B82F6' },
    { name: 'Sports', value: 45, color: '#10B981' },
    { name: 'Shows', value: 15, color: '#F59E0B' },
    { name: 'Others', value: 5, color: '#EF4444' }
  ];

  const topEventsData = [
    { event: 'Concert Night', tickets: 450, revenue: 45000 },
    { event: 'Football Match', tickets: 380, revenue: 38000 },
    { event: 'Basketball Game', tickets: 320, revenue: 32000 },
    { event: 'Music Festival', tickets: 280, revenue: 28000 }
  ];

  const recentBookings = stats?.recent_bookings?.map(booking => ({
    id: booking.booking_number || `#BK${String(booking.id).padStart(3, '0')}`,
    customer: booking.user_name || 'N/A',
    event: booking.event_name || 'N/A',
    seats: 'Multiple', // You can add seat details later
    amount: parseFloat(booking.total_amount || 0),
    status: booking.booking_status || 'pending',
    date: new Date(booking.booking_date || booking.created_at).toLocaleDateString('en-US')
  })) || [];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.total_users || 0,
      change: '+12.5%',
      icon: FiUsers,
      gradient: 'from-blue-500 to-blue-600',
      iconBg: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgLight: 'bg-blue-50 dark:bg-blue-900/10'
    },
    {
      title: 'Total Events',
      value: stats?.total_events || 0,
      change: '+8.3%',
      icon: FiCalendar,
      gradient: 'from-green-500 to-green-600',
      iconBg: 'bg-green-500',
      textColor: 'text-green-600',
      bgLight: 'bg-green-50 dark:bg-green-900/10'
    },
    {
      title: 'Total Stadiums',
      value: stats?.total_stadiums || 0,
      change: '+2.1%',
      icon: FiMapPin,
      gradient: 'from-purple-500 to-purple-600',
      iconBg: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgLight: 'bg-purple-50 dark:bg-purple-900/10'
    },
    {
      title: 'Total Bookings',
      value: stats?.total_bookings || 0,
      change: '+23.7%',
      icon: FiShoppingCart,
      gradient: 'from-yellow-500 to-yellow-600',
      iconBg: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgLight: 'bg-yellow-50 dark:bg-yellow-900/10'
    },
    {
      title: 'Tickets Sold',
      value: stats?.tickets_sold || stats?.total_bookings || 0,
      change: '+18.4%',
      icon: FiCreditCard,
      gradient: 'from-pink-500 to-pink-600',
      iconBg: 'bg-pink-500',
      textColor: 'text-pink-600',
      bgLight: 'bg-pink-50 dark:bg-pink-900/10'
    },
    {
      title: 'Total Revenue',
      value: `$${parseFloat(stats?.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: '+15.8%',
      icon: FiDollarSign,
      gradient: 'from-indigo-500 to-indigo-600',
      iconBg: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgLight: 'bg-indigo-50 dark:bg-indigo-900/10'
    }
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header with Welcome Message */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <span className="inline-flex p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                <FiActivity className="text-white" size={28} />
              </span>
              Dashboard Overview
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Welcome back! Here's what's happening today.</p>
          </div>
          <button
            onClick={fetchDashboardStats}
            className="btn-primary flex items-center gap-2"
          >
            <FiActivity size={18} />
            Refresh Data
          </button>
        </div>

        {error && (
          <Alert type="error" message={error} onClose={() => setError(null)} />
        )}

        {/* Stat Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${card.iconBg} bg-opacity-10`}>
                      <Icon className={card.textColor} size={24} />
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-600 dark:text-green-400">
                      <FiTrendingUp size={16} />
                      {card.change}
                    </span>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      {card.title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {card.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Revenue Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FiDollarSign className="text-green-600" />
              Monthly Revenue & Bookings
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyRevenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Event Distribution Pie Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FiCalendar className="text-purple-600" />
              Event Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={eventDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {eventDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Events Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FiTrendingUp className="text-blue-600" />
            Top Selling Events
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topEventsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis dataKey="event" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Legend />
              <Bar dataKey="tickets" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Bookings Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiShoppingCart className="text-yellow-600" />
              Recent Bookings
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Seats</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {booking.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {booking.customer}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {booking.event}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {booking.seats}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">
                      ${booking.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {booking.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
