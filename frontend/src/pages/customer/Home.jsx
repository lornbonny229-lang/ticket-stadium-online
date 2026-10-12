import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import EventCard from '../../components/shared/EventCard';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import SearchBar from '../../components/shared/SearchBar';
import { getEvents } from '../../services/eventService';
import { IoCalendarOutline, IoLocationOutline, IoTrendingUpOutline, IoTicketOutline, IoStarOutline, IoFlashOutline } from 'react-icons/io5';

/**
 * Home page - Featured and upcoming events with dynamic design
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
    
    try {
      const { data, error: apiError } = await getEvents({ limit: 6, status: 'upcoming' });
      
      if (apiError) {
        setError(apiError);
        setEvents([]);
      } else {
        // Safely extract events array
        let eventsList = [];
        if (Array.isArray(data)) {
          eventsList = data;
        } else if (data && Array.isArray(data.data)) {
          eventsList = data.data;
        } else if (data && data.events && Array.isArray(data.events)) {
          eventsList = data.events;
        }
        setEvents(eventsList);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    if (query) {
      navigate(`/events?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <CustomerLayout>
      {/* Hero Section - Enhanced */}
      <section className="relative bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 rounded-3xl p-8 md:p-16 mb-12 text-white overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute w-96 h-96 bg-white rounded-full blur-3xl -top-48 -left-48"></div>
          <div className="absolute w-96 h-96 bg-purple-300 rounded-full blur-3xl -bottom-48 -right-48"></div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full text-sm font-semibold">
            🎉 New Events Added Daily!
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Experience The
            <span className="block mt-2 bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
              Magic of Live Events
            </span>
          </h1>
          
          <p className="text-lg md:text-xl mb-10 opacity-90 max-w-2xl mx-auto">
            Your gateway to unforgettable moments. Book premium stadium seats with instant confirmation.
          </p>
          
          {/* Enhanced Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <SearchBar 
              onSearch={handleSearch}
              placeholder="🔍 Search events, stadiums, teams..."
            />
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={() => navigate('/events')}
              className="bg-white text-indigo-700 hover:bg-yellow-300 hover:text-indigo-900 font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              🎫 Browse Events
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="bg-transparent border-2 border-white hover:bg-white hover:text-indigo-700 font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              ✨ Join Now
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2">
          <div className="text-center">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-4">
              <IoCalendarOutline size={48} className="text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">100+</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">Events Available</p>
          </div>
        </div>
        
        <div className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2">
          <div className="text-center">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4">
              <IoLocationOutline size={48} className="text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">50+</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">Stadiums</p>
          </div>
        </div>
        
        <div className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2">
          <div className="text-center">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 mb-4">
              <IoTrendingUpOutline size={48} className="text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">10K+</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">Happy Customers</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mb-16 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 md:p-12">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10 text-gray-900 dark:text-white">
          Why Choose Us?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center group">
            <div className="inline-flex p-6 rounded-2xl bg-blue-500 mb-4 transform transition-all duration-300 group-hover:scale-110 shadow-lg">
              <IoTicketOutline size={40} className="text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Easy Booking</h3>
            <p className="text-gray-600 dark:text-gray-400">Book tickets in just 3 clicks</p>
          </div>
          
          <div className="text-center group">
            <div className="inline-flex p-6 rounded-2xl bg-yellow-500 mb-4 transform transition-all duration-300 group-hover:scale-110 shadow-lg">
              <IoFlashOutline size={40} className="text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Instant Confirmation</h3>
            <p className="text-gray-600 dark:text-gray-400">Get tickets immediately</p>
          </div>
          
          <div className="text-center group">
            <div className="inline-flex p-6 rounded-2xl bg-purple-500 mb-4 transform transition-all duration-300 group-hover:scale-110 shadow-lg">
              <IoStarOutline size={40} className="text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Best Seats</h3>
            <p className="text-gray-600 dark:text-gray-400">Choose your perfect spot</p>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              🔥 Trending Events
            </h2>
            <p className="text-gray-600 dark:text-gray-400">Don't miss these popular events</p>
          </div>
          <button 
            onClick={() => navigate('/events')}
            className="btn-primary hover:scale-105 transform transition-all duration-300 shadow-lg"
          >
            View All Events →
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading amazing events...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-50 dark:bg-red-900 dark:bg-opacity-20 rounded-2xl">
            <div className="text-6xl mb-4">😕</div>
            <p className="text-red-600 dark:text-red-400 text-lg mb-4">{error}</p>
            <button 
              onClick={fetchFeaturedEvents}
              className="btn-primary transform hover:scale-105 transition-all"
            >
              🔄 Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-800 rounded-2xl">
            <div className="text-6xl mb-4">🎭</div>
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              No events available at the moment.
            </p>
            <p className="text-sm text-gray-500">Check back soon for exciting new events!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div 
                key={event.id}
                className="transform transition-all duration-300 hover:scale-105"
              >
                <EventCard event={event} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Call to Action */}
      <section className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-3xl p-10 md:p-16 text-white text-center overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute w-64 h-64 bg-white rounded-full blur-3xl top-0 left-0"></div>
          <div className="absolute w-64 h-64 bg-yellow-300 rounded-full blur-3xl bottom-0 right-0"></div>
        </div>

        <div className="relative z-10">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Don't Miss Out on the Action!
          </h2>
          <p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of fans experiencing unforgettable moments. Get exclusive deals and early access to tickets.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={() => navigate('/events')}
              className="bg-white text-purple-600 hover:bg-yellow-300 hover:text-purple-800 font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-110 shadow-lg"
            >
              🎫 Explore Events
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="bg-transparent border-2 border-white hover:bg-white hover:text-purple-600 font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-110"
            >
              💎 Get Premium Access
            </button>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
};

export default Home;
