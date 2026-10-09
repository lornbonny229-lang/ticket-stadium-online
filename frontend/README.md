# Stadium Ticket Booking - Frontend

React + Vite frontend for the Stadium Ticket Online Booking System.

## Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at: http://localhost:5173

## Project Structure

```
src/
├── api/
│   ├── axios.js           # Axios instance with interceptors (✅ Created)
│   └── services.js        # API service functions (To be created)
├── components/
│   ├── common/            # Reusable components
│   │   ├── LoadingSpinner.jsx
│   │   ├── Modal.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── SearchBar.jsx
│   │   ├── Pagination.jsx
│   │   ├── Toast.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── EmptyState.jsx
│   │   └── EventCard.jsx
│   ├── layout/            # Layout components
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── CustomerLayout.jsx
│   │   ├── AdminLayout.jsx
│   │   └── ProtectedRoute.jsx
│   ├── seat/              # Seat-related components
│   │   └── SeatMap.jsx
│   ├── payment/           # Payment components
│   │   ├── KHQRPayment.jsx
│   │   ├── ABAPayment.jsx
│   │   ├── WingPayment.jsx
│   │   └── CreditCardPayment.jsx
│   └── ticket/            # Ticket components
│       ├── QRCodeDisplay.jsx
│       └── TicketCard.jsx
├── contexts/              # React Context providers
│   ├── AuthContext.jsx    # Authentication state
│   ├── ThemeContext.jsx   # Dark/Light theme
│   └── BookingContext.jsx # Booking cart state
├── pages/
│   ├── auth/              # Authentication pages
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ForgotPasswordPage.jsx
│   ├── customer/          # Customer pages
│   │   ├── HomePage.jsx
│   │   ├── EventListPage.jsx
│   │   ├── EventDetailPage.jsx
│   │   ├── SeatSelectionPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── PaymentPage.jsx
│   │   ├── TicketsPage.jsx
│   │   ├── TicketDetailPage.jsx
│   │   ├── BookingHistoryPage.jsx
│   │   └── ProfilePage.jsx
│   └── admin/             # Admin pages
│       ├── DashboardPage.jsx
│       ├── StadiumManagement.jsx
│       ├── EventManagement.jsx
│       ├── SeatManagement.jsx
│       ├── BookingManagement.jsx
│       ├── UserManagement.jsx
│       └── ReportsPage.jsx
├── App.jsx                # Main app component (✅ Created)
├── main.jsx               # Entry point (✅ Created)
└── index.css              # Global styles (✅ Created)
```

## Components to Implement

### 1. Context Providers

**AuthContext.jsx**
```javascript
- State: user, token, loading, isAuthenticated, isAdmin
- Methods: login(email, password), logout(), register(userData), updateProfile(data)
- Store token in localStorage
- Auto-fetch user on mount if token exists
```

**ThemeContext.jsx**
```javascript
- State: theme ('light' | 'dark')
- Methods: toggleTheme(), setTheme(theme)
- Persist to localStorage
- Apply 'dark' class to document.documentElement
```

**BookingContext.jsx**
```javascript
- State: selectedSeats[], selectedEvent, bookingData, totalPrice
- Methods: addSeat(seat), removeSeat(seatId), clearSeats(), setSelectedEvent(event)
- Calculate total price based on seat types (VIP = 2x ticket_price, Regular = ticket_price)
```

### 2. Layout Components

**Header.jsx**
- Logo and site title
- Navigation links (Home, Events)
- Auth status: Login/Register OR User dropdown with (My Tickets, Bookings, Profile, Logout)
- Admin badge with link to admin dashboard if user is admin
- Theme toggle button
- Mobile hamburger menu

**Footer.jsx**
- Logo and tagline
- Quick links (About, Events, Contact)
- Social media icons
- Copyright notice

**CustomerLayout.jsx**
- Wraps: Header + children + Footer
- Consistent padding and layout

**AdminLayout.jsx**
- Sidebar navigation (Dashboard, Stadiums, Events, Seats, Bookings, Users, Reports)
- Top bar with user info
- Main content area with Outlet for nested routes
- Collapsible sidebar on mobile

**ProtectedRoute.jsx**
- Check isAuthenticated from AuthContext
- If not authenticated, redirect to /login
- If requireAdmin prop and !isAdmin, redirect to /
- Otherwise render children

### 3. Customer Pages

**HomePage.jsx**
- Hero section with banner
- Search bar for events
- Featured events grid (3-6 cards)
- Category filter buttons
- Stats section (total events, stadiums, happy customers)
- Call to action

**EventListPage.jsx**
- Page header
- Search and filter sidebar (status, date range, price)
- Events grid with pagination
- Loading state
- Empty state

**EventDetailPage.jsx**
- Event hero image
- Event information card
- Ticket prices
- Seat availability summary
- Stadium details
- "Select Seats" button → navigate to SeatSelectionPage

**SeatSelectionPage.jsx**
- Stadium stage/field visualization
- Interactive seat map (use SeatMap component)
- Legend (Available, Reserved, Selected, VIP)
- Selected seats sidebar with list and total
- Max 10 seats validation
- "Proceed to Checkout" button

**CheckoutPage.jsx**
- Booking summary
- Selected seats list with prices
- Customer info from auth
- Terms checkbox
- "Proceed to Payment" button

