import React, { useEffect, useState } from 'react';
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from 'react-icons/fi';

/**
 * Alert Component
 * @param {Object} props
 * @param {string} props.type - Alert type: 'success', 'error', 'warning', or 'info'
 * @param {string} props.message - Alert message
 * @param {Function} props.onClose - Close handler
 */
const Alert = ({ type = 'info', message, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!isVisible) return null;

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  const variants = {
    success: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-500',
      text: 'text-green-800 dark:text-green-200',
      icon: FiCheckCircle,
      iconColor: 'text-green-500'
    },
    error: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-500',
      text: 'text-red-800 dark:text-red-200',
      icon: FiAlertCircle,
      iconColor: 'text-red-500'
    },
    warning: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-500',
      text: 'text-yellow-800 dark:text-yellow-200',
      icon: FiAlertTriangle,
      iconColor: 'text-yellow-500'
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-500',
      text: 'text-blue-800 dark:text-blue-200',
      icon: FiInfo,
      iconColor: 'text-blue-500'
    }
  };

  const variant = variants[type];
  const Icon = variant.icon;

  return (
    <div className={`${variant.bg} ${variant.text} border-l-4 ${variant.border} p-4 rounded-lg shadow-md flex items-start gap-3`}>
      <Icon className={`${variant.iconColor} flex-shrink-0 mt-0.5`} size={20} />
      <p className="flex-1">{message}</p>
      <button
        onClick={handleClose}
        className={`${variant.iconColor} hover:opacity-70 transition-opacity flex-shrink-0`}
        aria-label="Close alert"
      >
        <FiX size={20} />
      </button>
    </div>
  );
};

export default Alert;
