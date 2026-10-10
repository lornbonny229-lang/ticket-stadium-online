/**
 * StatusBadge Component
 * @param {Object} props
 * @param {string} props.status - Status: 'pending', 'confirmed', 'cancelled', 'completed', 'paid', 'failed'
 */
const StatusBadge = ({ status }) => {
  const statusMap = {
    pending: 'badge-warning',
    confirmed: 'badge-info',
    cancelled: 'badge-danger',
    completed: 'badge-success',
    paid: 'badge-success',
    failed: 'badge-danger'
  };

  const badgeClass = statusMap[status?.toLowerCase()] || 'badge-info';
  const displayText = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : '';

  return (
    <span className={badgeClass}>
      {displayText}
    </span>
  );
};

export default StatusBadge;
