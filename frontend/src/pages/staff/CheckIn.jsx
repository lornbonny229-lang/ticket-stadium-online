import React, { useState } from 'react';
import StaffLayout from '../../layouts/StaffLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiSearch, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CheckIn = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [checkedIn, setCheckedIn] = useState([]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/tickets/verify', {
        qr_code: JSON.stringify({ ticket_code: code.trim() })
      });
      const data = res.data?.data;
      setResult({ ...res.data, timestamp: new Date().toLocaleTimeString() });
      if (data?.is_valid) {
        toast.success('✅ Ticket verified — customer checked in!');
        setCheckedIn(prev => [{
          code: code.trim(),
          customer: data.booking?.user?.name || 'Unknown',
          event: data.booking?.event?.event_name || 'Unknown',
          time: new Date().toLocaleTimeString(),
          valid: true,
        }, ...prev.slice(0, 19)]);
      } else {
        toast.error('❌ Invalid or already used ticket');
        setCheckedIn(prev => [{
          code: code.trim(), customer: '—', event: '—',
          time: new Date().toLocaleTimeString(), valid: false,
        }, ...prev.slice(0, 19)]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
      setResult({ success: false, message: err.response?.data?.message || 'Error' });
    }
    setLoading(false);
    setCode('');
  };

  return (
    <ProtectedRoute staffOnly={true}>
      <StaffLayout>
        <div className="space-y-6 max-w-3xl mx-auto">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Customer Check-In</h1>
            <p className="text-gray-500 mt-1">Scan or type ticket code to check in customers</p>
          </div>

          {/* Scan form */}
          <div className="card">
            <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FiSearch size={18} className="text-emerald-600"/> Verify Ticket
            </h2>
            <form onSubmit={handleVerify} className="flex gap-3">
              <input
                type="text" value={code} onChange={e => setCode(e.target.value)}
                placeholder="Scan QR or type ticket code e.g. STD-123456"
                className="input-field flex-1" autoFocus/>
              <button type="submit" disabled={loading} className="btn-primary px-6">
                {loading ? '…' : 'Check In'}
              </button>
            </form>
            <p className="text-xs text-gray-400 mt-2">
              Connect a USB barcode scanner to automatically submit when scanned
            </p>
          </div>

          {/* Last result */}
          {result && (
            <div className={`card border-2 ${result.data?.is_valid ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-red-400 bg-red-50 dark:bg-red-900/20'}`}>
              <div className="flex items-start gap-4">
                {result.data?.is_valid
                  ? <FiCheckCircle size={40} className="text-green-500 flex-shrink-0"/>
                  : <FiXCircle size={40} className="text-red-500 flex-shrink-0"/>}
                <div>
                  <p className={`text-xl font-black ${result.data?.is_valid ? 'text-green-700' : 'text-red-700'}`}>
                    {result.data?.is_valid ? '✅ VALID — Check In Successful' : '❌ INVALID Ticket'}
                  </p>
                  {result.data?.booking && (
                    <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                      <p><span className="text-gray-500">Customer:</span> <strong>{result.data.booking.user?.name}</strong></p>
                      <p><span className="text-gray-500">Booking:</span> <strong>{result.data.booking.booking_number}</strong></p>
                      <p><span className="text-gray-500">Event:</span> <strong>{result.data.booking.event?.event_name}</strong></p>
                      <p><span className="text-gray-500">Status:</span> <strong>{result.data.booking.booking_status}</strong></p>
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2">Checked at {result.timestamp}</p>
                </div>
              </div>
            </div>
          )}

          {/* Check-in log */}
          {checkedIn.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-black text-gray-900 dark:text-white mb-3">
                Check-In Log <span className="text-sm font-normal text-gray-400">({checkedIn.length} this session)</span>
              </h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {checkedIn.map((c, i) => (
                  <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm ${c.valid ? 'bg-green-50 dark:bg-green-900/10' : 'bg-red-50 dark:bg-red-900/10'}`}>
                    <span>{c.valid ? '✅' : '❌'}</span>
                    <span className="font-mono font-bold text-xs">{c.code}</span>
                    <span className="flex-1 font-semibold">{c.customer}</span>
                    <span className="text-gray-400 text-xs">{c.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </StaffLayout>
    </ProtectedRoute>
  );
};

export default CheckIn;
