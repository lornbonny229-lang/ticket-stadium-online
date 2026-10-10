import React, { useState, useEffect } from 'react';
import { 
  IoCheckmarkCircle, 
  IoCloseCircle, 
  IoWarning, 
  IoInformationCircle,
  IoClose 
} from 'react-icons/io5';

/**
 * Alert component with auto-dismiss
 * @param {string} type - Alert variant: 'success', 'error', 'warning', or 'info'
 * @param {string} message - Alert message text
 * @param {function} onClose - Callback when alert is dismissed
 * @param {number} duration - Auto-dismiss duration in ms (default: 5000)
 */
const Alert = ({ type = 'info', message, onClose, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        if (onClose) onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  const styles = {
    success: {
      container: 'bg-green-100 dark:bg-green-900 border-green-500 text-green-800 dark:text-green-100',
      icon: IoCheckmarkCircle,
      iconColor: 'text-green-500'
    },
    error: {
      container: 'bg-red-100 dark:bg-red-900 border-red-500 text-red-800 dark:text-red-100',
      icon: IoCloseCircle,
      iconColor: 'text-red-500'
    },
    warning: {
      container: 'bg-yellow-100 dark:bg-yellow-900 border-yellow-500 text-yellow-800 dark:text-yellow-100',
      icon: IoWarning,
      iconColor: 'text-yellow-500'
    },
    info: {
      container: 'bg-blue-100 dark:bg-blue-900 border-blue-500 text-blue-800 dark:text-blue-100',
      icon: IoInformationCircle,
      iconColor: 'text-blue-500'
    }
  };

  const { container, icon: Icon, iconColor } = styles[type] || styles.info;

  return (
    <div 
      className={`flex items-start gap-3 p-4 rounded-lg border-l-4 ${container} shadow-md`}
      role="alert"
    >
      <Icon className={`${iconColor} flex-shrink-0 mt-0.5`} size={24} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={handleClose}
        className="flex-shrink-0 hover:opacity-70 transition-opacity"
        aria-label="Close alert"
      >
        <IoClose size={20} />
      </button>
    </div>
  );
};

export default Alert;
