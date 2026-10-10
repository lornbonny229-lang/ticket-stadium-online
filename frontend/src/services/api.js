import api from '../api/axios';

/**
 * Extract error message from API error response
 * @param {Error} error - Axios error object
 * @returns {string} Error message
 */
export const handleApiError = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors;
    // If errors is an object with field validation errors
    if (typeof errors === 'object') {
      const firstError = Object.values(errors)[0];
      return Array.isArray(firstError) ? firstError[0] : firstError;
    }
    return errors;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

export default api;
