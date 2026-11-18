import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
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

/**
 * EventDetail page - Full event information
 */
const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [availableSeats, setAvailableSeats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoading(true);
    setError(null);
    
    const { data: eventData, error: eventError } = await getEventById(id);
    
    if (eventError) {
      setError(eventError);
      setLoading(false);
      return;
    }
    
    setEvent(eventData?.data || eventData);
    
    // Fetch available seats count
    if (eventData?.data?.id || eventData?.id) {
      const { data: seatData } = await getAvailableSeatCount(eventData?.data?.id || eventData?.id);
      if (seatData) {
        setAvailableSeats(seatData.available_seats || seatData.count || 0);
      }
    }
    
    setLoading(false);
  };

  const handleSelectSeats = () => {
    if (event?.status === 'active' && (availableSeats === null || availableSeats > 0)) {
      navigate(`/events/${id}/seats`);
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </CustomerLayout>
    );
  }

  if (error || !event) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error || 'Event not found'}
          </p>
          <button 
            onClick={() => navigate('/events')}
            className="btn-primary"
          >
            Back to Events
          </button>
        </div>
      </CustomerLayout>
    );
  }

  const imageSrc = event.event_image 
    ? `http://localhost:8000/storage/${event.event_image}` 
    : 'https://via.placeholder.com/1200x600?text=Stadium+Event';

  const isActive = ['active', 'upcoming', 'ongoing'].includes(event.status);
  const hasSeatsAvailable = availableSeats === null || availableSeats > 0;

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

            {/* Select Seats Button */}
            <button
              onClick={handleSelectSeats}
              disabled={!isActive || !hasSeatsAvailable}
              className="btn-primary w-full text-lg py-3"
            >
              {!isActive 
                ? 'Event Inactive' 
                : !hasSeatsAvailable 
                  ? 'Sold Out' 
                  : 'Select Seats'}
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
    </CustomerLayout>
  );
};

export default EventDetail;
