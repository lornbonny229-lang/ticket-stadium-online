import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { FiCalendar, FiMapPin, FiDollarSign } from 'react-icons/fi';

/**
 * EventCard Component
 * @param {Object} props
 * @param {Object} props.event - Event object with id, event_name, event_date, ticket_price, stadium, event_image, status
 */
const EventCard = ({ event }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/events/${event.id}`);
  };

  const formatPrice = (price) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const formatDate = (date) => {
    try {
      return format(new Date(date), 'MMM dd, yyyy');
    } catch (error) {
      return date;
    }
  };

  const imageSrc = event.event_image || 'https://via.placeholder.com/400x300?text=Event+Image';

  return (
    <div 
      className="card-hover overflow-hidden"
      onClick={handleClick}
    >
      <div className="relative h-48 overflow-hidden rounded-t-lg">
        <img 
          src={imageSrc} 
          alt={event.event_name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=Event+Image';
          }}
        />
        {event.status && event.status !== 'active' && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {event.status.toUpperCase()}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 line-clamp-1">
          {event.event_name}
        </h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <FiCalendar className="flex-shrink-0" size={16} />
            <span className="text-sm">{formatDate(event.event_date)}</span>
          </div>
          {event.stadium && (
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FiMapPin className="flex-shrink-0" size={16} />
              <span className="text-sm line-clamp-1">
                {typeof event.stadium === 'object' ? event.stadium.stadium_name : event.stadium}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold">
            <FiDollarSign className="flex-shrink-0" size={16} />
            <span>{formatPrice(event.ticket_price)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
