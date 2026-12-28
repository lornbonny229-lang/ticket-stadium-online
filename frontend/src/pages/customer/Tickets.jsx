import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import BackButton from '../../components/shared/BackButton';
import { getTickets, getTicketByBookingId } from '../../services/ticketService';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { FiDownload, FiMapPin, FiCalendar, FiClock, FiUser, FiCreditCard, FiHash, FiGrid } from 'react-icons/fi';
import { IoTicketOutline } from 'react-icons/io5';
import InvoiceDownload from '../../components/shared/InvoiceDownload';

const BACKEND = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtTime = (t) => t ? t.substring(0, 5) : '—';

const Tickets = () => {
  const { bookingId: routeBookingId, id } = useParams();
  const bookingId = routeBookingId || id;
  const navigate  = useNavigate();
  const [items, setItems]   = useState([]);   // array of booking objects
  const [error, setError]   = useState(null);
  const printRef            = useRef(null);

  useEffect(() => { fetchTickets(); }, [bookingId]);

  const fetchTickets = async () => {
    setError(null);
    try {
      const result = bookingId ? await getTicketByBookingId(bookingId) : await getTickets();
      const { data, error: apiError } = result;

      if (apiError) {
        if (apiError.includes('403') || apiError.includes('Unauthorized') || apiError.includes('belong')) {
          navigate('/my-bookings', { replace: true });
          toast.error('That booking does not belong to your account.');
        } else {
          setError(apiError);
        }
        return;
      }

      // API returns booking object(s) with nested event/seats/ticket
      const raw = data?.data ?? data;
      if (raw == null) { setItems([]); return; }
      setItems(Array.isArray(raw) ? raw : [raw]);
    } catch { setError('Failed to load ticket'); }
  };

  if (error) return (
    <CustomerLayout>
      <div className="text-center py-20">
        <IoTicketOutline size={56} className="mx-auto text-gray-300 mb-4"/>
        <p className="text-red-500 font-semibold mb-4">{error}</p>
        <button onClick={fetchTickets} className="btn-primary">Try Again</button>
      </div>
    </CustomerLayout>
  );

  return (
    <CustomerLayout>
      <div className="mb-6">
        <BackButton to="/my-bookings" label="Back to Bookings"/>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-3 mb-1">
          {bookingId ? 'Your Ticket' : 'My Tickets'}
        </h1>
        <p className="text-gray-500 text-sm">Present the QR code at the venue entrance</p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <IoTicketOutline size={56} className="mx-auto text-gray-300 mb-4"/>
          <p className="text-gray-500">No tickets found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {items.map((booking) => {
            const event   = booking?.event;
            const stadium = event?.stadium;
            const ticket  = booking?.ticket;
            const details = booking?.booking_details || booking?.bookingDetails || [];
            const payment = booking?.payment;

            // Build seat list
            const seats = details.map(d => d?.seat?.seat_number || d?.seat_number).filter(Boolean);
            const seatTypes = [...new Set(details.map(d => d?.seat?.seat_type).filter(Boolean))];

            // QR value — use ticket code or booking number
            const qrValue = ticket?.ticket_code || booking?.booking_number || `BK-${booking?.id}`;

            return (
              <div key={booking.id} ref={printRef}>
                {/* ── Ticket Card ── */}
                <div className="max-w-2xl mx-auto overflow-hidden rounded-3xl shadow-2xl"
                  style={{ background: '#fff', border: '1px solid #e5e7eb' }}>

                  {/* Top green header */}
                  <div className="px-8 py-6 text-white relative overflow-hidden"
                    style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                    <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-10 bg-white"/>
                    <div className="absolute -right-4 -bottom-10 w-32 h-32 rounded-full opacity-10 bg-white"/>
                    <div className="relative z-10 flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-xs font-black">ET</span>
                          <span className="text-white/80 text-xs font-bold tracking-widest uppercase">EasyTicket</span>
                        </div>
                        <h2 className="text-2xl font-black leading-tight mt-2">
                          {event?.event_name || 'Event Ticket'}
                        </h2>
                        <p className="text-white/70 text-sm mt-0.5">Official Event Ticket</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-black"
                          style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)' }}>
                          {booking?.booking_status?.toUpperCase() || 'CONFIRMED'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dashed separator */}
                  <div className="relative flex items-center px-8">
                    <div className="absolute -left-4 w-8 h-8 rounded-full" style={{ background: '#f9fafb' }}/>
                    <div className="flex-1 border-t-2 border-dashed border-gray-200 my-0"/>
                    <div className="absolute -right-4 w-8 h-8 rounded-full" style={{ background: '#f9fafb' }}/>
                  </div>

                  {/* Main ticket body */}
                  <div className="px-8 py-6 grid grid-cols-2 gap-6">

                    {/* Left col — event details */}
                    <div className="col-span-2 md:col-span-1 space-y-4">

                      {/* Location */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: '#0d7a5515' }}>
                          <FiMapPin size={16} style={{ color: '#0d7a55' }}/>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Venue</p>
                          <p className="font-black text-gray-900">{stadium?.stadium_name || 'Stadium'}</p>
                          {stadium?.location && <p className="text-xs text-gray-500">{stadium.location}</p>}
                          {stadium?.capacity && <p className="text-xs text-gray-400">Capacity: {Number(stadium.capacity).toLocaleString()}</p>}
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: '#3b82f615' }}>
                          <FiCalendar size={16} style={{ color: '#3b82f6' }}/>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date</p>
                          <p className="font-black text-gray-900">{fmtDate(event?.event_date)}</p>
                        </div>
                      </div>

                      {/* Time */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: '#8b5cf615' }}>
                          <FiClock size={16} style={{ color: '#8b5cf6' }}/>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Time</p>
                          <p className="font-black text-gray-900">
                            {fmtTime(event?.start_time)}
                            {event?.end_time && <span className="text-gray-400 font-normal"> – {fmtTime(event?.end_time)}</span>}
                          </p>
                        </div>
                      </div>

                      {/* Seats */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: '#f59e0b15' }}>
                          <FiGrid size={16} style={{ color: '#f59e0b' }}/>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Seats ({details.length})</p>
                          <p className="font-black text-gray-900">
                            {seats.length > 0 ? seats.join(', ') : `${details.length} seat(s)`}
                          </p>
                          {seatTypes.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {seatTypes.map(t => (
                                <span key={t} className="text-xs px-2 py-0.5 rounded-full font-bold"
                                  style={{ background: t === 'VIP' ? '#fbbf2420' : '#0d7a5515', color: t === 'VIP' ? '#d97706' : '#0d7a55' }}>
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Right col — QR + price */}
                    <div className="col-span-2 md:col-span-1 flex flex-col items-center justify-center gap-4">
                      <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <QRCodeSVG
                          value={qrValue}
                          size={160}
                          level="H"
                          includeMargin={false}
                        />
                      </div>
                      <div className="text-center">
                        <p className="font-mono text-xs text-gray-400">{qrValue}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Scan at entrance</p>
                      </div>
                    </div>
                  </div>

                  {/* Dashed separator */}
                  <div className="relative flex items-center px-8">
                    <div className="absolute -left-4 w-8 h-8 rounded-full" style={{ background: '#f9fafb' }}/>
                    <div className="flex-1 border-t-2 border-dashed border-gray-200"/>
                    <div className="absolute -right-4 w-8 h-8 rounded-full" style={{ background: '#f9fafb' }}/>
                  </div>

                  {/* Bottom strip — booking & payment info */}
                  <div className="px-8 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 rounded-b-3xl">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FiHash size={11}/> Booking ID
                      </p>
                      <p className="font-black text-gray-900 text-sm font-mono">
                        {booking?.booking_number || `#${booking?.id}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FiCreditCard size={11}/> Total Price
                      </p>
                      <p className="font-black text-emerald-600 text-sm">
                        {formatCurrency(booking?.total_amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FiCreditCard size={11}/> Payment
                      </p>
                      <p className="font-black text-gray-900 text-sm">
                        {payment?.payment_method?.replace('_',' ') || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FiCalendar size={11}/> Issued
                      </p>
                      <p className="font-black text-gray-900 text-sm">
                        {fmtDate(ticket?.issued_date || booking?.created_at)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="max-w-2xl mx-auto mt-4 flex flex-wrap gap-3 justify-center">
                  <InvoiceDownload bookingId={booking.id}/>
                  <button
                    onClick={() => window.print()}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <FiDownload size={16}/> Print Ticket
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CustomerLayout>
  );
};

export default Tickets;
