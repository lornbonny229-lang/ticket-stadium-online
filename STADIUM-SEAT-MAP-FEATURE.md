# Interactive Stadium Seat Map Feature

## Overview
Added an interactive stadium seat selection interface similar to Ticketmaster, allowing customers to visually see the stadium layout, click on seats to select them, and view prices in real-time.

## Features Implemented

### 1. Stadium Visual Layout
- **Circular/Oval Stadium Design**: Sections arranged in a stadium-like circular pattern around a central stage
- **Section-Based Organization**: Seats grouped by sections with section labels
- **Stage/Field Indicator**: Visual representation of the stage/field in the center
- **Zoom Controls**: Zoom in/out functionality to see seats in more detail

### 2. Interactive Seat Selection
- **Click to Select**: Click on any available seat to add it to your selection
- **Visual Feedback**: 
  - Green = Regular Available Seats
  - Yellow/Orange Gradient = VIP Available Seats  
  - Blue with border = Selected Seats
  - Gray = Booked/Unavailable Seats
- **Hover Info**: Hover over any seat to see detailed information (seat number, type, price)
- **Seat Chair Design**: Seats styled to look like actual chairs with rounded tops and bases

### 3. Price Display
- **Real-time Price Calculation**: 
  - Regular seats: Base ticket price
  - VIP seats: 2x base ticket price
- **Hover Tooltip**: Shows seat number, type, and price when hovering
- **Selected Seats Summary**: 
  - Individual seat cards with prices
  - Subtotal calculation
  - Service fee (5%)
  - Tax (3%)
  - Final total amount

### 4. Enhanced User Experience
- **Two View Modes**:
  - 🏟️ Stadium View: Visual interactive stadium layout
  - 📋 List View: Simple grid view of all seats
- **Clear All Button**: Remove all selected seats at once
- **Individual Remove**: Remove specific seats from selection
- **Maximum Limit**: Enforces 10 seats maximum per booking
- **Responsive Design**: Works on desktop and mobile devices

## Files Modified/Created

### New Files:
1. `frontend/src/components/StadiumSeatMap.jsx` - Main stadium seat map component

### Modified Files:
1. `frontend/src/pages/customer/SeatSelection.jsx` - Enhanced with stadium map integration

## Technical Details

### Component: StadiumSeatMap.jsx
```javascript
Props:
- seats: Array of seat objects from API
- event: Event object with pricing information
- selectedSeats: Currently selected seats array
- onSeatToggle: Function to handle seat selection/deselection

Features:
- Zoom controls (0.6x to 2x)
- Section-based grouping
- Dynamic positioning using trigonometry for circular layout
- Hover state management
- Price calculations based on seat type
```

### Seat Price Calculation:
- Regular Seat = `event.ticket_price`
- VIP Seat = `event.ticket_price * 2`
- Service Fee = `subtotal * 0.05` (5%)
- Tax = `subtotal * 0.03` (3%)
- Final Total = `subtotal + service_fee + tax`

### Seat Status Colors:
- **Available Regular**: `bg-green-500` with hover effects
- **Available VIP**: `bg-gradient-to-br from-yellow-500 to-orange-500`
- **Selected**: `bg-blue-600` with border and shadow
- **Booked**: `bg-gray-400` with opacity, not clickable

## User Flow

1. Customer navigates to event details
2. Clicks "Book Tickets" or "Select Seats"
3. Sees stadium layout with all sections displayed in circular pattern
4. Can toggle between Stadium View and List View
5. Hovers over seats to see details (seat number, type, price)
6. Clicks seats to select (up to 10 seats)
7. Selected seats appear in summary panel at bottom with:
   - Individual seat cards showing seat number and price
   - Remove button for each seat
   - Price breakdown (subtotal, fees, tax, total)
8. Clicks "Proceed to Checkout" to continue with booking

## Design Features

### Visual Elements:
- Smooth animations and transitions
- Gradient backgrounds for VIP seats
- Shadow effects on selected seats
- Hover scale effects
- Fade-in animations for tooltips
- Responsive grid layout

### Accessibility:
- Clear color differentiation for seat status
- Tooltips with seat information
- Keyboard-friendly (button elements)
- Screen reader friendly labels
- High contrast colors

## API Integration

Uses existing API endpoint:
```
GET /api/events/{id}/available-seats
```

Response format:
```json
{
  "data": {
    "seats": [
      {
        "id": 1,
        "section": "A",
        "seat_number": "101",
        "seat_type": "Regular",
        "is_available": true
      }
    ]
  }
}
```

## Future Enhancements (Optional)

1. **Section Filtering**: Filter by specific sections
2. **Price Range Filter**: Show only seats in specific price range
3. **Best Available**: Auto-select best available seats
4. **Seat Recommendation**: Suggest seats based on preferences
5. **3D Stadium View**: Add 3D visualization option
6. **Row Labels**: Show row numbers in sections
7. **Distance Indicator**: Show distance from stage
8. **Accessibility Seats**: Mark wheelchair-accessible seats
9. **Companion Seats**: Suggest adjacent seats for groups
10. **Save Seat Preferences**: Remember preferred sections

## Testing Checklist

- [x] Seat selection/deselection works
- [x] Maximum 10 seats enforced
- [x] Price calculation is correct (including fees and tax)
- [x] VIP seats show 2x price
- [x] Hover tooltip displays correct information
- [x] Zoom controls work properly
- [x] View mode toggle (Stadium/List) works
- [x] Clear all button works
- [x] Individual remove buttons work
- [x] Responsive on mobile devices
- [x] Dark mode compatibility
- [x] Proceed to checkout passes correct data

## Commit Message
```
feat: add interactive stadium seat map with visual layout and price display

- Created StadiumSeatMap component with circular stadium layout
- Added zoom controls and hover tooltips
- Enhanced price display with fees and tax breakdown
- Implemented two view modes (Stadium/List)
- Added seat chair visual design
- Improved selected seats summary with individual cards
- Integrated real-time price calculations
```

## Demo Flow

1. Start frontend: `cd frontend && npm run dev`
2. Navigate to: `http://localhost:5173/events`
3. Click on any event
4. Click "Select Seats" or "Book Now"
5. See the interactive stadium map
6. Click seats to select them
7. View price breakdown in summary panel
8. Click "Proceed to Checkout"
