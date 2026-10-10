import api, { handleApiError } from './api';

/**
 * Get all events with optional filters
 * @param {object} params - Query parameters (search, category, date, stadium_id)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getEvents = async (params = {}) => {
  try {
    const response = await api.get('/events', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get single event by ID
 * @param {number} id - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getEventById = async (id) => {
  try {
    const response = await api.get(`/events/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get all stadiums
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getStadiums = async () => {
  try {
    const response = await api.get('/stadiums');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get single stadium by ID
 * @param {number} id - Stadium ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getStadiumById = async (id) => {
  try {
    const response = await api.get(`/stadiums/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get featured/upcoming events
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getFeaturedEvents = async () => {
  try {
    const response = await api.get('/events/featured');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get event categories
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getEventCategories = async () => {
  try {
    const response = await api.get('/events/categories');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
