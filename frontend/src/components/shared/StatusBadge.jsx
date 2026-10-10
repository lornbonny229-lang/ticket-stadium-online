import React from 'react';

/**
 * StatusBadge component for displaying booking/payment status
 * @param {string} status - Status value: 'pending', 'confirmed', 'cancelled', 'completed'
 */
const StatusBadge = ({ status }) => {
  const statusMap = {
    pending: 'badge-warning',
    confirmed: 'badge-info',
    cancelled: 'badge-danger',
    completed: 'badge-success',
    paid: 'badge-success',
    failed: 'badge-danger',
    refunded: 'badge-danger'
  };

  const normalizedStatus = status?.toLowerCase() || 'pending';
  const badgeClass = statusMap[normalizedStatus] || 'badge-info';

  return (
    <span className={badgeClass}>
      {status}
    </span>
  );
};

export default StatusBadge;
