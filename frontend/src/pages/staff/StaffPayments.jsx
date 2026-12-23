import React, { useState, useEffect } from 'react';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiRefreshCw, FiSearch } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';

const STATUS_COLORS = {
  completed: { bg: '#0d7a5515', color: '#0d7a55' },
  pending:   { bg: '#f59e0b15', color: '#d97706' },
  refunded:  { bg: '#3b82f615', color: '#3b82f6' },
  failed:    { bg: '#ef444415', color: '#ef4444' },
};

const StaffPayments = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatus] = useState('all');

  useEffect(() => { fetchPayments(); }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/staff/payments');
      const raw = res.data?.data;
      setPayments(raw?.data || raw || []);
    } catch {
      // fallback: load from admin bookings with payment info
      try {
        const res = await api.get('/admin/bookings');
        const bookings = res.data?.data?.data || res.data?.data || [];
        setPayments(bookings.filter(b => b.payment).map(b => ({
          id: b.payment?.id,
          transaction_code: b.payment?.transaction_code,
          payment_method: b.payment?.payment_method,
          amount: b.payment?.amount,
          payment_status: b.payment?.payment_status,
          created_at: b.payment?.created_at,
          customer_name: b.user?.name,
          customer_email: b.user?.email,
          event_name: b.event?.event_name,
          booking_number: b.booking_number,
        })));
      } catch { toast.error('Failed to load payments'); }
    }
  };

  const filtered = payments.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q
      || (p.transaction_code||'').toLowerCase().includes(q)
      || (p.customer_name||'').toLowerCase().includes(q)
      || (p.booking_number||'').toLowerCase().includes(q)
      || (p.event_name||'').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || p.payment_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = filtered.filter(p => p.payment_status === 'completed').reduce((s, p) => s + parseFloat(p.amount||0), 0);

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Payment Transactions</h1>
            <button onClick={fetchPayments} className="btn-secondary flex items-center gap-2">
              <FiRefreshCw size={15}/> Refresh
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total', value: payments.length, color: '#6b7280' },
              { label: 'Completed', value: payments.filter(p=>p.payment_status==='completed').length, color: '#0d7a55' },
              { label: 'Pending', value: payments.filter(p=>p.payment_status==='pending').length, color: '#f59e0b' },
              { label: 'Revenue', value: '$'+totalRevenue.toFixed(2), color: '#3b82f6' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card text-center">
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                <p className="text-xl font-black" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search transaction, customer, event…" className="input-field pl-9 text-sm"/>
            </div>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)} className="input-field text-sm w-40">
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {/* Table */}
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 text-xs text-gray-500 uppercase">
                  <tr>
                    {['Transaction','Customer','Event','Method','Amount','Status','Date'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-16 text-gray-400">No payments found</td></tr>
                  ) : filtered.map((p, i) => {
                    const sc = STATUS_COLORS[p.payment_status] || STATUS_COLORS.pending;
                    return (
                      <tr key={p.id || i} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-4 py-3 font-mono text-xs">{p.transaction_code || '—'}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{p.customer_name || '—'}</p>
                          <p className="text-xs text-gray-400">{p.customer_email || ''}</p>
                        </td>
                        <td className="px-4 py-3 max-w-[150px] truncate">{p.event_name || '—'}</td>
                        <td className="px-4 py-3 font-semibold">{(p.payment_method||'—').replace('_',' ')}</td>
                        <td className="px-4 py-3 font-black text-emerald-600">${parseFloat(p.amount||0).toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-black capitalize"
                            style={{ background: sc.bg, color: sc.color }}>
                            {p.payment_status || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{fmtDate(p.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default StaffPayments;
