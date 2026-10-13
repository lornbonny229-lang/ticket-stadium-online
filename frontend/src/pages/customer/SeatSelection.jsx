import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import StadiumSeatMap from '../../components/StadiumSeatMap';
import toast from 'react-hot-toast';
import { getEventById } from '../../services/eventService';
import api from '../../api/axios';

const SeatSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('stadium'); // 'stadium' or 'list'

  useEffect(() => {
    fetchEventAndSeats();
  }, [id]);

  const fetchEventAndSeats = async () => {
    try {
      const { data: eventData } = await getEventById(id);
      setEvent(eventData.data);
      
      const response = await api.get(`/events/${id}/available-seats`);
      const seatsData = response.data.data?.seats || response.data.data || [];
      setSeats(Array.isArray(seatsData) ? seatsData : []);
    } catch (error) {
      console.error('Error loading seats:', error);
      toast.error('Failed to load seats');
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seat) => {
    if (!seat.is_available) return;
    
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 10) {
        toast.error('Maximum 10 seats per booking');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const calculateTotal = () => {
    if (!event) return 0;
    return selectedSeats.reduce((total, seat) => {
      const price = seat.seat_type === 'VIP' 
        ? event.ticket_price * 2 
        : event.ticket_price;
      return total + parseFloat(price);
    }, 0);
  };

  const proceedToCheckout = () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }
    
    navigate('/checkout', {
      state: {
        event,
        selectedSeats,
        totalAmount: calculateTotal()
      }
    });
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

  if (!event) {
    return (
      <CustomerLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Event not found</p>
          <button onClick={() => navigate('/events')} className="btn-primary">
            Back to Events
          </button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Event Info */}
        <div className="card">
          <h1 className="text-2xl font-bold mb-2">{event.event_name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{event.stadium?.stadium_name}</p>
          <p className="text-sm text-gray-500">
            {new Date(event.event_date).toLocaleDateString()} at {event.start_time}
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="card">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Select Your Seats</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('stadium')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  viewMode === 'stadium'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                🏟️ Stadium View
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                📋 List View
              </button>
            </div>
          </div>
        </div>

        {/* Seat Map */}
        <div className="card">
          {seats.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No seats available</p>
          ) : viewMode === 'stadium' ? (
            <StadiumSeatMap
              seats={seats}
              event={event}
              selectedSeats={selectedSeats}
              onSeatToggle={toggleSeat}
            />
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold mb-3">Seat Legend</h3>
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-500 rounded"></div>
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-500 rounded"></div>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-400 rounded"></div>
                  <span>Booked</span>
                </div>
              </div>
              
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {seats.map(seat => {
                  const isSelected = selectedSeats.find(s => s.id === seat.id);
                  const bgColor = !seat.is_available 
                    ? 'bg-gray-400 cursor-not-allowed'
                    : isSelected 
                      ? 'bg-blue-500 hover:bg-blue-600' 
                      : 'bg-green-500 hover:bg-green-600';
                  
                  return (
                    <button
                      key={seat.id}
                      onClick={() => toggleSeat(seat)}
                      disabled={!seat.is_available}
                      className={`${bgColor} text-white p-3 rounded text-xs font-semibold transition-colors`}
                      title={`${seat.section}-${seat.seat_number} (${seat.seat_type})`}
                    >
                      {seat.seat_number}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Selected Seats Summary */}
        {selectedSeats.length > 0 && (
          <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-2 border-blue-500">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-xl mb-1">Selected Seats</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'} selected (max 10)
                </p>
              </div>
              <button
                onClick={() => setSelectedSeats([])}
                className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2 mb-4">
              {selectedSeats.map(seat => {
                const price = seat.seat_type === 'VIP' 
                  ? parseFloat(event.ticket_price) * 2 
                  : parseFloat(event.ticket_price);
                
                return (
                  <div
                    key={seat.id}
                    className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                        seat.seat_type === 'VIP' 
                          ? 'bg-gradient-to-br from-yellow-500 to-orange-500' 
                          : 'bg-green-500'
                      }`}>
                        {seat.seat_number}
                      </div>
                      <div>
                        <p className="font-semibold">{seat.section}-{seat.seat_number}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{seat.seat_type} Seat</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600 dark:text-green-400">${price.toFixed(2)}</p>
                      <button
                        onClick={() => toggleSeat(seat)}
                        className="text-xs text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t-2 border-blue-200 dark:border-blue-700 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Subtotal ({selectedSeats.length} seats)</span>
                <span className="font-semibold">${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Service Fee (5%)</span>
                <span className="font-semibold">${(calculateTotal() * 0.05).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Tax (3%)</span>
                <span className="font-semibold">${(calculateTotal() * 0.03).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-blue-200 dark:border-blue-700">
                <span className="text-lg font-bold">Total Amount</span>
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  ${(calculateTotal() * 1.08).toFixed(2)}
                </span>
              </div>
              <button
                onClick={proceedToCheckout}
                className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-lg shadow-lg transform transition hover:scale-105"
              >
                Proceed to Checkout →
              </button>
            </div>
          </div>
        )}

        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="btn-secondary">
          ← Back to Event
        </button>
      </div>
    </CustomerLayout>
  );
};

export default SeatSelection;
