import api, { handleApiError } from './api';

/**
 * Get all tickets for current user
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getTickets = async () => {
  try {
    const response = await api.get('/tickets');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get ticket by booking ID
 * @param {number} bookingId - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getTicketByBookingId = async (bookingId) => {
  try {
    const response = await api.get(`/tickets/booking/${bookingId}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Download ticket PDF
 * @param {number} bookingId - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const downloadTicket = async (bookingId) => {
  try {
    const response = await api.get(`/tickets/${bookingId}/download-pdf`, {
      responseType: 'blob'
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get ticket by ticket code
 * @param {string} ticketCode - Unique ticket code
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getTicketByCode = async (ticketCode) => {
  try {
    const response = await api.get(`/tickets/code/${ticketCode}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Verify ticket (scan QR code)
 * @param {string} qrCode - QR code data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const verifyTicket = async (qrCode) => {
  try {
    const response = await api.post('/tickets/verify', { qr_code: qrCode });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Resend ticket email
 * @param {number} bookingId - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const resendTicketEmail = async (bookingId) => {
  try {
    const response = await api.post(`/tickets/${bookingId}/resend`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
