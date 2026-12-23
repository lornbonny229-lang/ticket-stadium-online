import api, { handleApiError } from './api';

// ==================== DASHBOARD ====================

/**
 * Get admin dashboard statistics
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getDashboardStats = async () => {
  try {
    const response = await api.get('/admin/dashboard/stats');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== STADIUMS ====================

/**
 * Get all stadiums (admin)
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getStadiums = async (params = {}) => {
  try {
    const response = await api.get('/admin/stadiums', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get single stadium by ID (admin)
 */
export const getStadiumById = async (id) => {
  try {
    const response = await api.get(`/admin/stadiums/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Create new stadium
 * @param {object} stadiumData - Stadium data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const createStadium = async (stadiumData) => {
  try {
    const response = await api.post('/admin/stadiums', stadiumData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update stadium
 * @param {number} id - Stadium ID
 * @param {object} stadiumData - Updated stadium data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateStadium = async (id, stadiumData) => {
  try {
    const response = await api.put(`/admin/stadiums/${id}`, stadiumData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Delete stadium
 * @param {number} id - Stadium ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const deleteStadium = async (id) => {
  try {
    const response = await api.delete(`/admin/stadiums/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== EVENTS ====================

/**
 * Get all events (admin)
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getEvents = async (params = {}) => {
  try {
    const response = await api.get('/admin/events', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get single event by ID (admin)
 * @param {number} id - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getEventById = async (id) => {
  try {
    const response = await api.get(`/admin/events/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Create new event
 * @param {object} eventData - Event data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const createEvent = async (eventData) => {
  try {
    const response = await api.post('/admin/events', eventData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update event
 * @param {number} id - Event ID
 * @param {object} eventData - Updated event data
 * @returns {Promise<{data: object|null, error: string|null, validationErrors: object|null}>}
 */
export const updateEvent = async (id, eventData) => {
  try {
    const response = await api.post(`/admin/events/${id}`, eventData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null, validationErrors: null };
  } catch (error) {
    const rawErrors = error.response?.data?.errors;
    const validationErrors = rawErrors && typeof rawErrors === 'object' ? rawErrors : null;
    return { data: null, error: handleApiError(error), validationErrors };
  }
};

/**
 * Delete event
 * @param {number} id - Event ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const deleteEvent = async (id) => {
  try {
    const response = await api.delete(`/admin/events/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== SEATS ====================

/**
 * Generate seats for stadium
 * @param {number} stadiumId - Stadium ID
 * @param {object} config - Seat generation configuration
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const generateSeats = async (stadiumId, config) => {
  try {
    const response = await api.post(`/admin/stadiums/${stadiumId}/generate-seats`, config);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get all seats for a stadium
 * @param {number} stadiumId
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getSeats = async (stadiumId) => {
  try {
    const response = await api.get('/admin/seats', { params: { stadium_id: stadiumId } });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update a single seat
 * @param {number} id
 * @param {object} seatData - { seat_type?, price?, status? }
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateSeat = async (id, seatData) => {
  try {
    const response = await api.put(`/admin/seats/${id}`, seatData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Bulk update multiple seats
 * @param {object} payload - { seat_ids: number[], seat_type?, price?, status? }
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const bulkUpdateSeats = async (payload) => {
  try {
    const response = await api.post('/admin/seats/bulk-update', payload);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== BOOKINGS ====================

/**
 * Get all bookings (admin)
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getBookings = async (params = {}) => {
  try {
    const response = await api.get('/admin/bookings', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update booking status
 * @param {number} id - Booking ID
 * @param {string} status - New status
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateBookingStatus = async (id, status) => {
  try {
    const response = await api.put(`/admin/bookings/${id}/status`, { status });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Process refund for booking
 * @param {number} id - Booking ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const refund = async (id) => {
  try {
    const response = await api.post(`/admin/bookings/${id}/refund`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== USERS ====================

/**
 * Get all users (admin)
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getUsers = async (params = {}) => {
  try {
    const response = await api.get('/admin/users', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update user
 * @param {number} id - User ID
 * @param {object} userData - Updated user data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateUser = async (id, userData) => {
  try {
    const response = await api.put(`/admin/users/${id}`, userData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Toggle user block status
 * @param {number} id - User ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const toggleBlockUser = async (id) => {
  try {
    const response = await api.put(`/admin/users/${id}/toggle-block`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== REPORTS ====================

/**
 * Get reports
 * @param {string} type - Report type (daily, monthly, event, revenue)
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getReports = async (type, params = {}) => {
  try {
    const response = await api.get(`/admin/reports/${type}`, { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Export report as PDF
 * @param {string} type - Report type
 * @param {object} params - Query parameters
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const exportReportPDF = async (type, params = {}) => {
  try {
    const response = await api.get('/admin/reports/export', {
      params: { ...params, type },
      responseType: 'blob'
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};


// ==================== HERO BANNERS ====================

/**
 * Get all hero banners (admin)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getHeroBannersAdmin = async () => {
  try {
    const response = await api.get('/admin/hero-banners');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Create new hero banner
 * @param {FormData} formData - Banner data with image
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const createHeroBanner = async (formData) => {
  try {
    const response = await api.post('/admin/hero-banners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update hero banner
 * @param {number} id - Banner ID
 * @param {FormData} formData - Banner data with image
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateHeroBanner = async (id, formData) => {
  try {
    const response = await api.post(`/admin/hero-banners/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Delete hero banner
 * @param {number} id - Banner ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const deleteHeroBanner = async (id) => {
  try {
    const response = await api.delete(`/admin/hero-banners/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Toggle hero banner active status
 * @param {number} id - Banner ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const toggleHeroBannerActive = async (id) => {
  try {
    const response = await api.put(`/admin/hero-banners/${id}/toggle-active`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

// ==================== PROMOTIONAL OFFERS ====================

/**
 * Get all promotional offers (admin)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPromotionalOffersAdmin = async () => {
  try {
    const response = await api.get('/admin/promotional-offers');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Create new promotional offer
 * @param {FormData} formData - Offer data with image
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const createPromotionalOffer = async (formData) => {
  try {
    const response = await api.post('/admin/promotional-offers', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update promotional offer
 * @param {number} id - Offer ID
 * @param {FormData} formData - Offer data with image
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updatePromotionalOffer = async (id, formData) => {
  try {
    const response = await api.post(`/admin/promotional-offers/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Delete promotional offer
 * @param {number} id - Offer ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const deletePromotionalOffer = async (id) => {
  try {
    const response = await api.delete(`/admin/promotional-offers/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Toggle promotional offer active status
 * @param {number} id - Offer ID
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const togglePromotionalOfferActive = async (id) => {
  try {
    const response = await api.put(`/admin/promotional-offers/${id}/toggle-active`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
