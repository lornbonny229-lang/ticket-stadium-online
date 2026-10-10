import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import EventCard from '../../components/shared/EventCard';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import SearchBar from '../../components/shared/SearchBar';
import { getEvents } from '../../services/eventService';
import { IoCalendarOutline, IoLocationOutline, IoTrendingUpOutline } from 'react-icons/io5';

/**
 * Home page - Featured and upcoming events
 */
const Home = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    setLoading(true);
    setError(null);
    
    const { data, error: apiError } = await getEvents({ limit: 6, status: 'active' });
    
    setLoading(false);
    
    if (apiError) {
      setError(apiError);
    } else {
      setEvents(data?.data || data || []);
    }
  };

  const handleSearch = (query) => {
    if (query) {
      navigate(`/events?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 md:p-12 mb-12 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Book Your Stadium Tickets
          </h1>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Experience the thrill of live events. Book your seats now!
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <SearchBar 
              onSearch={handleSearch}
              placeholder="Search for events, stadiums, or teams..."
            />
          </div>
        </div>
      </section>

      {/* Quick Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="card text-center">
          <IoCalendarOutline size={48} className="mx-auto mb-4 text-blue-600" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">100+</h3>
          <p className="text-gray-600 dark:text-gray-400">Events Available</p>
        </div>
        <div className="card text-center">
          <IoLocationOutline size={48} className="mx-auto mb-4 text-blue-600" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">50+</h3>
          <p className="text-gray-600 dark:text-gray-400">Stadiums</p>
        </div>
        <div className="card text-center">
          <IoTrendingUpOutline size={48} className="mx-auto mb-4 text-blue-600" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">10K+</h3>
          <p className="text-gray-600 dark:text-gray-400">Happy Customers</p>
        </div>
      </section>

      {/* Featured Events Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Featured Events
          </h2>
          <button 
            onClick={() => navigate('/events')}
            className="btn-secondary"
          >
            View All Events
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-600 dark:text-red-400 text-lg">{error}</p>
            <button 
              onClick={fetchFeaturedEvents}
              className="btn-primary mt-4"
            >
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No events available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Call to Action */}
      <section className="mt-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 md:p-12 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Don't Miss Out!</h2>
        <p className="text-lg mb-6 opacity-90">
          Get notified about upcoming events and exclusive offers.
        </p>
        <button 
          onClick={() => navigate('/events')}
          className="bg-white text-purple-600 hover:bg-gray-100 font-bold py-3 px-8 rounded-lg transition-colors"
        >
          Browse All Events
        </button>
      </section>
    </CustomerLayout>
  );
};

export default Home;
