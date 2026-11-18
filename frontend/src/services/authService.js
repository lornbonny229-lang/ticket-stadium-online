import api, { handleApiError } from './api';

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Register new user
 * @param {object} userData - User registration data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Logout user
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const logout = async () => {
  try {
    const response = await api.post('/auth/logout');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get current user profile
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getUser = async () => {
  try {
    const response = await api.get('/auth/user');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Update user profile
 * @param {object} userData - Updated user data
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const updateProfile = async (userData) => {
  try {
    const response = await api.put('/auth/profile', userData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Request password reset
 * @param {string} email - User email
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Reset password with token
 * @param {object} resetData - Reset data (token, email, password, password_confirmation)
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const resetPassword = async (resetData) => {
  try {
    const response = await api.post('/auth/reset-password', resetData);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Verify the 6-digit OTP code
 * @param {string} email
 * @param {string} code  - 6-digit string
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const verifyResetCode = async (email, code) => {
  try {
    const response = await api.post('/auth/verify-reset-code', { email, code });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
