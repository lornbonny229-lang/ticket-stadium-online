import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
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
import { IoCheckmarkCircle } from 'react-icons/io5';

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
  const [reference, setReference] = useState('');
  const [qrCodes, setQrCodes] = useState([]);
  const [khqr, setKhqr] = useState(null);
  const [khqrError, setKhqrError] = useState(null);

  useEffect(() => {
    fetchBooking();
    api.get('/extra-qr-codes')
      .then(res => setQrCodes(res.data?.data || []))
      .catch(() => setQrCodes([]));
  }, [bookingId]);

  const waiting = booking?.booking_status === 'pending';
  const paymentSent = booking?.payment?.payment_status === 'pending';

  // Bakong QR for this amount. It expires after 10 minutes, so renew it at 9.
  useEffect(() => {
    setKhqr(null);
    setKhqrError(null);
    if (!waiting || paymentSent) return;
    const load = async () => {
      const { data, error: qrError } = await generateKhqr(bookingId);
      setKhqr(data?.data || null);
      setKhqrError(qrError);
    };
    load();
    const renew = setInterval(load, 9 * 60 * 1000);
    return () => clearInterval(renew);
  }, [bookingId, waiting, paymentSent]);

  // With a Bakong API token the server can see the money arrive by itself.
  useEffect(() => {
    if (!waiting || !khqr?.auto_check) return;
    const poll = setInterval(async () => {
      const { data } = await checkQrStatus(bookingId);
      if (data?.data?.paid) {
        clearBooking();
        toast.success('Payment received. Your ticket is ready.');
        fetchBooking();
      }
    }, 5000);
    return () => clearInterval(poll);
  }, [bookingId, waiting, khqr?.auto_check]);

  const fetchBooking = async () => {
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

  const handlePayment = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setAlert(null);
    const { error: paymentError } = await processPayment({
      booking_id: bookingId,
      payment_method: paymentMethod,
      reference,
    });
    setProcessing(false);
    if (paymentError) {
      setAlert({ type: 'error', message: paymentError });
      return;
    }
    clearBooking();
    addNotification({
      title: 'Payment sent',
      message: 'We are checking your payment. Your ticket appears once it is approved.',
      icon: '⏳',
      link: `/payment/${bookingId}`,
    });
    toast.success('Payment sent for checking.');
    fetchBooking();
  };

  const paymentMethods = [
    { id: 'KHQR', name: 'KHQR / Bakong' },
    { id: 'ABA_PAY', name: 'ABA Pay' },
    { id: 'WING', name: 'Wing' },
  ];

  if (loading && !booking) {
    return (
      <CustomerLayout>
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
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
          <button onClick={() => navigate('/bookings')} className="btn-primary">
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
          <div className="card space-y-6">
            {booking.booking_status !== 'pending' ? (
              <div className="text-center space-y-4 py-6">
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {booking.booking_status === 'confirmed'
                    ? 'Payment approved. Your ticket is ready.'
                    : 'This booking was cancelled.'}
                </p>
                {booking.booking_status === 'confirmed' && (
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <InvoiceDownload bookingId={bookingId} />
                    <button onClick={() => navigate(`/my-bookings/${bookingId}`)} className="btn-primary">
                      View Ticket
                    </button>
                  </div>
                )}
              </div>
            ) : booking.payment?.payment_status === 'pending' ? (
              <div className="text-center space-y-4 py-6">
                <IoCheckmarkCircle size={64} className="text-yellow-500 mx-auto" />
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  Waiting for approval
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  We got your reference <span className="font-mono">{booking.payment.transaction_code}</span>.
                  Your ticket appears here after we check the payment.
                </p>
                <button onClick={fetchBooking} className="btn-primary">Check again</button>
              </div>
            ) : qrCodes.length === 0 && !khqr ? (
              <p className="text-gray-700 dark:text-gray-300 text-center py-6">
                {khqrError || 'Online payment is not set up yet. Your seats are saved; please contact us to pay.'}
              </p>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  1. Scan and pay {formatCurrency(booking.total_amount)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {khqr && (
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center space-y-2">
                      <img src={khqr.qr_image} alt="Bakong KHQR" className="mx-auto max-h-64 object-contain" />
                      <p className="font-semibold text-gray-900 dark:text-white">Bakong KHQR</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {khqr.merchant_name} {khqr.account_number}
                      </p>
                      {khqr.auto_check && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Your ticket appears by itself after you pay with this QR.
                        </p>
                      )}
                    </div>
                  )}
                  {qrCodes.map(qr => (
                    <div key={qr.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center space-y-2">
                      {qr.image_url && (
                        <img src={qr.image_url} alt={`${qr.bank_name} QR`} className="mx-auto max-h-64 object-contain" />
                      )}
                      <p className="font-semibold text-gray-900 dark:text-white">{qr.bank_name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {qr.account_name} {qr.account_number}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handlePayment} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    2. Send us the reference number
                  </h2>
                  <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="input-field">
                    {paymentMethods.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <input
                    value={reference}
                    onChange={e => setReference(e.target.value)}
                    placeholder="Transaction reference from your bank app"
                    className="input-field"
                    minLength={4}
                    maxLength={100}
                    required
                  />
                  <button type="submit" disabled={processing} className="btn-primary w-full text-lg py-3">
                    {processing ? 'Sending...' : 'I have paid'}
                  </button>
                </form>
              </>
            )}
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
                Your seats are held while we wait for your payment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Payment;
