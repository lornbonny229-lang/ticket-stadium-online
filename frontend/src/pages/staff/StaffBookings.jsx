import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import StatusBadge from '../../components/shared/StatusBadge';
import { FiSearch, FiRefreshCw, FiEye } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '—';

const StaffBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  useEffect(() => { fetchBookings(); }, [page]);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/staff/bookings', { params: { page } });
      const raw = res.data?.data;
      setBookings(raw?.data || raw || []);
      setMeta(raw?.meta || null);
    } catch {
      // fallback to admin endpoint
      try {
        const res = await api.get('/admin/bookings', { params: { page } });
        const raw = res.data?.data;
        setBookings(raw?.data || raw || []);
        setMeta(raw?.meta || null);
      } catch { toast.error('Failed to load bookings'); }
    }
  };

  const approve = async (b) => {
    const ref = b.payment?.transaction_code;
    if (!window.confirm(ref
      ? `Did the money with reference ${ref} arrive? Approving issues the ticket.`
      : 'No payment reference was sent. Approve only if you received the money.')) return;
    try {
      await api.put(`/staff/bookings/${b.id}/status`, { status: 'confirmed' });
      toast.success('Approved. Ticket issued.');
      fetchBookings();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not approve');
    }
  };

  const filtered = bookings.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = !q || (b.booking_number||'').toLowerCase().includes(q)
      || (b.user?.name||'').toLowerCase().includes(q)
      || (b.event?.event_name||'').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || b.booking_status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Manage Bookings</h1>
            <button onClick={fetchBookings} className="btn-secondary flex items-center gap-2">
              <FiRefreshCw size={15}/> Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search booking, customer, event…" className="input-field pl-9 text-sm"/>
            </div>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)} className="input-field text-sm w-40">
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <p className="text-xs text-gray-400">{filtered.length} booking{filtered.length !== 1 ? 's' : ''}</p>

          {/* Table */}
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 text-xs text-gray-500 uppercase">
                  <tr>
                    {['Booking #','Customer','Event','Seats','Amount','Status','Date',''].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-16 text-gray-400">No bookings found</td></tr>
                  ) : filtered.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3 font-mono text-xs font-bold">{b.booking_number || `#${b.id}`}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{b.user?.name || '—'}</p>
                        <p className="text-xs text-gray-400">{b.user?.email || ''}</p>
                      </td>
                      <td className="px-4 py-3 max-w-[160px] truncate">{b.event?.event_name || '—'}</td>
                      <td className="px-4 py-3">{b.booking_details?.length || 0}</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">${parseFloat(b.total_amount||0).toFixed(2)}</td>
                      <td className="px-4 py-3"><StatusBadge status={b.booking_status}/>
                        {b.booking_status === 'pending' && b.payment && (
                          <p className="text-xs mt-1 text-amber-600">Ref: {b.payment.transaction_code}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{fmtDate(b.created_at)}</td>
                      <td className="px-4 py-3">
                        {b.booking_status === 'pending' && (
                          <button onClick={() => approve(b)}
                            className="mr-2 text-xs font-bold px-2.5 py-1.5 rounded-lg text-white bg-emerald-600">
                            Approve
                          </button>
                        )}
                        <button onClick={() => navigate(`/my-bookings/${b.id}`)}
                          className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg"
                          style={{ background: '#0d7a5515', color: '#0d7a55' }}>
                          <FiEye size={12}/> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default StaffBookings;
