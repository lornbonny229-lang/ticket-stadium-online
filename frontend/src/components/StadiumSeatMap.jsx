import React, { useState } from 'react';
import { MapPin, ZoomIn, ZoomOut } from 'lucide-react';

const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [zoom, setZoom] = useState(1);
  const [hoveredSeat, setHoveredSeat] = useState(null);

  // Group seats by section
  const groupedSeats = seats.reduce((acc, seat) => {
    if (!acc[seat.section]) {
      acc[seat.section] = [];
    }
    acc[seat.section].push(seat);
    return acc;
  }, {});

  const sections = Object.keys(groupedSeats).sort();

  // Calculate seat price
  const getSeatPrice = (seat) => {
    if (!event) return 0;
    return seat.seat_type === 'VIP' 
      ? parseFloat(event.ticket_price) * 2 
      : parseFloat(event.ticket_price);
  };

  // Check if seat is selected
  const isSeatSelected = (seat) => {
    return selectedSeats.some(s => s.id === seat.id);
  };

  // Get seat status color
  const getSeatColor = (seat) => {
    if (!seat.is_available) {
      return 'bg-gray-400 cursor-not-allowed opacity-50';
    }
    if (isSeatSelected(seat)) {
      return 'bg-blue-600 hover:bg-blue-700 border-2 border-blue-300 shadow-lg scale-110';
    }
    if (seat.seat_type === 'VIP') {
      return 'bg-gradient-to-br from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 border border-yellow-300';
    }
    return 'bg-green-500 hover:bg-green-600 border border-green-300';
  };

  // Stadium layout: positions sections in a circular/oval stadium shape
  const getSectionPosition = (section, index, total) => {
    const angle = (360 / total) * index;
    const radius = 45; // percentage
    const x = 50 + radius * Math.cos((angle - 90) * Math.PI / 180);
    const y = 50 + (radius * 0.7) * Math.sin((angle - 90) * Math.PI / 180); // 0.7 for oval shape
    
    return {
      left: `${x}%`,
      top: `${y}%`,
      transform: 'translate(-50%, -50%)'
    };
  };

  const handleZoomIn = () => setZoom(Math.min(zoom + 0.2, 2));
  const handleZoomOut = () => setZoom(Math.max(zoom - 0.2, 0.6));

  return (
    <div className="relative">
      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          title="Zoom In"
        >
          <ZoomIn size={20} />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          title="Zoom Out"
        >
          <ZoomOut size={20} />
        </button>
      </div>

      {/* Stadium Container */}
      <div className="relative overflow-auto bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl p-8" style={{ minHeight: '600px' }}>
        <div 
          className="relative mx-auto transition-transform duration-300"
          style={{ 
            width: '100%',
            maxWidth: '900px',
            height: '600px',
            transform: `scale(${zoom})`
          }}
        >
          {/* Stadium Field/Stage */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              {/* Field */}
              <div className="w-48 h-32 bg-gradient-to-br from-green-600 to-green-700 rounded-lg shadow-2xl border-4 border-white flex items-center justify-center">
                <div className="text-center text-white">
                  <MapPin size={32} className="mx-auto mb-2" />
                  <p className="font-bold text-sm">STAGE</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sections arranged in stadium layout */}
          {sections.map((section, index) => {
            const sectionSeats = groupedSeats[section];
            const position = getSectionPosition(section, index, sections.length);
            
            return (
              <div
                key={section}
                className="absolute"
                style={position}
              >
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-3 min-w-[180px]">
                  {/* Section Header */}
                  <div className="text-center mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="font-bold text-sm text-gray-800 dark:text-white">
                      Section {section}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {sectionSeats.filter(s => s.is_available).length} available
                    </p>
                  </div>

                  {/* Seats Grid */}
                  <div className="grid grid-cols-5 gap-1">
                    {sectionSeats.slice(0, 20).map(seat => {
                      const isSelected = isSeatSelected(seat);
                      const price = getSeatPrice(seat);
                      
                      return (
                        <button
                          key={seat.id}
                          onClick={() => onSeatToggle(seat)}
                          onMouseEnter={() => setHoveredSeat(seat)}
                          onMouseLeave={() => setHoveredSeat(null)}
                          disabled={!seat.is_available}
                          className={`
                            relative w-7 h-7 rounded-t-lg text-white text-xs font-bold
                            transition-all duration-200 transform
                            ${getSeatColor(seat)}
                            ${!seat.is_available ? '' : 'hover:scale-110'}
                          `}
                          title={`${seat.section}-${seat.seat_number} • ${seat.seat_type} • $${price.toFixed(2)}`}
                        >
                          {seat.seat_number.toString().slice(-2)}
                          
                          {/* Seat base */}
                          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-4 h-1 bg-current opacity-50 rounded"></div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Show more indicator if section has more seats */}
                  {sectionSeats.length > 20 && (
                    <p className="text-xs text-center text-gray-500 mt-2">
                      +{sectionSeats.length - 20} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hovered Seat Info */}
      {hoveredSeat && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-30 bg-white dark:bg-gray-800 px-6 py-3 rounded-full shadow-2xl border-2 border-blue-500 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">Seat</p>
              <p className="font-bold text-lg">{hoveredSeat.section}-{hoveredSeat.seat_number}</p>
            </div>
            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">Type</p>
              <p className="font-bold text-sm">{hoveredSeat.seat_type}</p>
            </div>
            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">Price</p>
              <p className="font-bold text-lg text-green-600">${getSeatPrice(hoveredSeat).toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-green-500 border border-green-300"></div>
          <span className="text-sm">Regular Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-gradient-to-br from-yellow-500 to-orange-500 border border-yellow-300"></div>
          <span className="text-sm">VIP Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-blue-600 border-2 border-blue-300"></div>
          <span className="text-sm">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-gray-400 opacity-50"></div>
          <span className="text-sm">Booked</span>
        </div>
      </div>
    </div>
  );
};

export default StadiumSeatMap;
