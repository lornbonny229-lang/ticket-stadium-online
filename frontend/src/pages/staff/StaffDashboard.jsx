import React from 'react';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiCalendar, FiCheckCircle, FiUsers, FiCreditCard } from 'react-icons/fi';

const StaffDashboard = () => {
  const stats = [
    {
      icon: FiCalendar,
      label: 'Today\'s Bookings',
      value: '24',
      color: 'blue'
    },
    {
      icon: FiCheckCircle,
      label: 'Tickets Verified',
      value: '156',
      color: 'green'
    },
    {
      icon: FiUsers,
      label: 'Checked In',
      value: '89',
      color: 'purple'
    },
    {
      icon: FiCreditCard,
      label: 'Payments Processed',
      value: '$4,250',
      color: 'orange'
    }
  ];

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Staff Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Welcome back! Here's what's happening today.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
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
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[stat.color]}`}>
                      <Icon className="text-white" size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-green-500 dark:hover:border-green-500 transition-colors text-left">
                <FiCheckCircle className="text-green-600 dark:text-green-400 mb-2" size={24} />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  Verify Ticket
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Scan or enter ticket code
                </p>
              </button>

              <button className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left">
                <FiUsers className="text-blue-600 dark:text-blue-400 mb-2" size={24} />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  Check-In Visitor
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Mark visitor as checked in
                </p>
              </button>

              <button className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-500 dark:hover:border-purple-500 transition-colors text-left">
                <FiCalendar className="text-purple-600 dark:text-purple-400 mb-2" size={24} />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  View Bookings
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  See all bookings today
                </p>
              </button>
            </div>
          </div>

          {/* Info Note */}
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <p className="text-green-800 dark:text-green-400">
              <strong>Note:</strong> Staff dashboard is under construction. More features coming soon!
            </p>
          </div>
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default StaffDashboard;
