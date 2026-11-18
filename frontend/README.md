# Stadium Ticket Online Booking System — Frontend

## Overview

Modern React 18 + Vite + Tailwind CSS frontend for the Stadium Ticket Online Booking System. This application provides a responsive, user-friendly interface for customers to browse events, book tickets, and manage their bookings, while giving administrators complete control over stadium, event, and booking management.

**Backend Connection:** This frontend connects to a Laravel API backend running on `http://localhost:8000/api`.

## ✨ Features

### 🎫 Customer Features
- Browse upcoming events and featured stadiums
- Search and filter events by name, date, or category
- View detailed event information with stadium details
- Interactive seat selection with real-time availability
- Volleyball arena map with four-sided seating and VIP seats nearest the court
- Synchronized interactive seat map and inventory table with search, category/status filters, sorting, and pagination
- Available, selected, sold, and reserved seat states, plus a booking summary and event-specific LocalStorage selection
- Typed seating components and a separate 240-seat demo fixture for UI development
- Secure booking and checkout process
- Multiple payment method simulations (KHQR, ABA Pay, Wing)
- QR code ticket generation and PDF download
- Booking history and ticket management
- User profile management
- Responsive design for mobile and desktop

### 🛠️ Admin Features
- Comprehensive admin dashboard with statistics
- Stadium management (CRUD operations)
- Event management with scheduling
- Seat layout configuration and management
- Booking overview and management
- User management and access control
- Revenue reports and analytics with charts
- Export functionality for reports

## 🚀 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ and **npm** 9+
- **Backend Laravel API** running on `http://localhost:8000`
- **MySQL database** properly configured and seeded (see backend README)

## 📦 Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Verify the backend is running:
   - Backend API should be accessible at `http://localhost:8000/api`
   - Database should be migrated and seeded

To start the backend from a second terminal in the repository root:

```bash
cd fresh-backend
# Configure the database connection in .env first.
php artisan migrate --seed
php artisan serve --port=8000
```

## 🎮 Running the Application

### Development Mode

Start the development server with hot module replacement:

```bash
npm run dev
```

Visit **http://localhost:5173** in your browser.

For volleyball seat selection, sign in and open an event with the volleyball sport type. Map and table selections are synchronized and limited to 10 seats per booking. Demo seats in `src/data/demoSeats.ts` are fixtures only; live checkout always uses seats returned by the API.

### Production Build

Build the application for production:

```bash
npm run build
```

Check the TypeScript seating components:

```bash
npm run typecheck
```

Preview the production build:

```bash
npm run preview
```

## 🔧 Configuration

### Environment

No `.env` file is required. API requests are automatically proxied via `vite.config.js` to `http://localhost:8000`.

If you need to change the API URL, edit `vite.config.js`:

```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:8000'
    }
  }
})
```

### API Base URL

The API base URL is configured in `src/api/axios.js` and defaults to `/api`, which is proxied to the Laravel backend.

## 🗺️ Application Routes

### Public Routes (No Authentication Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Home | Landing page with featured events |
| `/login` | Login | User login page |
| `/register` | Register | New user registration |
| `/forgot-password` | ForgotPassword | Password reset request |
| `/events` | Events | Browse all events |
| `/events/:id` | EventDetail | View event details |

### Protected Customer Routes (Authentication Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/events/:id/seats` | SeatSelection | Interactive seat selection |
| `/checkout` | Checkout | Review and confirm booking |
| `/payment/:bookingId` | Payment | Payment method selection |
| `/tickets` | Tickets | View all purchased tickets |
| `/bookings` | BookingHistory | View booking history |
| `/profile` | Profile | Manage user profile |

