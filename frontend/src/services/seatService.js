import api, { handleApiError } from './api';

/**
 * Get seats for a stadium and event
 * @param {number} stadiumId - Stadium ID
 * @param {number} eventId - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getSeats = async (stadiumId, eventId) => {
  try {
    const response = await api.get(`/stadiums/${stadiumId}/seats`, {
      params: { event_id: eventId }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Check seat availability
 * @param {array} seatIds - Array of seat IDs to check
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const checkAvailability = async (seatIds) => {
  try {
    const response = await api.post('/seats/check-availability', {
      seat_ids: seatIds
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get seats by section
 * @param {number} stadiumId - Stadium ID
 * @param {string} section - Section name (VIP, Regular)
 * @param {number} eventId - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getSeatsBySection = async (stadiumId, section, eventId) => {
  try {
    const response = await api.get(`/stadiums/${stadiumId}/seats`, {
      params: { section, event_id: eventId }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get available seat count for event
 * @param {number} eventId - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getAvailableSeatCount = async (eventId) => {
  try {
    const response = await api.get(`/events/${eventId}/available-seats`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
