import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoLocationOutline, IoCalendarOutline, IoTicketOutline } from 'react-icons/io5';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

/**
 * EventCard component for displaying event summary
 * @param {object} event - Event object with event details
 */
const EventCard = ({ event }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/events/${event.id}`);
  };

  // Placeholder image if event_image is not available
  const imageSrc = event.event_image 
    ? `http://localhost:8000/storage/${event.event_image}` 
    : 'https://via.placeholder.com/400x250?text=Stadium+Event';

  return (
    <div 
      className="card-hover"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === 'Enter' && handleClick()}
    >
      {/* Event Image */}
      <div className="relative h-48 overflow-hidden rounded-t-xl -m-6 mb-4">
        <img 
          src={imageSrc}
          alt={event.event_name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x250?text=Stadium+Event';
          }}
        />
        {event.status === 'inactive' && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold">
              Event Ended
            </span>
          </div>
        )}
      </div>

      {/* Event Details */}
      <div className="space-y-3">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 line-clamp-2">
          {event.event_name}
        </h3>

        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <IoLocationOutline size={18} />
          <span className="text-sm">{event.stadium?.stadium_name || 'Stadium'}</span>
        </div>

        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <IoCalendarOutline size={18} />
          <span className="text-sm">{formatDate(event.event_date)}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <IoTicketOutline size={20} className="text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">From</span>
          </div>
          <span className="text-2xl font-bold text-blue-600">
            {formatCurrency(event.ticket_price)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