### Protected Admin Routes (Admin Role Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/admin` | AdminDashboard | Admin statistics dashboard |
| `/admin/stadiums` | StadiumList | List all stadiums |
| `/admin/stadiums/create` | StadiumForm | Create new stadium |
| `/admin/stadiums/:id/edit` | StadiumForm | Edit existing stadium |
| `/admin/events` | EventList | List all events |
| `/admin/events/create` | EventForm | Create new event |
| `/admin/events/:id/edit` | EventForm | Edit existing event |
| `/admin/seats` | SeatManagement | Manage seat layouts |
| `/admin/bookings` | BookingManagement | Manage all bookings |
| `/admin/users` | UserManagement | Manage system users |
| `/admin/reports` | Reports | View analytics and reports |

## 👥 Default Accounts

### Administrator Account
- **Email:** `admin@stadium.com`
- **Password:** `password`
- **Note:** Created by `AdminUserSeeder` in the backend

### Customer Account
- Register a new account at `/register`
- Or use any seeded customer accounts from the backend

## 🏗️ Project Architecture

### Directory Structure

```
src/
├── api/              # Axios configuration
├── components/
│   ├── admin/        # Admin-specific components
│   ├── customer/     # Customer-specific components
│   └── shared/       # Reusable components (cards, modals, etc.)
├── contexts/         # React Context providers
│   ├── AuthContext.jsx      # Authentication state
│   ├── ThemeContext.jsx     # Theme switching (light/dark)
│   └── BookingContext.jsx   # Booking flow state
├── layouts/          # Layout components
│   ├── CustomerLayout.jsx   # Customer page wrapper
│   ├── AdminLayout.jsx      # Admin page wrapper
│   └── ProtectedRoute.jsx   # Route guards
├── pages/
│   ├── auth/         # Login, Register, ForgotPassword
│   ├── customer/     # Customer-facing pages
│   └── admin/        # Admin panel pages
├── services/         # API service functions
│   ├── authService.js
│   ├── eventService.js
│   ├── bookingService.js
│   ├── stadiumService.js
│   └── ...
├── utils/            # Helper functions
│   ├── formatters.js
│   └── validators.js
├── App.jsx           # Main app with routing
└── main.jsx          # Application entry point
```

### Context Providers

1. **AuthContext** — Manages user authentication state, login, logout, and token storage
2. **ThemeContext** — Handles light/dark theme toggling and persistence
3. **BookingContext** — Manages the multi-step booking flow (event → seats → checkout → payment)

### Key Components

- **CustomerLayout / AdminLayout** — Page wrappers with header, navigation, and footer
- **ProtectedRoute** — Route guard that redirects unauthenticated users and enforces role-based access
- **EventCard** — Reusable event display card with image, date, and CTA
- **LoadingSpinner** — Loading state indicator
- **Modal** — Reusable modal dialog
- **Alert** — Toast notification wrapper
- **StatusBadge** — Booking/payment status indicator
- **Pagination** — Table pagination component
- **SearchBar** — Event search with debouncing

### Services

API service layer abstracts backend communication:

- `authService.js` — login, register, logout, getProfile
- `eventService.js` — getEvents, getEventById, createEvent, updateEvent, deleteEvent
- `stadiumService.js` — getStadiums, getStadiumById, createStadium, updateStadium, deleteStadium
- `seatService.js` — getSeats, generateSeats, updateSeatAvailability
- `bookingService.js` — createBooking, getBookings, getBookingById, cancelBooking
- `paymentService.js` — processPayment, verifyPayment
- `ticketService.js` — getTickets, downloadTicket
- `reportService.js` — getRevenueStats, exportReport

## 🎨 Styling

- **Tailwind CSS** — Utility-first CSS framework
- **Custom Theme** — Configured in `tailwind.config.js`
- **Responsive Design** — Mobile-first approach with breakpoints
- **Dark Mode Support** — Via ThemeContext
- **Icons** — React Icons library (Ionicons 5)

## 🔐 Security

- Laravel Sanctum token-based authentication
- Protected routes with role-based access control
- Token stored in localStorage and included in API requests
- Automatic logout on 401 responses
- Input validation on all forms
- XSS protection via React's built-in escaping

