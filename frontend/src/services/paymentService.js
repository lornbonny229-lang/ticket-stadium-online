import api, { handleApiError } from './api';

/**
 * Process a payment
 * @param {object} paymentData - Payment data (booking_id, payment_method, transaction_code)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const processPayment = async (paymentData) => {
  try {
    const response = await api.post('/payments/process', paymentData);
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
 * Get payment status by payment ID
 * @param {number} id - Payment ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPaymentById = async (id) => {
  try {
    const response = await api.get(`/payments/${id}/status`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
