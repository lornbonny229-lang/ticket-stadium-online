import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import Alert from '../../components/shared/Alert';
import BackButton from '../../components/shared/BackButton';
import { getBookings, cancelBooking } from '../../services/bookingService';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { IoTicketOutline, IoCalendarOutline, IoCloseCircle, IoSearchOutline } from 'react-icons/io5';
import { FiFilter, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { imageUrl } from '../../utils/imageUrl';

const BookingHistory = () => {
  const navigate = useNavigate();
  const [bookings, setBookings]       = useState([]);
  const [error, setError]             = useState(null);
  const [alert, setAlert]             = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // ── Filters ──
  const [search, setSearch]       = useState('');
  const [fromDate, setFromDate]   = useState('');
  const [toDate, setToDate]       = useState('');
  const [statusFilter, setStatus] = useState('all');

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setError(null);
    try {
      const { data, error: apiError } = await getBookings();
      if (apiError) { setError(apiError); return; }
      const raw = data?.data?.data ?? data?.data ?? data ?? [];
      setBookings(Array.isArray(raw) ? raw : []);
    } catch { setError('Failed to load bookings'); }
  };

  // ── Client-side filtering ──
  const filtered = bookings.filter(b => {
    const eventName = b.event?.event_name?.toLowerCase() || '';
    const bookingNum = (b.booking_number || `#${b.id}`).toLowerCase();
    const matchSearch = !search || eventName.includes(search.toLowerCase()) || bookingNum.includes(search.toLowerCase());
    const bookingDate = new Date(b.booking_date || b.created_at);
    const matchFrom = !fromDate || bookingDate >= new Date(fromDate);
    const matchTo   = !toDate   || bookingDate <= new Date(toDate + 'T23:59:59');
    const matchStatus = statusFilter === 'all' || b.booking_status?.toLowerCase() === statusFilter;
    return matchSearch && matchFrom && matchTo && matchStatus;
  });

  const clearFilters = () => { setSearch(''); setFromDate(''); setToDate(''); setStatus('all'); };
  const hasFilters = search || fromDate || toDate || statusFilter !== 'all';

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    setAlert(null);
    const { data, error: apiError } = await cancelBooking(bookingId);
    setCancellingId(null);
    if (apiError) { setAlert({ type: 'error', message: apiError }); }
    else { toast.success('Booking cancelled successfully'); fetchBookings(); }
  };

  return (
    <CustomerLayout>
      <div className="mb-6">
        <BackButton to="/" label="Back to Home"/>
        <h1 className="text-4xl font-black text-gray-900 dark:text-white mt-3 mb-1">Booking History</h1>
        <p className="text-gray-500">View and manage all your bookings</p>
      </div>

      {alert && (
        <div className="mb-4">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)}/>
        </div>
      )}

      {/* ── Search & Filter Bar ── */}
      <div className="card mb-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <FiFilter size={16} className="text-emerald-600"/>
          <span className="font-black text-gray-900 dark:text-white">Search & Filter</span>
          {hasFilters && (
            <button onClick={clearFilters}
              className="ml-auto flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-lg"
              style={{ background: '#ef444415', color: '#ef4444' }}>
              <FiX size={12}/> Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search by event / booking number */}
          <div className="relative sm:col-span-2 lg:col-span-1">
            <IoSearchOutline size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Event name or booking #"
              className="input-field pl-9 text-sm"/>
          </div>

          {/* From date */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">From Date</label>
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
              className="input-field text-sm"/>
          </div>

          {/* To date */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">To Date</label>
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
              className="input-field text-sm"/>
          </div>

          {/* Status filter */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)} className="input-field text-sm">
              <option value="all">All Statuses</option>
              <option value="confirmed">✅ Confirmed</option>
              <option value="pending">⏳ Pending</option>
              <option value="cancelled">❌ Cancelled</option>
            </select>
          </div>
        </div>

        {/* Result count */}
        <p className="text-xs text-gray-400 font-semibold">
          Showing {filtered.length} of {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
          {hasFilters && ' (filtered)'}
        </p>
      </div>

      {/* ── Error ── */}
      {error ? (
        <div className="text-center py-20">
          <p className="text-red-500 mb-4">{error}</p>
          <button onClick={fetchBookings} className="btn-primary">Try Again</button>
        </div>

      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <IoTicketOutline size={56} className="mx-auto text-gray-300 mb-4"/>
          <p className="text-gray-500 text-lg mb-2">
            {hasFilters ? 'No bookings match your filters' : 'No bookings yet'}
          </p>
          {hasFilters
            ? <button onClick={clearFilters} className="btn-secondary">Clear Filters</button>
            : <button onClick={() => navigate('/events')} className="btn-primary">Browse Events</button>
          }
        </div>

      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const event       = booking.event;
            const isPending   = booking.booking_status?.toLowerCase() === 'pending';
            const isConfirmed = booking.booking_status?.toLowerCase() === 'confirmed';
            const isCancelled = booking.booking_status?.toLowerCase() === 'cancelled';

            return (
              <div key={booking.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Event image */}
                  <div className="md:w-44 h-28 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700">
                    <img
                      src={event?.event_image ? imageUrl(event.event_image) : 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=400&q=80'}
                      alt={event?.event_name}
                      className="w-full h-full object-cover"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=400&q=80'; }}
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2 gap-3">
                      <div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">{event?.event_name || 'Event'}</h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{booking.booking_number || `#${booking.id}`}</p>
                      </div>
                      <StatusBadge status={booking.booking_status}/>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-sm">
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Event Date</p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                          <IoCalendarOutline size={13}/>{formatDate(event?.event_date)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Booked On</p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {formatDate(booking.booking_date || booking.created_at)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Seats</p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">{booking.booking_details?.length || 0} seat(s)</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Total</p>
                        <p className="font-black text-emerald-600">{formatCurrency(booking.total_amount)}</p>
                      </div>
                    </div>

                    {/* Seat numbers */}
                    {booking.booking_details?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {booking.booking_details.map((d, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-lg text-xs font-bold"
                            style={{ background: '#0d7a5515', color: '#0d7a55' }}>
                            {d.seat?.seat_number || `Seat ${i+1}`}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      {isConfirmed && (
                        <button onClick={() => navigate(`/my-bookings/${booking.id}`)} className="btn-primary text-sm py-2">
                          <IoTicketOutline className="inline mr-1.5" size={15}/>View Ticket
                        </button>
                      )}
                      {isPending && (
                        <>
                          <button onClick={() => navigate(`/payment/${booking.id}`)} className="btn-primary text-sm py-2">
                            Complete Payment
                          </button>
                          <button onClick={() => handleCancelBooking(booking.id)} disabled={cancellingId === booking.id}
                            className="btn-danger text-sm py-2 min-w-[100px] flex items-center justify-center gap-1">
                            {cancellingId === booking.id
                              ? <LoadingSpinner size="sm"/>
                              : <><IoCloseCircle size={15}/>Cancel</>}
                          </button>
                        </>
                      )}
                      {isCancelled && (
                        <span className="text-xs text-gray-400 italic">Booking cancelled</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CustomerLayout>
  );
};

export default BookingHistory;
