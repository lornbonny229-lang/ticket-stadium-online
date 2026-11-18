import React, { createContext, useContext, useState, useEffect } from 'react';

const BookingContext = createContext(null);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);

  // Recalculate total whenever selectedSeats changes
  useEffect(() => {
    const total = selectedSeats.reduce((sum, seat) => {
      return sum + (parseFloat(seat.price || seat.ticket_price || 0));
    }, 0);
    setTotalAmount(total);
  }, [selectedSeats]);

  const addSeat = (seat) => {
    setSelectedSeats(prev => {
      if (prev.some(s => s.id === seat.id)) {
        return prev;
      }
      return [...prev, seat];
    });
  };

  const removeSeat = (seatId) => {
    setSelectedSeats(prev => prev.filter(s => s.id !== seatId));
  };

  const clearBooking = () => {
    setSelectedSeats([]);
    setCurrentEvent(null);
    setTotalAmount(0);
  };

  const setEvent = (event) => {
    setCurrentEvent(event);
    // Clear previous seat selections when changing event
    setSelectedSeats([]);
  };

  const isSeatSelected = (seatId) => {
    return selectedSeats.some(s => s.id === seatId);
  };

  const getSelectedSeatCount = () => {
    return selectedSeats.length;
  };

  const value = {
    selectedSeats,
    currentEvent,
    totalAmount,
    addSeat,
    removeSeat,
    clearBooking,
    setEvent,
    isSeatSelected,
    getSelectedSeatCount
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};

export default BookingContext;
