import api from '../api/axios';

/**
 * Extract error message from API error response
 * @param {Error} error - Axios error object
 * @returns {string} Error message
 */
export const handleApiError = (error) => {
  if (error.response?.data?.message) {
    // If there are validation errors, append them
    if (error.response.data.errors && typeof error.response.data.errors === 'object') {
      const errorMessages = Object.entries(error.response.data.errors)
        .map(([field, messages]) => {
          const msgArray = Array.isArray(messages) ? messages : [messages];
          return `${field}: ${msgArray.join(', ')}`;
        })
        .join('; ');
      return `${error.response.data.message}. ${errorMessages}`;
    }
    return error.response.data.message;
  }
  
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors;
    // If errors is an object with field validation errors
    if (typeof errors === 'object') {
      const errorMessages = Object.entries(errors)
        .map(([field, messages]) => {
          const msgArray = Array.isArray(messages) ? messages : [messages];
          return `${field}: ${msgArray.join(', ')}`;
        })
        .join('; ');
      return errorMessages;
    }
    return errors;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

export default api;
