import api, { handleApiError } from './api';

/**
 * Process a payment
 * @param {object} paymentData - Payment data (booking_id, payment_method, transaction_code)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const processPayment = async (paymentData) => {
  try {
    const response = await api.post('/payments', paymentData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Check payment status
 * @param {number} id - Payment ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const checkPaymentStatus = async (id) => {
  try {
    const response = await api.get(`/payments/${id}/status`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get payment details by ID
 * @param {number} id - Payment ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPaymentById = async (id) => {
  try {
    const response = await api.get(`/payments/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get payment by booking ID
 * @param {number} bookingId - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPaymentByBookingId = async (bookingId) => {
  try {
    const response = await api.get(`/bookings/${bookingId}/payment`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get supported payment methods
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPaymentMethods = async () => {
  try {
    const response = await api.get('/payments/methods');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Verify KHQR payment
 * @param {object} data - Verification data (transaction_code, booking_id)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const verifyKHQRPayment = async (data) => {
  try {
    const response = await api.post('/payments/verify-khqr', data);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
