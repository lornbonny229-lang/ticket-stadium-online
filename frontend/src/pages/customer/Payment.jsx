import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import BackButton from '../../components/shared/BackButton';
import InvoiceDownload from '../../components/shared/InvoiceDownload';
import { getBookingById } from '../../services/bookingService';
import { processPayment, generateKhqr, checkQrStatus } from '../../services/paymentService';
import { useBooking } from '../../contexts/BookingContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import {
  IoCashOutline,
  IoCardOutline,
  IoPhonePortraitOutline,
  IoCheckmarkCircle
} from 'react-icons/io5';

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { clearBooking } = useBooking();
  const { addNotification } = useNotifications();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('KHQR');
  const [qrData, setQrData] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);

  const countdownRef = useRef(null);
  const pollingRef = useRef(null);

  useEffect(() => {
    fetchBooking();
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      stopPolling();
    };
  }, [bookingId]);

  const fetchBooking = async () => {
    const start = Date.now();
    setLoading(true);
    setError(null);
    try {
      const { data, error: apiError } = await getBookingById(bookingId);
      if (apiError) {
        setError(apiError);
      } else {
        setBooking(data?.data || data);
      }
    } catch (err) {
      setError('Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  const startCountdown = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setTimeLeft(600);
    countdownRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          stopPolling();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerSuccessNotification = (bookingData) => {
    const eventName = bookingData?.event?.event_name || 'your event';
    const bookingNum = bookingData?.booking_number || `#${bookingId}`;
    addNotification({
      title: '🎉 Payment Confirmed!',
      message: `Your booking ${bookingNum} for "${eventName}" is confirmed. Your ticket is ready.`,
      icon: '🎫',
      link: `/my-bookings/${bookingId}`,
    });
    toast.success('Payment successful! Your ticket is ready.');
  };

  const startPolling = (bId) => {
    stopPolling();
    pollingRef.current = setInterval(async () => {
      const { data, error: pollError } = await checkQrStatus(bId);
      if (pollError) return; // network hiccup — keep polling
      const result = data?.data;
      if (result?.paid) {
        stopPolling();
        if (countdownRef.current) clearInterval(countdownRef.current);
        clearBooking();
        triggerSuccessNotification(result?.booking || booking);
        setPaymentSuccess(true);
      }
    }, 5000);
  };

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  const handleGenerateQr = async () => {
    setQrLoading(true);
    setAlert(null);
    const { data, error: qrError } = await generateKhqr(bookingId);
    setQrLoading(false);
    if (qrError) {
      setAlert({ type: 'error', message: qrError });
    } else {
      setQrData(data?.data || data);
      startCountdown();
      startPolling(bookingId);
    }
  };

  const handlePayment = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProcessing(true);
    setAlert(null);
    const paymentData = {
      booking_id: bookingId,
      payment_method: paymentMethod,
    };
    const { data, error: paymentError } = await processPayment(paymentData);
    setProcessing(false);
    if (paymentError) {
      setAlert({ type: 'error', message: paymentError });
    } else {
      stopPolling();
      if (countdownRef.current) clearInterval(countdownRef.current);
      clearBooking();
      triggerSuccessNotification(data?.data?.booking || booking);
      setPaymentSuccess(true);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const paymentMethods = [
    { id: 'KHQR', name: 'KHQR / Bakong', icon: IoCashOutline, description: 'Scan and pay with Bakong KHQR' },
    { id: 'ABA_PAY', name: 'ABA Pay', icon: IoPhonePortraitOutline, description: 'Pay with ABA mobile app' },
    { id: 'WING', name: 'Wing', icon: IoPhonePortraitOutline, description: 'Pay with Wing account' },
    { id: 'CREDIT_CARD', name: 'Credit Card', icon: IoCardOutline, description: 'Pay with credit/debit card' }
  ];

  if (error || !booking) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error || 'Booking not found'}
          </p>
          <button onClick={() => navigate('/bookings')} className="btn-primary">
            View Bookings
          </button>
        </div>
      </CustomerLayout>
    );
  }

  if (paymentSuccess) {
    return (
      <CustomerLayout>
        <div className="max-w-lg mx-auto mt-16">
          <div className="card text-center space-y-6">
            <IoCheckmarkCircle size={80} className="text-green-500 mx-auto" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Payment Successful!
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Your booking has been confirmed and your ticket is ready.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <InvoiceDownload bookingId={bookingId} />
              <button
                onClick={() => navigate(`/my-bookings/${bookingId}`)}
                className="btn-primary"
              >
                View Ticket
              </button>
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-6">
        <div className="mb-3">
          <BackButton to="/my-bookings" label="Back to Bookings" />
        </div>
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

            <div className="space-y-6">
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
                        onChange={(e) => {
                          setPaymentMethod(e.target.value);
                          setQrData(null);
                          stopPolling();
                          if (countdownRef.current) clearInterval(countdownRef.current);
                        }}
                        className="mt-1"
                      />
                      <Icon size={32} className={paymentMethod === method.id ? 'text-blue-600' : 'text-gray-600'} />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">{method.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{method.description}</p>
                      </div>
                      {paymentMethod === method.id && (
                        <IoCheckmarkCircle size={24} className="text-blue-600" />
                      )}
                    </label>
                  );
                })}
              </div>

              {/* KHQR Flow */}
              {paymentMethod === 'KHQR' && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
                  {!qrData ? (
                    <button
                      onClick={handleGenerateQr}
                      disabled={qrLoading}
                      className="btn-primary w-full text-lg py-3 active:scale-[0.97] min-w-[140px]"
                    >
                      {qrLoading ? (
                        <div className="flex items-center justify-center gap-2">
                          <LoadingSpinner size="sm" />
                          <span>Generating QR...</span>
                        </div>
                      ) : (
                        'Generate QR Code'
                      )}
                    </button>
                  ) : (
                    <div className="flex flex-col items-center space-y-4">
                      <img
                        src={qrData.qr_image}
                        alt="Bakong QR"
                        width={280}
                        height={280}
                        className="rounded-lg border border-gray-200 dark:border-gray-700"
                      />
                      <div className="text-center space-y-1">
                        <p className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">Amount:</span> USD {parseFloat(qrData.amount).toFixed(2)}
                        </p>
                        <p className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">Merchant:</span> {qrData.merchant_name}
                        </p>
                        <p className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">Account:</span> {qrData.account_number}
                        </p>
                      </div>
                      <div className="text-center">
                        {timeLeft > 0 ? (
                          <>
                            <p className={`text-2xl font-mono font-bold ${
                              timeLeft < 60 ? 'text-red-500' : 'text-gray-900 dark:text-white'
                            }`}>
                              {formatTime(timeLeft)}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Checking payment automatically every 5 seconds&hellip;
                            </p>
                          </>
                        ) : (
                          <p className="text-red-500 font-semibold">QR expired</p>
                        )}
                      </div>
                      <button
                        onClick={handlePayment}
                        disabled={timeLeft <= 0 || processing}
                        className="btn-primary w-full text-lg py-3 active:scale-[0.97] min-w-[140px]"
                      >
                        {processing ? (
                          <div className="flex items-center justify-center gap-2">
                            <LoadingSpinner size="sm" />
                            <span>Processing...</span>
                          </div>
                        ) : (
                          "I've Completed the Payment"
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Other payment methods */}
              {paymentMethod !== 'KHQR' && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
                  <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
                      Demo Mode Instructions:
                    </p>
                    <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1 list-disc list-inside">
                      <li>This is a simulated payment environment</li>
                      <li>Select a payment method and confirm to proceed</li>
                      <li>Payment will be automatically approved</li>
                      <li>Your tickets will be generated immediately</li>
                    </ul>
                  </div>
                  <button
                    onClick={handlePayment}
                    disabled={processing}
                    className="btn-primary w-full text-lg py-3 active:scale-[0.97] min-w-[140px]"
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
                </div>
              )}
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
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Event</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {booking.event?.event_name || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Booking ID</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">#{booking.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Number of Seats</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {booking.booking_details?.length || 0} seats
                </p>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">Total Amount:</span>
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
