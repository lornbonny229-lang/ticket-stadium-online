import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { useBooking } from '../../contexts/BookingContext';
import { getEventById } from '../../services/eventService';
import { getSeats } from '../../services/seatService';
import { formatCurrency } from '../../utils/formatCurrency';
import { IoCheckmarkCircle, IoCloseCircle } from 'react-icons/io5';

/**
 * SeatSelection page - Interactive seat map
 */
const SeatSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedSeats, currentEvent, setEvent, addSeat, removeSeat, isSeatSelected, getSelectedSeatCount, totalAmount } = useBooking();
  
  const [event, setEventData] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);

  const MAX_SEATS = 10;

  useEffect(() => {
    fetchEventAndSeats();
  }, [id]);

  const fetchEventAndSeats = async () => {
    setLoading(true);
    setError(null);
    
    // Fetch event details
    const { data: eventData, error: eventError } = await getEventById(id);
    
    if (eventError) {
      setError(eventError);
      setLoading(false);
      return;
    }
    
    const eventObj = eventData?.data || eventData;
    setEventData(eventObj);
    setEvent(eventObj);
    
    // Fetch seats
    const stadiumId = eventObj?.stadium_id;
    if (stadiumId) {
      const { data: seatsData, error: seatsError } = await getSeats(stadiumId, id);
      
      if (seatsError) {
        setError(seatsError);
      } else {
        setSeats(seatsData?.data || seatsData || []);
      }
    }
    
    setLoading(false);
  };

  const handleSeatClick = (seat) => {
    // Check if seat is available
    if (seat.status !== 'available') {
      return;
    }

    // Check if seat is already selected
    if (isSeatSelected(seat.id)) {
      removeSeat(seat.id);
      return;
    }

    // Check max seats limit
    if (getSelectedSeatCount() >= MAX_SEATS) {
      setAlert({ 
        type: 'warning', 
        message: `You can select a maximum of ${MAX_SEATS} seats` 
      });
      return;
    }

    // Add seat with price
    const seatWithPrice = {
      ...seat,
      price: seat.seat_type === 'VIP' 
        ? parseFloat(event?.ticket_price || 0) * 1.5 
        : parseFloat(event?.ticket_price || 0)
    };
    
    addSeat(seatWithPrice);
  };

  const getSeatClass = (seat) => {
    if (isSeatSelected(seat.id)) {
      return 'seat-selected';
    }
    
    switch (seat.status) {
      case 'available':
        return seat.seat_type === 'VIP' ? 'seat-vip-available' : 'seat-available';
      case 'reserved':
      case 'booked':
        return 'seat-reserved';
      default:
        return 'seat-reserved';
    }
  };

  const handleProceedToCheckout = () => {
    if (getSelectedSeatCount() === 0) {
      setAlert({ 
        type: 'warning', 
        message: 'Please select at least one seat' 
      });
      return;
    }
    
    navigate('/checkout');
  };

  // Group seats by section
  const groupedSeats = seats.reduce((acc, seat) => {
    const section = seat.section || 'General';
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(seat);
    return acc;
  }, {});

  // Sort seats within each section
  Object.keys(groupedSeats).forEach(section => {
    groupedSeats[section].sort((a, b) => {
      const aMatch = a.seat_number.match(/(\d+)/);
      const bMatch = b.seat_number.match(/(\d+)/);
      const aNum = aMatch ? parseInt(aMatch[0]) : 0;
      const bNum = bMatch ? parseInt(bMatch[0]) : 0;
      return aNum - bNum;
    });
  });

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </CustomerLayout>
    );
  }

  if (error || !event) {
    return (
      <CustomerLayout>
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg mb-4">
            {error || 'Event not found'}
          </p>
          <button 
            onClick={() => navigate('/events')}
            className="btn-primary"
          >
            Back to Events
          </button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-6">
        <button 
          onClick={() => navigate(`/events/${id}`)}
          className="text-blue-600 hover:text-blue-700 mb-4"
        >
          ← Back to Event Details
        </button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Select Your Seats
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {event.event_name}
        </p>
      </div>

      {/* Alert */}
      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Seat Map */}
        <div className="lg:col-span-2">
          <div className="card">
            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 seat-available"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 seat-vip-available"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">VIP Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 seat-selected"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 seat-reserved"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Reserved</span>
              </div>
            </div>

            {/* Stage/Screen */}
            <div className="bg-gray-300 dark:bg-gray-600 text-center py-3 rounded-lg mb-8">
              <span className="text-gray-700 dark:text-gray-200 font-semibold">STAGE / SCREEN</span>
            </div>

            {/* Seat Grid by Section */}
            {Object.keys(groupedSeats).length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-600 dark:text-gray-400">No seats available</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedSeats).map(([section, sectionSeats]) => (
                  <div key={section}>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      {section} Section
                    </h3>
                    <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-15 gap-2">
                      {sectionSeats.map(seat => (
                        <button
                          key={seat.id}
                          onClick={() => handleSeatClick(seat)}
                          className={`${getSeatClass(seat)} p-2 aspect-square flex items-center justify-center text-xs`}
                          disabled={seat.status !== 'available' && !isSeatSelected(seat.id)}
                          title={`Seat ${seat.seat_number} - ${seat.status}`}
                        >
                          {seat.seat_number}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selected Seats Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Selected Seats
            </h2>

            {/* Seat Count */}
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {getSelectedSeatCount()} of {MAX_SEATS} seats selected
              </p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${(getSelectedSeatCount() / MAX_SEATS) * 100}%` }}
                />
              </div>
            </div>

            {/* Seat List */}
            {getSelectedSeatCount() === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>No seats selected</p>
                <p className="text-sm mt-2">Click on available seats to select</p>
              </div>
            ) : (
              <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                {selectedSeats.map(seat => (
                  <div 
                    key={seat.id}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded"
                  >
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {seat.seat_number}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {seat.section} - {seat.seat_type}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(seat.price)}
                      </span>
                      <button
                        onClick={() => removeSeat(seat.id)}
                        className="text-red-600 hover:text-red-700"
                        aria-label="Remove seat"
                      >
                        <IoCloseCircle size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Total Amount */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-lg">
                <span className="font-bold text-gray-900 dark:text-white">Total:</span>
                <span className="font-bold text-blue-600 text-xl">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>

            {/* Proceed Button */}
            <button
              onClick={handleProceedToCheckout}
              disabled={getSelectedSeatCount() === 0}
              className="btn-primary w-full text-lg py-3"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default SeatSelection;
