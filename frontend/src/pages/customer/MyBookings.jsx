import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StatusBadge from '../../components/shared/StatusBadge';
import BackButton from '../../components/shared/BackButton';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { FiCalendar, FiMapPin, FiUsers, FiEye } from 'react-icons/fi';

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings');
      const bookingsData = response.data.data?.data || response.data.data || [];
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="mb-4">
            <BackButton to="/" label="Back to Home" />
          </div>
          <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage your ticket bookings
          </p>
        </div>

        {bookings.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">🎫</div>
            <h2 className="text-2xl font-bold mb-2">No Bookings Yet</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Start by booking tickets to your favorite events!
            </p>
            <button onClick={() => navigate('/events')} className="btn-primary">
              Browse Events
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(booking => (
              <div key={booking.id} className="card hover:shadow-xl transition-all duration-300">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Event Image */}
                  {booking.event?.event_image && (
                    <div className="lg:w-48 h-48 lg:h-auto">
                      <img 
                        src={booking.event.event_image} 
                        alt={booking.event?.event_name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                  )}
                  
                  {/* Booking Details */}
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-xl mb-1">{booking.event?.event_name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <FiMapPin size={16} />
                            {booking.event?.stadium?.stadium_name}
                          </span>
                          <span className="flex items-center gap-1">
                            <FiCalendar size={16} />
                            {new Date(booking.event?.event_date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <FiUsers size={16} />
                            {booking.booking_details?.length || 0} seat(s)
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={booking.booking_status} />
                    </div>

                    {/* Booking Info */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Booking Number</span>
                          <p className="font-semibold">{booking.booking_number}</p>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Booking Date</span>
                          <p className="font-semibold">
                            {new Date(booking.booking_date || booking.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        {booking.ticket && (
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Ticket Code</span>
                            <p className="font-semibold">{booking.ticket.ticket_code}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Total Amount</span>
                          <p className="font-bold text-lg">${parseFloat(booking.total_amount || 0).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3">
                      <button 
                        onClick={() => navigate(`/my-bookings/${booking.id}`)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <FiEye /> View Details
                      </button>
                      
                      {booking.booking_status === 'confirmed' && booking.ticket && (
                        <button 
                          onClick={async () => {
                            try {
                              // IMPORTANT: Token is stored as 'auth_token' not 'token'
                              const token = localStorage.getItem('auth_token');
                              
                              // Debug: Check if token exists
                              if (!token) {
                                toast.error('Please login again. Your session may have expired.');
                                console.error('No token found in localStorage');
                                return;
                              }
                              
                              console.log('Token found, length:', token.length);
                              
                              const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
                              
                              // Open in new tab with token in URL
                              const downloadUrl = `${apiUrl}/api/tickets/${booking.id}/download-pdf?token=${token}`;
                              
                              window.open(downloadUrl, '_blank');
                              
                              toast.success('Opening ticket in new tab. Use Print to save as PDF.');
                            } catch (error) {
                              console.error('PDF view error:', error);
                              toast.error('Failed to open ticket view.');
                            }
                          }}
                          className="btn-secondary"
                        >
                          📥 View & Print Ticket
                        </button>
                      )}
                      
                      {booking.booking_status === 'pending' && (
                        <button 
                          onClick={async () => {
                            if (window.confirm('Are you sure you want to cancel this booking?')) {
                              try {
                                await api.put(`/bookings/${booking.id}/cancel`);
                                toast.success('Booking cancelled');
                                fetchBookings();
                              } catch (error) {
                                toast.error('Failed to cancel booking');
                              }
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:underline"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export default MyBookings;