## 🐛 Troubleshooting

### CORS Errors

**Symptom:** API requests fail with CORS policy errors

**Solution:**
- Ensure the Laravel backend is running on `http://localhost:8000`
- Verify `backend/config/cors.php` allows `http://localhost:5173`
- Check that `APP_URL` in backend `.env` is set correctly

### 401 Unauthorized

**Symptom:** Requests return 401 even after login

**Solution:**
- Token may have expired — log out and log back in
- Clear browser localStorage and cookies
- Verify Sanctum configuration in backend
- Check that the `Authorization` header is being sent

### Blank Page After Login

**Symptom:** Application shows blank screen

**Solution:**
- Open browser console and check for JavaScript errors
- Verify all page components are properly exported
- Check for import path errors
- Ensure backend API is reachable

### Seat Map Not Loading

**Symptom:** Seat selection page shows no seats

**Solution:**
- Ensure seats are generated for the stadium via `/admin/seats`
- Check that the event is associated with a stadium that has seats
- Verify the `seats` table in the database has entries
- Check browser console for API errors

### Payment Not Processing

**Symptom:** Payment page doesn't complete booking

**Solution:**
- This is a simulation — actual payment gateways are not integrated
- Ensure the payment service returns a mock success response
- Check booking status in `/admin/bookings`
- Verify payment record is created in database

### Build Errors

**Symptom:** `npm run build` fails

**Solution:**
- Delete `node_modules` and run `npm install` again
- Check for missing dependencies
- Ensure Node.js version is 18 or higher
- Clear Vite cache: `rm -rf node_modules/.vite`

### Dev Server Won't Start

**Symptom:** `npm run dev` fails or port is in use

**Solution:**
- Check if port 5173 is already in use
- Kill the process using the port or change port in `vite.config.js`
- Verify `package.json` scripts are correct

## 📈 Performance Optimization

- Code splitting via React lazy loading (can be added for large pages)
- Image optimization and lazy loading
- API request caching in contexts
- Debounced search input
- Memoized components for expensive renders
- Production build minification and tree shaking

## 🧪 Testing

Currently, the application does not include automated tests. To add testing:

1. Install testing dependencies:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

2. Create test files alongside components (e.g., `Component.test.jsx`)

3. Run tests:
```bash
npm run test
```

## 📝 Development Guidelines

### Adding a New Page

1. Create the page component in `src/pages/{category}/NewPage.jsx`
2. Import and add route in `src/App.jsx`
3. Add navigation link in appropriate layout (CustomerLayout or AdminLayout)
4. Create service functions in `src/services/` if API calls are needed
5. Update this README with the new route

### Adding a New API Service

1. Create service file in `src/services/newService.js`
2. Import `apiClient` from `src/api/axios.js`
3. Export functions that call API endpoints
4. Handle errors consistently with try-catch and return `{ data, error }` pattern

### Styling Guidelines

- Use Tailwind utility classes for styling
- Follow mobile-first responsive design
- Use consistent color scheme from Tailwind config
- Extract repeated patterns into shared components
- Use semantic HTML elements

## 🚢 Deployment

### Deploy to Netlify / Vercel

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting provider

3. Configure environment variables:
   - Set `VITE_API_URL` to your production backend URL

4. Ensure backend CORS configuration allows your production domain

### Deploy with Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t stadium-frontend .
docker run -p 80:80 stadium-frontend
```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [React Router Documentation](https://reactrouter.com)
- [Laravel Sanctum Documentation](https://laravel.com/docs/sanctum)

## 📄 License

This project is part of the Stadium Ticket Online Booking System. All rights reserved.

## 🤝 Contributing

This is a complete project implementation. For modifications:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit for review

## 📞 Support

For issues or questions:
- Check this README first
- Review browser console for errors
- Check backend logs for API issues
- Verify database seeding is complete

---

**Happy Booking! 🎫🏟️**
