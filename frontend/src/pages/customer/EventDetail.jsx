import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import BackButton from '../../components/shared/BackButton';
import { getEventById } from '../../services/eventService';
import { getAvailableSeatCount } from '../../services/seatService';
import { formatDate, formatTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  IoCalendarOutline,
  IoTimeOutline,
  IoLocationOutline,
  IoTicketOutline,
  IoPeopleOutline,
  IoInformationCircleOutline
} from 'react-icons/io5';
import StadiumSeatMap from '../../components/StadiumSeatMap';
import { useNotifications } from '../../contexts/NotificationContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { imageUrl } from '../../utils/imageUrl';

/**
 * EventDetail page - Full event information
 */
const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();

  const [event, setEvent] = useState(null);
  const [availableSeats, setAvailableSeats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Book modal state
  const [showBookModal, setShowBookModal] = useState(false);
  const [seats, setSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: eventData, error: eventError } = await getEventById(id);

      if (eventError) {
        setError(eventError);
        return;
      }

      const eventObj = eventData?.data || eventData;
      setEvent(eventObj);

      // available_seats comes directly from the event show endpoint
      if (eventObj?.available_seats !== undefined) {
        setAvailableSeats(eventObj.available_seats);
      } else if (eventObj?.id) {
        const { data: seatData } = await getAvailableSeatCount(eventObj.id);
        if (seatData) {
          setAvailableSeats(
            seatData.available_seats ?? seatData.count ?? seatData.data?.available_seats ?? null
          );
        }
      }
    } catch (err) {
      setError('Failed to load event');
    } finally {
      setLoading(false);
    }
  };

  const openBookModal = async () => {
    setShowBookModal(true);
    setSeatsLoading(true);
    try {
      const response = await api.get(`/events/${id}/available-seats`);
      setSeats(response.data?.data?.seats ?? response.data?.data ?? []);
      setSeatsLoading(false);
    } catch (err) {
      toast.error('Failed to load seats');
      setShowBookModal(false);
      setSeatsLoading(false);
    }
  };

  const handleSeatToggle = (seat) => {
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id);
      if (isSelected) {
        return prev.filter(s => s.id !== seat.id);
      }
      if (prev.length >= 10) {
        toast.error('Maximum 10 seats per booking');
        return prev;
      }
      return [...prev, seat];
    });
  };

  const handleConfirmAndPay = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }
    setBookingLoading(true);
    try {
      const response = await api.post('/bookings', {
        event_id: event.id,
        seat_ids: selectedSeats.map(s => s.id),
      });
      const booking = response.data.data;
      addNotification({
        title: '🎟️ Booking Created!',
        message: `Your booking for "${event.event_name}" is reserved. Complete payment to confirm.`,
        icon: '⏳',
        link: `/payment/${booking.id}`,
      });
      toast.success('Booking created!');
      navigate(`/payment/${booking.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-gray-600 dark:text-gray-400">Loading event...</p>
        </div>
      </CustomerLayout>
    );
  }

  if (error || !event) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🏟️</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">Event not found</p>
          <p className="text-gray-400 text-sm mb-6">This event may have been removed or doesn't exist.</p>
          <button onClick={() => navigate('/events')} className="btn-primary">
            Browse Events
          </button>
        </div>
      </CustomerLayout>
    );
  }

  const imageSrc = event.event_image
    ? imageUrl(event.event_image)
    : 'https://via.placeholder.com/1200x600?text=Stadium+Event';

  const isActive = ['active', 'upcoming', 'ongoing'].includes(event.status);
  // Only show sold out if we have confirmed the count is 0 (not null/loading)
  const isSoldOut = availableSeats !== null && availableSeats === 0;
  const hasSeatsAvailable = !isSoldOut;

  return (
    <CustomerLayout>
      {/* Back Button */}
      <div className="mb-4">
        <BackButton to="/events" label="Back to Events" />
      </div>

      {/* Event Image Banner */}
      <div className="relative h-96 rounded-2xl overflow-hidden mb-8">
        <img
          src={imageSrc}
          alt={event.event_name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/1200x600?text=Stadium+Event';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="flex items-center gap-4 mb-4">
            <StatusBadge status={event.status} />
            <span className="rounded-full border border-white/25 bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
              {event.sport_type === 'volleyball' ? 'Volleyball' : 'Football'}
            </span>
            {!isActive && (
              <span className="badge bg-gray-800 text-white">Inactive</span>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            {event.event_name}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <IoInformationCircleOutline size={24} className="text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                About This Event
              </h2>
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {event.description || 'No description available.'}
            </p>
          </div>

          {/* Stadium Information */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <IoLocationOutline size={24} className="text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Venue Information
              </h2>
            </div>
            {event.stadium ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
                <div className="relative h-36 overflow-hidden bg-gradient-to-br from-gray-950 via-emerald-950 to-green-800">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_115%,rgba(52,211,153,0.35),transparent_55%)]" />
                  <div className="absolute inset-x-[12%] bottom-[-76%] h-60 rounded-[50%] border-[18px] border-slate-200/25 shadow-[0_-12px_40px_rgba(255,255,255,0.08)]" />
                  <div className="absolute inset-x-[18%] bottom-[-78%] h-56 rounded-[50%] border border-white/25" />
                  <div className="absolute left-1/2 top-[43%] h-10 w-32 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/80 bg-emerald-500/80 shadow-[0_0_35px_rgba(52,211,153,0.4)]">
                    <span className="absolute inset-y-0 left-1/2 border-l border-white/60" />
                    <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60" />
                  </div>
                  <div className="absolute left-[20%] top-6 h-1 w-1 rounded-full bg-white shadow-[0_0_12px_5px_rgba(255,255,255,0.7)]" />
                  <div className="absolute right-[20%] top-6 h-1 w-1 rounded-full bg-white shadow-[0_0_12px_5px_rgba(255,255,255,0.7)]" />
                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100 backdrop-blur">
                    Matchday venue
                  </span>
                </div>
                <div className="space-y-3 bg-white p-5 dark:bg-gray-800">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {event.stadium.stadium_name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                      <IoLocationOutline className="text-emerald-600 dark:text-emerald-400" />
                      {event.stadium.location}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:bg-gray-700/60 dark:text-gray-200">
                    <IoPeopleOutline className="text-emerald-600 dark:text-emerald-400" size={18} />
                    <span><strong>{Number(event.stadium.capacity || 0).toLocaleString()}</strong> seat capacity</span>
                  </div>
                  {event.stadium.description && (
                    <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {event.stadium.description}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                Venue information not available
              </p>
            )}
          </div>
        </div>

        {/* Sidebar - Booking Info */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Booking Information
            </h2>

            <div className="space-y-4 mb-6">
              {/* Date */}
              <div className="flex items-start gap-3">
                <IoCalendarOutline size={24} className="text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatDate(event.event_date)}
                  </p>
                </div>
              </div>

              {/* Time */}
              <div className="flex items-start gap-3">
                <IoTimeOutline size={24} className="text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatTime(event.start_time)} - {formatTime(event.end_time)}
                  </p>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-start gap-3">
                <IoTicketOutline size={24} className="text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Starting from</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {formatCurrency(event.ticket_price)}
                  </p>
                </div>
              </div>

              {/* Available Seats */}
              <div className="flex items-start gap-3">
                <IoPeopleOutline size={24} className="text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available Seats</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {availableSeats !== null ? availableSeats.toLocaleString() : 'Loading...'}
                  </p>
                </div>
              </div>
            </div>

            {/* Book Seats Button */}
            <button
              onClick={openBookModal}
              disabled={!isActive || !hasSeatsAvailable}
              className="btn-primary w-full text-lg py-3"
            >
              {!isActive
                ? 'Event Inactive'
                : !hasSeatsAvailable
                  ? 'Sold Out'
                  : 'Book Seats'}
            </button>

            {!isActive && (
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mt-4">
                This event is no longer available for booking.
              </p>
            )}

            {isActive && !hasSeatsAvailable && availableSeats === 0 && (
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mt-4">
                All tickets for this event have been sold.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Book Modal */}
      {showBookModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ width: '100%', maxHeight: '90vh', background: 'white', borderRadius: '24px 24px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} className="dark:bg-gray-900">
            {/* Header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }} className="dark:border-gray-700">
              <div>
                <p style={{ fontWeight: 900, fontSize: 18 }} className="text-gray-900 dark:text-white">{event.event_name}</p>
                <p style={{ fontSize: 13, color: '#6b7280' }}>{new Date(event.event_date).toLocaleDateString()} · {event.start_time}</p>
              </div>
              <button
                onClick={() => { setShowBookModal(false); setSelectedSeats([]); }}
                style={{ width: 36, height: 36, borderRadius: '50%', background: '#f3f4f6', border: 'none', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                className="dark:bg-gray-700 dark:text-white"
              >
                ✕
              </button>
            </div>
            {/* Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {seatsLoading ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#6b7280' }}>Loading seats...</div>
              ) : (
                <StadiumSeatMap seats={seats} event={event} selectedSeats={selectedSeats} onSeatToggle={handleSeatToggle} />
              )}
            </div>
            {/* Sticky bottom bar */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', background: 'white', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }} className="dark:bg-gray-900 dark:border-gray-700">
              <div>
                <p style={{ fontWeight: 900, fontSize: 16 }} className="text-gray-900 dark:text-white">
                  {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected
                </p>
                <p style={{ fontSize: 14, color: '#059669', fontWeight: 700 }}>
                  ${selectedSeats.reduce((sum, s) => sum + (Number(s.price) || Number(event.ticket_price) || 0), 0).toFixed(2)} total
                </p>
              </div>
              <button
                onClick={handleConfirmAndPay}
                disabled={bookingLoading || selectedSeats.length === 0}
                style={{
                  padding: '12px 28px',
                  borderRadius: 12,
                  background: selectedSeats.length === 0 ? '#d1d5db' : '#059669',
                  color: 'white',
                  fontWeight: 900,
                  fontSize: 15,
                  border: 'none',
                  cursor: selectedSeats.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: bookingLoading ? 0.7 : 1,
                }}
              >
                {bookingLoading ? 'Creating booking...' : 'Confirm & Pay →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
};

export default EventDetail;
