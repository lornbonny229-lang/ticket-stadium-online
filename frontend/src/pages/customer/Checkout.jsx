import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  
  const { event, selectedSeats, totalAmount } = location.state || {};
  
  const [paymentMethod, setPaymentMethod] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Redirect if no booking state was passed
  useEffect(() => {
    if (!event || !selectedSeats) {
      navigate('/events');
    }
  }, [event, selectedSeats, navigate]);

  if (!event || !selectedSeats) {
    return null;
  }

  const serviceFee = totalAmount * 0.05;
  const tax = totalAmount * 0.03;
  const finalTotal = totalAmount + serviceFee + tax;

  const paymentMethods = [
    { id: 'KHQR', name: 'KHQR', icon: '📱' },
    { id: 'ABA_PAY', name: 'ABA Pay', icon: '🏦' },
    { id: 'WING', name: 'Wing', icon: '💸' },
    { id: 'CREDIT_CARD', name: 'Credit Card', icon: '💳' },
  ];

  const handleConfirmBooking = async () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }
    
    if (!agreedToTerms) {
      toast.error('Please agree to terms and conditions');
      return;
    }

    setProcessing(true);
    
    try {
      // Step 1: Create booking
      const bookingResponse = await api.post('/bookings', {
        event_id: event.id,
        seat_ids: selectedSeats.map(s => s.id)
      });
      
      const booking = bookingResponse.data.data;
      
      // Step 2: Process payment
      const paymentResponse = await api.post('/payments/process', {
        booking_id: booking.id,
        payment_method: paymentMethod
      });
      
      toast.success('Booking confirmed!');
      
      // Add notification
      addNotification({
        title: '🎉 Booking Confirmed!',
        message: `Your booking for ${event.title} has been confirmed. Booking ID: ${booking.booking_number}`,
        icon: '🎫',
        link: `/my-bookings/${booking.id}`
      });
      
      navigate('/booking-success', {
        state: { booking: paymentResponse.data.data.booking }
      });
      
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Checkout</h1>

        {/* Progress Indicator */}
        <div className="card">
          <div className="flex items-center justify-between text-sm">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
              <span className="mt-2">Event</span>
            </div>
            <div className="flex-1 h-1 bg-green-500 mx-2"></div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
              <span className="mt-2">Seats</span>
            </div>
            <div className="flex-1 h-1 bg-blue-500 mx-2"></div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">3</div>
              <span className="mt-2">Payment</span>
            </div>
            <div className="flex-1 h-1 bg-gray-300 mx-2"></div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold">4</div>
              <span className="mt-2">Ticket</span>
            </div>
          </div>
        </div>

        {/* Event Info */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Event Details</h2>
          <div className="flex gap-4">
            {event.event_image && (
              <img src={event.event_image} alt={event.event_name} 
                   className="w-32 h-32 object-cover rounded" />
            )}
            <div>
              <h3 className="font-bold text-lg">{event.event_name}</h3>
              <p className="text-gray-600 dark:text-gray-400">{event.stadium?.stadium_name}</p>
              <p className="text-sm text-gray-500">
                {new Date(event.event_date).toLocaleDateString()} at {event.start_time}
              </p>
            </div>
          </div>
        </div>

        {/* Selected Seats */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Selected Seats</h2>
          <div className="space-y-2">
            {selectedSeats.map(seat => {
              const price = seat.seat_type === 'VIP' ? event.ticket_price * 2 : event.ticket_price;
              return (
                <div key={seat.id} className="flex justify-between py-2 border-b dark:border-gray-700">
                  <span>{seat.section}-{seat.seat_number} ({seat.seat_type})</span>
                  <span className="font-semibold">${parseFloat(price).toFixed(2)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Booking Summary */}
        <div className="card bg-gray-50 dark:bg-gray-800">
          <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal ({selectedSeats.length} seats)</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Service Fee (5%)</span>
              <span>${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Tax (3%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t dark:border-gray-700">
              <span>Total Amount</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
          <div className="space-y-2">
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
          </div>
        </div>

        {/* Payment Method */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {paymentMethods.map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === method.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                    : 'border-gray-300 dark:border-gray-600 hover:border-blue-300'
                }`}
              >
                <div className="text-3xl mb-2">{method.icon}</div>
                <div className="font-semibold text-sm">{method.name}</div>
              </button>
            ))}
          </div>
          
          {paymentMethod && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded">
              <p className="text-sm text-center">
                ✓ {paymentMethods.find(m => m.id === paymentMethod)?.name} selected
              </p>
              <p className="text-xs text-center mt-2 text-gray-600 dark:text-gray-400">
                Payment will be processed automatically after confirmation
              </p>
            </div>
          )}
        </div>

        {/* Terms & Confirm */}
        <div className="card">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1"
            />
            <span className="text-sm">
              I agree to the Terms and Conditions and understand that this booking is non-refundable
            </span>
          </label>

          <div className="flex gap-4 mt-6">
            <button 
              onClick={() => navigate(-1)} 
              className="btn-secondary flex-1"
              disabled={processing}
            >
              ← Back
            </button>
            <button 
              onClick={handleConfirmBooking}
              disabled={processing}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <LoadingSpinner size="sm" />
                  Processing...
                </>
              ) : (
                'Confirm Booking'
              )}
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Checkout;
