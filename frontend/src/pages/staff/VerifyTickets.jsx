import React, { useState } from 'react';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiSearch } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const VerifyTickets = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/tickets/verify', {
        qr_code: JSON.stringify({ ticket_code: code.trim() })
      });
      setResult(res.data);
      res.data?.data?.is_valid ? toast.success('✅ Ticket is VALID') : toast.error('❌ Ticket is INVALID');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
    setLoading(false);
  };

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-6 max-w-2xl mx-auto">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Verify Tickets</h1>
            <p className="text-gray-500 mt-1">Enter a ticket code to verify its validity</p>
          </div>

          <div className="card">
            <form onSubmit={handleVerify} className="flex gap-3">
              <div className="relative flex-1">
                <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input type="text" value={code} onChange={e => setCode(e.target.value)}
                  placeholder="Enter ticket code e.g. STD-123456"
                  className="input-field pl-9" autoFocus/>
              </div>
              <button type="submit" disabled={loading} className="btn-primary px-6">
                {loading ? '…' : 'Verify'}
              </button>
            </form>
          </div>

          {result && (
            <div className={`card border-2 ${result.data?.is_valid ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-red-400 bg-red-50 dark:bg-red-900/20'}`}>
              <p className={`text-2xl font-black mb-3 ${result.data?.is_valid ? 'text-green-700' : 'text-red-700'}`}>
                {result.data?.is_valid ? '✅ Valid Ticket' : '❌ Invalid Ticket'}
              </p>
              {result.data?.booking && (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Customer', result.data.booking.user?.name],
                    ['Booking #', result.data.booking.booking_number],
                    ['Event', result.data.booking.event?.event_name],
                    ['Status', result.data.booking.booking_status],
                    ['Seats', result.data.booking.booking_details?.length + ' seat(s)'],
                    ['Amount', '$' + parseFloat(result.data.booking.total_amount||0).toFixed(2)],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-white dark:bg-gray-800 p-3 rounded-xl">
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="font-black text-gray-900 dark:text-white">{value || '—'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default VerifyTickets;
