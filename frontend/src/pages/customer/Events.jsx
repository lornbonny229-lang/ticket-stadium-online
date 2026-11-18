import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import EventCard from '../../components/shared/EventCard';
import SearchBar from '../../components/shared/SearchBar';
import Pagination from '../../components/shared/Pagination';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { getEvents, getStadiums } from '../../services/eventService';
import { IoFilterOutline } from 'react-icons/io5';

/**
 * Events page - Search, filter, and browse all events
 */
const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    stadium_id: searchParams.get('stadium_id') || '',
    sport_type: searchParams.get('sport_type') || '',
    date: searchParams.get('date') || '',
    status: 'upcoming'
  });
  
  const [pagination, setPagination] = useState({
    currentPage: parseInt(searchParams.get('page')) || 1,
    totalPages: 1,
    perPage: 12
  });

  useEffect(() => {
    fetchStadiums();
  }, []); // Only run once on mount

  useEffect(() => {
    // Debounce API calls - wait 300ms after filters/page change
    const timeoutId = setTimeout(() => {
      fetchEvents();
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [filters.search, filters.stadium_id, filters.sport_type, filters.date, filters.status, pagination.currentPage]);

  const fetchStadiums = async () => {
    try {
      const { data } = await getStadiums();
      if (data) {
        let stadiumsList = [];
        if (Array.isArray(data)) {
          stadiumsList = data;
        } else if (data && Array.isArray(data.data)) {
          stadiumsList = data.data;
        }
        setStadiums(stadiumsList);
      }
    } catch (err) {
      console.error('Error fetching stadiums:', err);
      setStadiums([]);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        ...filters,
        page: pagination.currentPage,
        limit: pagination.perPage
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });
      
      const { data, error: apiError } = await getEvents(params);
      
      if (apiError) {
        setError(apiError);
        setEvents([]);
      } else {
        // API returns paginated: { success: true, data: { data: [...], current_page, last_page, etc } }
        let eventsList = [];
        let totalPages = 1;
        let currentPageNum = pagination.currentPage;
        
        if (data?.data?.data && Array.isArray(data.data.data)) {
          // Paginated response
          eventsList = data.data.data;
          totalPages = data.data.last_page || 1;
          currentPageNum = data.data.current_page || pagination.currentPage;
        } else if (Array.isArray(data?.data)) {
          eventsList = data.data;
        } else if (Array.isArray(data)) {
          eventsList = data;
        }
        
        setEvents(eventsList);
        
        // Only update pagination if values actually changed
        // Use separate comparison to avoid unnecessary state updates
        setPagination(prev => {
          if (prev.totalPages === totalPages) {
            return prev; // Return same reference if no change
          }
          return {
            ...prev,
            totalPages: totalPages
          };
        });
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
    setFilters(prev => ({ ...prev, search: query }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    updateURLParams({ search: query, page: 1 });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    updateURLParams({ [name]: value, page: 1 });
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    updateURLParams({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateURLParams = (params) => {
    const newParams = new URLSearchParams(searchParams);
    Object.keys(params).forEach(key => {
      if (params[key]) {
        newParams.set(key, params[key]);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      stadium_id: '',
      sport_type: '',
      date: '',
      status: 'upcoming'
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    setSearchParams({});
  };

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          All Events
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Browse and book tickets for upcoming events
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card mb-8">
        <div className="flex items-center gap-2 mb-4">
          <IoFilterOutline size={24} className="text-gray-600 dark:text-gray-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Search & Filters
          </h2>
        </div>

        <div className="space-y-4">
          {/* Search Bar */}
          <div>
            <SearchBar 
              onSearch={handleSearch}
              placeholder="Search events..."
            />
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Stadium Filter */}
            <div>
              <label htmlFor="stadium_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Stadium
              </label>
              <select
                id="stadium_id"
                name="stadium_id"
                value={filters.stadium_id}
                onChange={handleFilterChange}
                className="input-field"
              >
                <option value="">All Stadiums</option>
                {Array.isArray(stadiums) && stadiums.map(stadium => (
                  <option key={stadium.id} value={stadium.id}>
                    {stadium.stadium_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sport_type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sport
              </label>
              <select
                id="sport_type"
                name="sport_type"
                value={filters.sport_type}
                onChange={handleFilterChange}
                className="input-field"
              >
                <option value="">All Sports</option>
                <option value="football">Football</option>
                <option value="volleyball">Volleyball</option>
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={filters.date}
                onChange={handleFilterChange}
                className="input-field"
              />
            </div>

            {/* Clear Filters Button */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="btn-secondary w-full"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg">{error}</p>
          <button 
            onClick={fetchEvents}
            className="btn-primary mt-4"
          >
            Try Again
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            No events found matching your criteria.
          </p>
          <button 
            onClick={clearFilters}
            className="btn-primary mt-4"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </CustomerLayout>
  );
};

export default Events;
