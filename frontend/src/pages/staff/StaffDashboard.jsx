import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiCalendar, FiCheckCircle, FiUsers, FiCreditCard, FiSearch, FiRefreshCw } from 'react-icons/fi';
import StatusBadge from '../../components/shared/StatusBadge';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const fmtCurrency = (n) => '$' + parseFloat(n || 0).toFixed(2);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const StaffDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [ticketCode, setTicketCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/staff/stats');
      setStats(res.data?.data);
    } catch {
      // fallback to admin endpoint
      try {
        const res = await api.get('/admin/dashboard/stats');
        setStats(res.data?.data);
      } catch { toast.error('Failed to load stats'); }
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await api.post('/tickets/verify', { qr_code: JSON.stringify({ ticket_code: ticketCode.trim() }) });
      setVerifyResult(res.data);
      if (res.data?.data?.is_valid) toast.success('✅ Ticket is valid!');
      else toast.error('❌ Invalid ticket');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
    setVerifying(false);
  };

  const statCards = [
    { label: "Today's Bookings", value: stats?.today_bookings ?? stats?.todayBookings ?? 0, icon: FiCalendar, color: '#3b82f6' },
    { label: 'Total Bookings', value: stats?.total_bookings ?? stats?.total_bookings ?? 0, icon: FiUsers, color: '#10b981' },
    { label: 'Confirmed', value: stats?.confirmed ?? 0, icon: FiCheckCircle, color: '#0d7a55' },
    { label: "Today's Revenue", value: fmtCurrency(stats?.today_revenue ?? 0), icon: FiCreditCard, color: '#f59e0b' },
  ];

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white">Staff Dashboard</h1>
              <p className="text-gray-500 mt-1">Manage bookings, verify tickets and check-in customers</p>
            </div>
            <button onClick={fetchStats} className="btn-secondary flex items-center gap-2">
              <FiRefreshCw size={16}/> Refresh
            </button>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-gray-500">{label}</p>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: color + '15' }}>
                    <Icon size={18} style={{ color }}/>
                  </div>
                </div>
                <p className="text-2xl font-black text-gray-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick ticket verify */}
            <div className="card">
              <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FiSearch size={18} className="text-emerald-600"/> Quick Ticket Verify
              </h2>
              <form onSubmit={handleVerify} className="flex gap-2 mb-4">
                <input
                  type="text" value={ticketCode} onChange={e => setTicketCode(e.target.value)}
                  placeholder="Enter ticket code e.g. STD-123456"
                  className="input-field flex-1 text-sm"/>
                <button type="submit" disabled={verifying} className="btn-primary px-4">
                  {verifying ? '...' : 'Verify'}
                </button>
              </form>
              {verifyResult && (
                <div className={`p-4 rounded-xl text-sm ${verifyResult.data?.is_valid ? 'bg-green-50 dark:bg-green-900/20 border border-green-200' : 'bg-red-50 dark:bg-red-900/20 border border-red-200'}`}>
                  <p className={`font-black mb-1 ${verifyResult.data?.is_valid ? 'text-green-700' : 'text-red-700'}`}>
                    {verifyResult.data?.is_valid ? '✅ Valid Ticket' : '❌ Invalid Ticket'}
                  </p>
                  {verifyResult.data?.booking && (
                    <div className="text-xs text-gray-600 dark:text-gray-300 space-y-0.5">
                      <p><strong>Customer:</strong> {verifyResult.data.booking.user?.name}</p>
                      <p><strong>Event:</strong> {verifyResult.data.booking.event?.event_name}</p>
                      <p><strong>Booking:</strong> {verifyResult.data.booking.booking_number}</p>
                      <p><strong>Status:</strong> {verifyResult.data.booking.booking_status}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="card">
              <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'View All Bookings', icon: '📋', path: '/staff/bookings' },
                  { label: 'Verify Tickets', icon: '✅', path: '/staff/verify' },
                  { label: 'Check-In', icon: '👥', path: '/staff/checkin' },
                  { label: 'View Payments', icon: '💳', path: '/staff/payments' },
                ].map(a => (
                  <button key={a.path} onClick={() => navigate(a.path)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all">
                    <span className="text-2xl">{a.icon}</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 text-center">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recent bookings */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-gray-900 dark:text-white">Recent Bookings</h2>
              <button onClick={() => navigate('/staff/bookings')} className="text-sm text-emerald-600 font-semibold hover:underline">View all →</button>
            </div>
            {(stats?.recent_bookings || []).length === 0 ? (
              <p className="text-gray-400 text-center py-8">No bookings yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs text-gray-400 uppercase border-b dark:border-gray-700">
                    <th className="pb-3">Booking</th><th className="pb-3">Customer</th>
                    <th className="pb-3">Event</th><th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th><th className="pb-3">Date</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {(stats?.recent_bookings || []).map(b => (
                      <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="py-3 font-mono text-xs">{b.booking_number || `#${b.id}`}</td>
                        <td className="py-3">{b.user_name || b.user?.name || '—'}</td>
                        <td className="py-3 max-w-[150px] truncate">{b.event_name || b.event?.event_name || '—'}</td>
                        <td className="py-3 font-bold text-emerald-600">${parseFloat(b.total_amount||0).toFixed(2)}</td>
                        <td className="py-3"><StatusBadge status={b.booking_status}/></td>
                        <td className="py-3 text-gray-400">{fmtDate(b.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default StaffDashboard;
