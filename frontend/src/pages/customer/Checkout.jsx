import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { useBooking } from '../../contexts/BookingContext';
import { useAuth } from '../../contexts/AuthContext';
import { createBooking } from '../../services/bookingService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatTime } from '../../utils/formatDate';
import { IoPersonOutline, IoMailOutline, IoCallOutline, IoTicketOutline } from 'react-icons/io5';

/**
 * Checkout page - Booking summary and confirmation
 */
const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedSeats, currentEvent, totalAmount, clearBooking } = useBooking();
  
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // Redirect if no seats selected
  if (!selectedSeats || selectedSeats.length === 0 || !currentEvent) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
            No seats selected. Please select seats first.
          </p>
          <button 
            onClick={() => navigate('/events')}
            className="btn-primary"
          >
            Browse Events
          </button>
        </div>
      </CustomerLayout>
    );
  }

  const handleConfirmBooking = async () => {
    setLoading(true);
    setAlert(null);
    
    const bookingData = {
      event_id: currentEvent.id,
      seat_ids: selectedSeats.map(seat => seat.id),
      total_amount: totalAmount
    };
    
    const { data, error } = await createBooking(bookingData);
    
    setLoading(false);
    
    if (error) {
      setAlert({ type: 'error', message: error });
    } else {
      const bookingId = data?.data?.id || data?.id;
      setAlert({ type: 'success', message: 'Booking created successfully! Redirecting to payment...' });
      
      setTimeout(() => {
        navigate(`/payment/${bookingId}`);
      }, 1500);
    }
  };

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-6">
        <button 
          onClick={() => navigate(`/events/${currentEvent.id}/seats`)}
          className="text-blue-600 hover:text-blue-700 mb-4"
        >
          ← Back to Seat Selection
        </button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Checkout
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Review your booking details
        </p>
      </div>

      {/* Alert */}
      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Event Information */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Event Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Event Name</p>
                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                  {currentEvent.event_name}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatDate(currentEvent.event_date)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatTime(currentEvent.start_time)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Venue</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {currentEvent.stadium?.stadium_name || 'N/A'}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {currentEvent.stadium?.location || ''}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Customer Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <IoPersonOutline size={20} className="text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Full Name</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <IoMailOutline size={20} className="text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <IoCallOutline size={20} className="text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user?.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Seats */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Selected Seats ({selectedSeats.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {selectedSeats.map(seat => (
                <div 
                  key={seat.id}
                  className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IoTicketOutline size={16} className="text-blue-600" />
                    <p className="font-bold text-gray-900 dark:text-white">
                      {seat.seat_number}
                    </p>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {seat.section}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {seat.seat_type}
                  </p>
                  <p className="text-sm font-semibold text-blue-600 mt-1">
                    {formatCurrency(seat.price)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Number of Seats:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {selectedSeats.length}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Service Fee:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(0)}
                </span>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900 dark:text-white">Total:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>

            {/* Confirm Button */}
            <button
              onClick={handleConfirmBooking}
              disabled={loading}
              className="btn-primary w-full text-lg py-3 mb-3"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Confirm Booking'
              )}
            </button>

            <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
              By confirming, you agree to our terms and conditions
            </p>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Checkout;
