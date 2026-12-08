/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {object} {valid: boolean, error: string}
 */
export const validateEmail = (email) => {
  if (!email) {
    return { valid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please enter a valid email address' };
  }

  return { valid: true, error: '' };
};

/**
 * Validate phone number — optional field
 */
export const validatePhone = (phone) => {
  if (!phone) return { valid: true, error: '' }; // optional
  const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  if (!/^\d{6,15}$/.test(cleanPhone)) {
    return { valid: false, error: 'Please enter a valid phone number' };
  }
  return { valid: true, error: '' };
};

/**
 * Validate password — only requires 8+ characters, any characters allowed
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, error: 'Password is required' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  return { valid: true, error: '' };
};

/**
 * Validate confirm password
 * @param {string} password - Original password
 * @param {string} confirmPassword - Confirmation password
 * @returns {object} {valid: boolean, error: string}
 */
export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) {
    return { valid: false, error: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match' };
  }

  return { valid: true, error: '' };
};

/**
 * Validate required field
 * @param {string} value - Value to validate
 * @param {string} fieldName - Field name for error message
 * @returns {object} {valid: boolean, error: string}
 */
export const validateRequired = (value, fieldName = 'This field') => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { valid: false, error: `${fieldName} is required` };
  }

  return { valid: true, error: '' };
};
