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

/**
 * Generate Bakong/KHQR QR code for a booking
 */
export const generateKhqr = async (bookingId) => {
  try {
    const response = await api.post('/payments/generate-qr', { booking_id: bookingId });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get invoice JSON for a booking
 */
export const getInvoice = async (bookingId) => {
  try {
    const response = await api.get(`/invoices/${bookingId}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Poll Bakong KHQR payment status for a booking.
 * Returns { paid: bool, booking?, ticket? } inside data.data
 */
export const checkQrStatus = async (bookingId) => {
  try {
    const response = await api.get(`/payments/${bookingId}/qr-status`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Download invoice PDF — triggers browser file download
 */
export const downloadInvoicePdf = async (bookingId) => {
  try {
    const response = await api.get(`/invoices/${bookingId}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${bookingId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return { data: true, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
