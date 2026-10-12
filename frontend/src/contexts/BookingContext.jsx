import React, { createContext, useContext, useState } from 'react';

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

  const addSeat = (seat) => {
    setSelectedSeats(prev => {
      // Check if seat is already selected
      if (prev.some(s => s.id === seat.id)) {
        return prev;
      }
      const newSeats = [...prev, seat];
      calculateTotal(newSeats);
      return newSeats;
    });
  };

  const removeSeat = (seatId) => {
    setSelectedSeats(prev => {
      const newSeats = prev.filter(s => s.id !== seatId);
      calculateTotal(newSeats);
      return newSeats;
    });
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
    setTotalAmount(0);
  };

  const calculateTotal = (seats) => {
    const total = seats.reduce((sum, seat) => {
      return sum + (parseFloat(seat.price || seat.ticket_price || 0));
    }, 0);
    setTotalAmount(total);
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
