import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import QRCodeDisplay from '../../components/customer/QRCodeDisplay';
import BackButton from '../../components/shared/BackButton';
import { getTickets, getTicketByBookingId } from '../../services/ticketService';
import { formatDate, formatTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { IoTicketOutline, IoCalendarOutline, IoLocationOutline } from 'react-icons/io5';

/**
 * Tickets page - View all user tickets with QR codes
 */
const Tickets = () => {
  const { bookingId: routeBookingId, id } = useParams();
  // Support both /my-bookings/:id and /tickets/:bookingId route patterns
  const bookingId = routeBookingId || id;
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTickets();
  }, [bookingId]);

  const fetchTickets = async () => {
    setLoading(true);
    setError(null);
    
    let result;
    if (bookingId) {
      // Fetch specific booking's ticket
      result = await getTicketByBookingId(bookingId);
    } else {
      // Fetch all user tickets
      result = await getTickets();
    }
    
    const { data, error: apiError } = result;
    
    setLoading(false);
    
    if (apiError) {
      setError(apiError);
    } else {
      // Normalize data structure
      const ticketData = data?.data || data;
      // Guard against null/undefined before wrapping in array
      if (ticketData == null) {
        setTickets([]);
      } else {
        setTickets(Array.isArray(ticketData) ? ticketData : [ticketData]);
      }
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

  if (error) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error}
          </p>
          <button 
            onClick={fetchTickets}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-4">
          <BackButton to={bookingId ? '/my-bookings' : '/events'} label={bookingId ? 'Back to Bookings' : 'Back to Events'} />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          {bookingId ? 'Your Ticket' : 'My Tickets'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {bookingId 
            ? 'Your tickets are ready! Present this QR code at the venue.' 
            : 'View and download all your event tickets'}
        </p>
      </div>

      {/* Tickets Display */}
      {tickets.length === 0 ? (
        <div className="text-center py-20">
          <IoTicketOutline size={64} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            No tickets found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {tickets.map((ticket) => {
            const booking = ticket.booking;
            const event = booking?.event;
            
            return (
              <div key={ticket.id} className="card">
                {/* Event Info Header */}
                <div className="mb-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {event?.event_name || 'Event'}
                      </h2>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <IoCalendarOutline size={18} />
                          <span>
                            {formatDate(event?.event_date)} at {formatTime(event?.start_time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <IoLocationOutline size={18} />
                          <span>{event?.stadium?.stadium_name || 'Stadium'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400 mb-1">Booking ID</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          #{booking?.id}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400 mb-1">Seats</p>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {booking?.booking_details?.map(detail => detail.seat?.seat_number).join(', ') || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400 mb-1">Total Amount</p>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(booking?.total_amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400 mb-1">Issued Date</p>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {formatDate(ticket.issued_date || ticket.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* QR Code Display */}
                <QRCodeDisplay 
                  ticketCode={ticket.ticket_code || ticket.qr_code}
                  ticketData={{
                    eventName: event?.event_name,
                    seatNumber: booking?.booking_details?.map(detail => detail.seat?.seat_number).join(', '),
                    date: `${formatDate(event?.event_date)} ${formatTime(event?.start_time)}`
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </CustomerLayout>
  );
};

export default Tickets;
