import api, { handleApiError } from './api';

/**
 * Create a new booking
 * @param {object} bookingData - Booking data (event_id, seat_ids, etc.)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const createBooking = async (bookingData) => {
  try {
    const response = await api.post('/bookings', bookingData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get all bookings for current user
 * @param {object} params - Query parameters (status, page, limit)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getBookings = async (params = {}) => {
  try {
    const response = await api.get('/bookings', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get single booking by ID
 * @param {number} id - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getBookingById = async (id) => {
  try {
    const response = await api.get(`/bookings/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Cancel a booking
 * @param {number} id - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const cancelBooking = async (id) => {
  try {
    const response = await api.put(`/bookings/${id}/cancel`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Confirm a booking (after payment)
 * @param {number} id - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const confirmBooking = async (id) => {
  try {
    const response = await api.put(`/bookings/${id}/confirm`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get booking statistics for user
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getBookingStats = async () => {
  try {
    const response = await api.get('/bookings/stats');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