**PaymentPage.jsx**
- Payment method tabs (KHQR, ABA Pay, Wing, Credit Card)
- Each tab shows relevant payment UI
- Simulate 2-second processing
- Show success animation
- Redirect to TicketDetailPage on success

**TicketsPage.jsx**
- Grid of ticket cards
- Each card shows event, date, seats, status
- Click to view TicketDetailPage

**TicketDetailPage.jsx**
- Large QR code display (use qrcode.react)
- Ticket information
- Download as PDF button (use html2canvas + jspdf)
- Print button
- Share button

**BookingHistoryPage.jsx**
- Status filter tabs
- Table/list of bookings
- Actions: View Ticket, Cancel (if pending)

**ProfilePage.jsx**
- Profile form (name, email, phone)
- Password change section
- User statistics

### 4. Admin Pages

**DashboardPage.jsx**
- Stat cards (Users, Events, Bookings, Revenue)
- Line chart for monthly revenue (use recharts)
- Bar chart for bookings (use recharts)
- Recent bookings table
- Upcoming events list

**StadiumManagement.jsx**
- Table of stadiums
- Create/Edit/Delete actions
- Modal for form
- Capacity and event count display

**EventManagement.jsx**
- Table of events
- Create/Edit/Delete/Status change
- Image upload placeholder
- Filter by stadium and status

**SeatManagement.jsx**
- Stadium selector
- Seat map visualization
- Generate seats form (section, type, rows, seats per row)
- Bulk status update

**BookingManagement.jsx**
- Filterable bookings table
- Status and event filters
- Approve, Cancel, Refund actions
- Booking detail modal

**UserManagement.jsx**
- Users table
- Edit user modal
- Block/Unblock toggle
- Search by name/email

**ReportsPage.jsx**
- Date range selector
- Revenue summary cards
- Monthly revenue chart
- Event performance table
- Export button

### 5. Common Components

**SeatMap.jsx**
```javascript
Props: seats[], selectedSeats[], onSeatClick(seat), eventId
- Group seats by section
- Render seat grid
- Apply seat status colors:
  * Available (not in selectedSeats): green (Regular) or purple (VIP)
  * Reserved/Booked: red, disabled
  * Selected (in selectedSeats): yellow
- Smooth hover and click animations
```

**EventCard.jsx**
```javascript
Props: event
- Event image or gradient placeholder
- Event name, date, stadium
- Ticket price
- Status badge
- "Book Now" button
```

**LoadingSpinner.jsx**
```javascript
Props: message (optional)
- Centered spinner with optional loading message
```

**Modal.jsx**
```javascript
Props: isOpen, onClose, title, children
- Backdrop with click-outside to close
- Escape key to close
- Title and close button
- Children content
```

**StatusBadge.jsx**
```javascript
Props: status
- Color-coded badges:
  * upcoming: blue
  * ongoing: green
  * completed: gray
  * cancelled: red
  * pending: yellow
  * confirmed: green
```

## API Integration

Use the axios instance from `api/axios.js` which includes:
- Base URL: `/api`
- Token attachment in request interceptor
- 401 handling in response interceptor

Example usage:
```javascript
import api from '../api/axios';

// Login
const response = await api.post('/auth/login', { email, password });
localStorage.setItem('auth_token', response.data.data.token);

// Get events
const response = await api.get('/events?status=upcoming');
const events = response.data.data;

// Create booking
const response = await api.post('/bookings', {
  event_id: eventId,
  seat_ids: selectedSeatIds
});
```

## Styling Guidelines

- Use Tailwind utility classes
- Support dark mode with `dark:` variants
- Use predefined component classes from index.css:
  * `.btn-primary`, `.btn-secondary`, `.btn-danger`
  * `.card`, `.card-hover`
  * `.input-field`
  * `.seat-available`, `.seat-reserved`, `.seat-selected`, `.seat-vip-available`
  * `.badge`, `.badge-success`, `.badge-warning`, `.badge-danger`, `.badge-info`

## State Management

- **Global state**: Use React Context (Auth, Theme, Booking)
- **Component state**: Use useState for local UI state
- **Side effects**: Use useEffect for API calls and subscriptions
- **Form handling**: Controlled components with useState

## Error Handling

- Wrap all API calls in try/catch
- Display toast notifications using react-hot-toast
- Show user-friendly error messages
- Log errors to console in development

## Best Practices

1. Keep components small and focused
2. Extract reusable logic to custom hooks
3. Use PropTypes or TypeScript for type checking
4. Implement loading states for all async operations
5. Add empty states for lists
6. Validate forms before submission
7. Debounce search inputs
8. Lazy load images
9. Implement pagination for large lists
10. Test responsiveness on mobile devices

## Testing the Frontend

1. Start backend: `cd backend && php artisan serve`
2. Start frontend: `cd frontend && npm run dev`
3. Open http://localhost:5173
4. Register or login with demo credentials
5. Test the complete booking flow

## Building for Production

```bash
npm run build
```

Build output will be in `dist/` directory.

## Notes

- The backend API is fully functional and documented
- All API endpoints are ready to use
- Follow the component structure above
- Refer to main README.md for complete system documentation
- Check backend/README.md for API endpoint details

## Quick Reference

**Demo Credentials:**
- Admin: admin@stadium.com / password
- Customer: customer@stadium.com / password

**Important URLs:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api
- API Test: http://localhost:8000

Happy coding! 🚀
