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

  const handleViewDetails = () => {
    navigate(`/events/${event.id}`);
  };

  const handleBookTickets = (e) => {
    e.stopPropagation();
    navigate(`/events/${event.id}/seats`);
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
  const isUpcoming = event.status === 'upcoming';

  return (
    <div className="card-hover overflow-hidden !p-0">
      <div 
        className="relative h-52 cursor-pointer overflow-hidden"
        onClick={handleViewDetails}
      >
        <img 
          src={imageSrc} 
          alt={event.event_name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=Event+Image';
          }}
        />
        {event.status && (
          <div className={`absolute top-2 right-2 px-3 py-1 rounded-full text-sm font-semibold ${
            isUpcoming 
              ? 'bg-green-500 text-white' 
              : 'bg-gray-500 text-white'
          }`}>
            {event.status.toUpperCase()}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 
          className="mb-3 line-clamp-1 cursor-pointer text-xl font-bold text-gray-900 hover:text-emerald-700 dark:text-gray-100 dark:hover:text-emerald-400"
          onClick={handleViewDetails}
        >
          {event.event_name}
        </h3>
        <div className="space-y-2 mb-4">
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
          <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
            <FiDollarSign className="flex-shrink-0" size={16} />
            <span>{formatPrice(event.ticket_price)}</span>
          </div>
        </div>
        
        {/* Action Buttons */}
        {isUpcoming ? (
          <div className="flex gap-2">
            <button 
              onClick={handleViewDetails}
              className="btn-secondary flex-1 flex items-center justify-center gap-2"
            >
              👁️ View
            </button>
            <button 
              onClick={handleBookTickets}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              🎫 Book
            </button>
          </div>
        ) : (
          <button 
            onClick={handleViewDetails}
            className="btn-secondary w-full"
          >
            View Details
          </button>
        )}
      </div>
    </div>
  );
};

export default EventCard;
