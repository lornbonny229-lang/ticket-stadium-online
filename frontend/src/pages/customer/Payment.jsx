import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { getBookingById } from '../../services/bookingService';
import { processPayment } from '../../services/paymentService';
import { useBooking } from '../../contexts/BookingContext';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import { 
  IoCashOutline, 
  IoCardOutline, 
  IoPhonePortraitOutline,
  IoCheckmarkCircle 
} from 'react-icons/io5';

/**
 * Payment page - Payment method selection and processing
 */
const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { clearBooking } = useBooking();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);
  
  const [paymentMethod, setPaymentMethod] = useState('KHQR');
  const [transactionCode, setTransactionCode] = useState('');

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    setLoading(true);
    setError(null);
    
    const { data, error: apiError } = await getBookingById(bookingId);
    
    setLoading(false);
    
    if (apiError) {
      setError(apiError);
    } else {
      setBooking(data?.data || data);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    if (!transactionCode.trim()) {
      setAlert({ type: 'warning', message: 'Please enter a transaction code' });
      return;
    }
    
    setProcessing(true);
    setAlert(null);
    
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const paymentData = {
      booking_id: bookingId,
      payment_method: paymentMethod,
      transaction_code: transactionCode,
      amount: booking?.total_amount
    };
    
    const { data, error: paymentError } = await processPayment(paymentData);
    
    setProcessing(false);
    
    if (paymentError) {
      setAlert({ type: 'error', message: paymentError });
    } else {
      toast.success('Payment successful! Your tickets are ready.');
      clearBooking();
      
      setTimeout(() => {
        navigate(`/tickets/${bookingId}`);
      }, 1500);
    }
  };

  const paymentMethods = [
    { id: 'KHQR', name: 'KHQR', icon: IoCashOutline, description: 'Scan and pay with KHQR' },
    { id: 'ABA', name: 'ABA Pay', icon: IoPhonePortraitOutline, description: 'Pay with ABA mobile app' },
    { id: 'Wing', name: 'Wing', icon: IoPhonePortraitOutline, description: 'Pay with Wing account' },
    { id: 'CreditCard', name: 'Credit Card', icon: IoCardOutline, description: 'Pay with credit/debit card' }
  ];

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </CustomerLayout>
    );
  }

  if (error || !booking) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error || 'Booking not found'}
          </p>
          <button 
            onClick={() => navigate('/bookings')}
            className="btn-primary"
          >
            View Bookings
          </button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Payment
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Complete your payment to confirm booking
        </p>
      </div>

      {/* Alert */}
      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Select Payment Method
            </h2>

            <form onSubmit={handlePayment} className="space-y-6">
              {/* Payment Method Selection */}
              <div className="space-y-3">
                {paymentMethods.map(method => {
                  const Icon = method.icon;
                  return (
                    <label
                      key={method.id}
                      className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === method.id
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="mt-1"
                      />
                      <Icon size={32} className={paymentMethod === method.id ? 'text-blue-600' : 'text-gray-600'} />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {method.name}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {method.description}
                        </p>
                      </div>
                      {paymentMethod === method.id && (
                        <IoCheckmarkCircle size={24} className="text-blue-600" />
                      )}
                    </label>
                  );
                })}
              </div>

              {/* Payment Details */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Payment Details
                </h3>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="transactionCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Transaction Code / Reference Number
                    </label>
                    <input
                      type="text"
                      id="transactionCode"
                      value={transactionCode}
                      onChange={(e) => setTransactionCode(e.target.value)}
                      className="input-field"
                      placeholder="Enter transaction code (e.g., TXN12345678)"
                      required
                    />
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      This is a demo payment. Enter any transaction code to simulate payment.
                    </p>
                  </div>

                  {/* Demo Instructions */}
                  <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
                      Demo Mode Instructions:
                    </p>
                    <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1 list-disc list-inside">
                      <li>This is a simulated payment environment</li>
                      <li>Enter any transaction code to proceed</li>
                      <li>Payment will be automatically approved</li>
                      <li>Your tickets will be generated immediately</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={processing}
                className="btn-primary w-full text-lg py-3"
              >
                {processing ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    <span>Processing Payment...</span>
                  </div>
                ) : (
                  `Pay ${formatCurrency(booking.total_amount)}`
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Event</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {booking.event?.event_name || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Booking ID</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">
                  #{booking.id}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Number of Seats</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {booking.booking_details?.length || 0} seats
                </p>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    Total Amount:
                  </span>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatCurrency(booking.total_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Your booking is reserved for 15 minutes. Please complete payment to confirm.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Payment;
