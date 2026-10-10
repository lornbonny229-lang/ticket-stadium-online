import { format, parseISO, isValid } from 'date-fns';

/**
 * Format a date to a readable string
 * @param {Date|string} date - Date object or ISO string
 * @param {string} formatStr - Format pattern (default: 'MMM dd, yyyy')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Date formatting error:', error);
    return '';
  }
};

/**
 * Format a time to a readable string
 * @param {Date|string} time - Date object, ISO string, or time string (HH:mm:ss)
 * @param {string} formatStr - Format pattern (default: 'hh:mm a')
 * @returns {string} Formatted time string
 */
export const formatTime = (time, formatStr = 'hh:mm a') => {
  if (!time) return '';
  
  try {
    let dateObj;
    
    // If time is a string like "14:30:00", convert to Date
    if (typeof time === 'string' && time.includes(':')) {
      const [hours, minutes] = time.split(':');
      dateObj = new Date();
      dateObj.setHours(parseInt(hours, 10));
      dateObj.setMinutes(parseInt(minutes, 10));
      dateObj.setSeconds(0);
    } else {
      dateObj = typeof time === 'string' ? parseISO(time) : time;
    }
    
    if (!isValid(dateObj)) return '';
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Time formatting error:', error);
    return '';
  }
};

/**
 * Format a datetime to a readable string
 * @param {Date|string} datetime - Date object or ISO string
 * @param {string} formatStr - Format pattern (default: 'MMM dd, yyyy hh:mm a')
 * @returns {string} Formatted datetime string
 */
export const formatDateTime = (datetime, formatStr = 'MMM dd, yyyy hh:mm a') => {
  if (!datetime) return '';
  
  try {
    const dateObj = typeof datetime === 'string' ? parseISO(datetime) : datetime;
    if (!isValid(dateObj)) return '';
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('DateTime formatting error:', error);
    return '';
  }
};
