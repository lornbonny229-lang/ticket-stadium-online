import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import Alert from '../../components/shared/Alert';
import BackButton from '../../components/shared/BackButton';
import { getBookings, cancelBooking } from '../../services/bookingService';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { IoTicketOutline, IoCalendarOutline, IoCloseCircle } from 'react-icons/io5';
import toast from 'react-hot-toast';

/**
 * BookingHistory page - View all user bookings
 */
const BookingHistory = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    
    const { data, error: apiError } = await getBookings();
    
    setLoading(false);
    
    if (apiError) {
      setError(apiError);
    } else {
      setBookings(data?.data || data || []);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }
    
    setCancellingId(bookingId);
    setAlert(null);
    
    const { data, error: apiError } = await cancelBooking(bookingId);
    
    setCancellingId(null);
    
    if (apiError) {
      setAlert({ type: 'error', message: apiError });
    } else {
      toast.success('Booking cancelled successfully');
      fetchBookings(); // Refresh bookings
    }
  };

  const handleViewTicket = (bookingId) => {
    navigate(`/tickets/${bookingId}`);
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

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-4">
          <BackButton to="/" label="Back to Home" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Booking History
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View and manage all your bookings
        </p>
      </div>

      {/* Alert */}
      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      {/* Error State */}
      {error ? (
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error}
          </p>
          <button 
            onClick={fetchBookings}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20">
          <IoTicketOutline size={64} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            No bookings found
          </p>
          <button 
            onClick={() => navigate('/events')}
            className="btn-primary"
          >
            Browse Events
          </button>
        </div>
      ) : (
        /* Bookings List */
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event;
            const isPending = booking.booking_status?.toLowerCase() === 'pending';
            const isConfirmed = booking.booking_status?.toLowerCase() === 'confirmed';
            const isCancelled = booking.booking_status?.toLowerCase() === 'cancelled';
            
            return (
              <div key={booking.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Event Image */}
                  <div className="md:w-48 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <img 
                      src={event?.event_image 
                        ? `http://localhost:8000/storage/${event.event_image}` 
                        : 'https://via.placeholder.com/300x200?text=Event'}
                      alt={event?.event_name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x200?text=Event';
                      }}
                    />
                  </div>

                  {/* Booking Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                          {event?.event_name || 'Event'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Booking ID: #{booking.id}
                        </p>
                      </div>
                      <StatusBadge status={booking.booking_status} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <IoCalendarOutline size={18} />
                        <span className="text-sm">
                          {formatDate(event?.event_date)}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Booked on: {formatDate(booking.booking_date || booking.created_at)}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Seats: {booking.booking_details?.length || 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          Total: {formatCurrency(booking.total_amount)}
                        </span>
                      </div>
                    </div>

                    {/* Seat Numbers */}
                    {booking.booking_details && booking.booking_details.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Seats:</p>
                        <div className="flex flex-wrap gap-2">
                          {booking.booking_details.map((detail, idx) => (
                            <span 
                              key={idx}
                              className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs font-semibold rounded"
                            >
                              {detail.seat?.seat_number || `Seat ${idx + 1}`}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      {isConfirmed && (
                        <button
                          onClick={() => handleViewTicket(booking.id)}
                          className="btn-primary text-sm py-2"
                        >
                          <IoTicketOutline className="inline mr-2" size={16} />
                          View Ticket
                        </button>
                      )}
                      
                      {isPending && (
                        <>
                          <button
                            onClick={() => navigate(`/payment/${booking.id}`)}
                            className="btn-primary text-sm py-2"
                          >
                            Complete Payment
                          </button>
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="btn-danger text-sm py-2"
                          >
                            {cancellingId === booking.id ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <>
                                <IoCloseCircle className="inline mr-2" size={16} />
                                Cancel
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {isCancelled && (
                        <span className="text-sm text-gray-500 dark:text-gray-400 italic">
                          This booking has been cancelled
                        </span>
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
