# Implementation Plan: React Frontend for Stadium Ticket Booking System

## Overview
Complete the React frontend for the Stadium Ticket Booking System. The Laravel backend is fully functional at `d:\ticket stadium online\backend` with all API endpoints, models, and migrations. The frontend scaffold exists at `d:\ticket stadium online\frontend` with Vite + React + Tailwind configured and all dependencies already installed.

**Backend API Base:** http://localhost:8000/api  
**Frontend Dev Server:** http://localhost:5173  
**Auth:** Bearer token in localStorage, sent via axios interceptor

---

## FEAT-001: Core Infrastructure (Contexts, Utils, Services)

- [ ] 1. Create context providers and utility functions
      **What:** Create AuthContext.jsx with login/logout/register/user state management and token persistence to localStorage. Create ThemeContext.jsx with dark/light mode toggle persisted to localStorage. Create BookingContext.jsx to manage booking flow state (selectedSeats, currentEvent, totalAmount). Create utility files: formatDate.js (using date-fns), formatCurrency.js, validations.js (email/phone/password validators).
      **Files:** 
      - src/contexts/AuthContext.jsx
      - src/contexts/ThemeContext.jsx
      - src/contexts/BookingContext.jsx
      - src/utils/formatDate.js
      - src/utils/formatCurrency.js
      - src/utils/validations.js
      **Verify:** Start dev server `cd frontend && npm run dev`, open browser console at http://localhost:5173, test imports work without errors. No runtime errors on page load.

- [ ] 2. Create API service layer wrapping axios
      **What:** Create service modules that wrap the axios instance from src/api/axios.js. Each service exports methods returning {data, error} format. Services: api.js (re-export axios, add handleApiError helper), authService.js (login, register, logout, getUser, updateProfile), eventService.js (getEvents, getEventById, getStadiums, getStadiumById), seatService.js (getSeats, checkAvailability), bookingService.js (createBooking, getBookings, getBookingById, cancelBooking), paymentService.js (processPayment, checkPaymentStatus), ticketService.js (getTickets, getTicketByBookingId, downloadTicket), adminService.js (getDashboardStats, stadium CRUD, event CRUD, generateSeats, booking management, user management, getReports).
      **Files:**
      - src/services/api.js
      - src/services/authService.js
      - src/services/eventService.js
      - src/services/seatService.js
      - src/services/bookingService.js
      - src/services/paymentService.js
      - src/services/ticketService.js
      - src/services/adminService.js
      **Verify:** Import services in browser console, verify methods exist. Test authService.login() with valid credentials returns token without throwing errors. Backend must be running: `cd backend && php artisan serve`.

---

## FEAT-002: Shared Components and Layouts

- [ ] 3. Create shared UI components
      **What:** Create reusable components used across the app. LoadingSpinner.jsx (animated spinner with size prop), Modal.jsx (backdrop, portal, close on outside click), Alert.jsx (success/error/warning/info variants with auto-dismiss), StatusBadge.jsx (pending/confirmed/cancelled badges using badge-* classes from index.css), EventCard.jsx (displays event with image, name, date, price, clickable to /events/:id), SearchBar.jsx (debounced input with search icon), Pagination.jsx (page buttons with currentPage/totalPages).
      **Files:**
      - src/components/shared/LoadingSpinner.jsx
      - src/components/shared/Modal.jsx
      - src/components/shared/Alert.jsx
      - src/components/shared/StatusBadge.jsx
      - src/components/shared/EventCard.jsx
      - src/components/shared/SearchBar.jsx
      - src/components/shared/Pagination.jsx
      **Verify:** Import components in browser console or test page, render each component with sample props, verify no console errors. Modal should close on backdrop click, EventCard should display placeholder image if event_image is null.

- [ ] 4. Create layout components
      **What:** Create Header.jsx with logo, navigation (Home, Events), auth state (Login/Register or Profile/Logout), theme toggle. Create Footer.jsx with copyright and links. Create ProtectedRoute.jsx component checking useAuth().user, redirecting to /login if not authenticated, with adminOnly prop checking user.role === 'admin'. Create CustomerLayout.jsx (Header + children + Footer). Create AdminLayout.jsx (Header + sidebar with Dashboard/Stadiums/Events/Seats/Bookings/Users/Reports links + children, no Footer, responsive collapse).
      **Files:**
      - src/layouts/Header.jsx
      - src/layouts/Footer.jsx
      - src/layouts/ProtectedRoute.jsx
      - src/layouts/CustomerLayout.jsx
      - src/layouts/AdminLayout.jsx
      **Verify:** Render CustomerLayout and AdminLayout with sample children in dev server, verify Header shows correct auth state (logged out initially), Footer renders, AdminLayout sidebar navigation renders all links.

---

## FEAT-003: Authentication and Customer Pages

- [ ] 5. Create authentication pages
      **What:** Create Login.jsx with email/password form, validation using validations.js, calls authService.login(), saves token to localStorage via AuthContext, redirects to / on success, shows Alert on error. Create Register.jsx with name/email/phone/password/confirmPassword form, validation (password match), calls authService.register(), redirects to /login with success toast. Create ForgotPassword.jsx with email form, calls POST /auth/forgot-password, shows success message.
      **Files:**
      - src/pages/auth/Login.jsx
      - src/pages/auth/Register.jsx
      - src/pages/auth/ForgotPassword.jsx
      **Verify:** Navigate to /login (manually update App.jsx temporarily to add route for testing), fill form with valid credentials (admin@stadium.com / password or customer@stadium.com / password from backend seeder), submit, verify redirect to / and token stored in localStorage. Test Register with new user data, verify redirect to /login.

- [ ] 6. Create customer home and event browsing pages
      **What:** Create Home.jsx fetching featured events via eventService.getEvents({limit: 6}), displays grid of EventCard components, hero section with call-to-action, uses CustomerLayout. Create Events.jsx with SearchBar, event grid, Pagination, fetches eventService.getEvents(params) with search/filter/pagination, uses CustomerLayout. Create EventDetail.jsx fetching eventService.getEventById(id) from URL params, displays full event info (name, description, stadium, date, time, ticket_price formatted, available_seats_count), 'Select Seats' button navigates to /events/:id/seats, uses CustomerLayout.
      **Files:**
      - src/pages/customer/Home.jsx
      - src/pages/customer/Events.jsx
      - src/pages/customer/EventDetail.jsx
      **Verify:** With backend running and seeded, navigate to /, verify events display in grid with EventCard. Navigate to /events, verify search filters events, pagination works. Click event card, verify navigation to /events/:id, verify event details load and display correctly.

- [ ] 7. Create seat selection and booking flow pages
      **What:** Create SeatSelection.jsx: fetch event and seats via seatService.getSeats(stadiumId, eventId), render interactive grid using seat-available, seat-reserved, seat-selected, seat-vip-available classes from index.css, click toggles selection (max 10 seats), update BookingContext.selectedSeats, summary panel shows selected seats and total, 'Proceed to Checkout' button navigates to /checkout. Create Checkout.jsx: display booking summary (event, seats, total calculation), customer info pre-filled from useAuth().user, 'Confirm Booking' button calls bookingService.createBooking(), redirects to /payment/:bookingId on success. Uses CustomerLayout for both.
      **Files:**
      - src/pages/customer/SeatSelection.jsx
      - src/pages/customer/Checkout.jsx
      **Verify:** Navigate to /events/:id/seats (must be logged in), verify seat map renders as grid, click seats to select (visual feedback with yellow seat-selected class), verify max 10 enforced, verify selected seats in BookingContext, click 'Proceed to Checkout', verify navigation and summary displays correctly. Confirm booking, verify API call creates booking in database, redirect to /payment/:bookingId.

- [ ] 8. Create payment, tickets, and booking history pages
      **What:** Create Payment.jsx accepting bookingId from URL params, displays amount, payment method radio buttons (KHQR/ABA/Wing/CreditCard), mock form, 'Process Payment' button calls paymentService.processPayment() with 2s simulation delay, redirects to /tickets on success with toast. Create QRCodeDisplay.jsx component using qrcode.react library to render QR code, download button using html2canvas + jspdf to generate PDF. Create Tickets.jsx fetching ticketService.getTickets(), displays ticket cards with QRCodeDisplay, event info, booking date, download button, uses CustomerLayout. Create BookingHistory.jsx fetching bookingService.getBookings(), displays table/cards with StatusBadge, 'View Ticket' link, 'Cancel' button (if pending), uses CustomerLayout.
      **Files:**
      - src/pages/customer/Payment.jsx
      - src/components/customer/QRCodeDisplay.jsx (or src/components/shared/)
      - src/pages/customer/Tickets.jsx
      - src/pages/customer/BookingHistory.jsx
      **Verify:** After creating booking in step 7, navigate to /payment/:bookingId, select payment method, process payment, verify 2s delay then redirect to /tickets. Verify ticket displays with QR code. Download ticket PDF, verify PDF contains QR code and booking info. Navigate to /bookings, verify all bookings listed with correct status badges.

- [ ] 9. Create profile management page
      **What:** Create Profile.jsx with form to update user profile (name, email, phone), pre-filled from useAuth().user, calls authService.updateProfile(), shows success toast, includes change password section (current_password, new_password, confirm_password), uses CustomerLayout.
      **Files:**
      - src/pages/customer/Profile.jsx
      **Verify:** Navigate to /profile, update name, submit, verify success toast, reload page, verify name persists (check AuthContext re-fetches user or updates local state).

---

## FEAT-004: Admin Dashboard and Management Pages

- [ ] 10. Create admin dashboard with stats and charts
      **What:** Create AdminDashboard.jsx fetching adminService.getDashboardStats(), displays stat cards (total users, events, bookings, revenue with icons from react-icons), monthly revenue LineChart using recharts, recent bookings table with links, uses AdminLayout and ProtectedRoute with adminOnly={true}.
      **Files:**
      - src/pages/admin/AdminDashboard.jsx
      **Verify:** Login as admin (admin@stadium.com / password), navigate to /admin, verify dashboard loads with stats, chart renders without errors, recent bookings table displays data from backend.

- [ ] 11. Create stadium management pages
      **What:** Create StadiumList.jsx fetching adminService.getStadiums(), displays table with columns (stadium_name, location, capacity, actions: Edit/Delete), 'Add Stadium' button navigates to /admin/stadiums/create. Create StadiumForm.jsx with form fields (stadium_name, location, capacity, description), handles both create and edit modes based on URL param :id, calls adminService.createStadium() or updateStadium(id), validates required fields, redirects to /admin/stadiums on success. Both use AdminLayout and ProtectedRoute adminOnly.
      **Files:**
      - src/pages/admin/StadiumList.jsx
      - src/pages/admin/StadiumForm.jsx
      **Verify:** Navigate to /admin/stadiums, verify table displays all stadiums. Click 'Add Stadium', fill form, submit, verify redirect and new stadium appears in list. Click Edit on existing stadium, verify form pre-fills with data, update capacity, save, verify change persists and shows in list.

- [ ] 12. Create event management pages
      **What:** Create EventList.jsx fetching adminService.getEvents(), displays table with event_name, stadium name, event_date formatted, ticket_price formatted, status badge, actions (Edit/Delete/Toggle Status), 'Add Event' button navigates to /admin/events/create. Create EventForm.jsx with fields (event_name, stadium_id dropdown populated from getStadiums(), description textarea, event_date date picker, start_time/end_time time inputs, ticket_price number, event_image file input, status select active/inactive), handles create/edit, uses FormData for multipart upload, calls adminService.createEvent() or updateEvent(id), redirects on success. Both use AdminLayout and ProtectedRoute adminOnly.
      **Files:**
      - src/pages/admin/EventList.jsx
      - src/pages/admin/EventForm.jsx
      **Verify:** Navigate to /admin/events, verify events display. Create new event with image upload, verify image uploads correctly (check network tab for multipart/form-data), verify event appears in list and displays in customer /events page. Edit event, change ticket_price, save, verify price updates.

- [ ] 13. Create seat, booking, and user management pages
      **What:** Create SeatManagement.jsx with stadium dropdown selector, 'Generate Seats' form with inputs (section VIP/Regular, seat_count, seat_number_prefix), calls adminService.generateSeats(stadiumId, config), displays generated seats table. Create BookingManagement.jsx fetching adminService.getBookings(), table with booking details, StatusBadge, action buttons (Update Status opens Modal, Refund button if booking_status is confirmed), calls updateBookingStatus(id, status) and refund(id). Create UserManagement.jsx fetching adminService.getUsers(), table with user data, role badge, Block/Unblock toggle button calls toggleBlockUser(id), Edit button opens Modal with update form. All use AdminLayout and ProtectedRoute adminOnly.
      **Files:**
      - src/pages/admin/SeatManagement.jsx
      - src/pages/admin/BookingManagement.jsx
      - src/pages/admin/UserManagement.jsx
      **Verify:** Navigate to /admin/seats, select stadium, generate 50 VIP seats with prefix 'VIP-', verify table updates and seats visible in customer seat selection. Navigate to /admin/bookings, update a booking status to 'confirmed', verify badge changes. Navigate to /admin/users, toggle block on user, verify API call and UI update.

- [ ] 14. Create reports page with export
      **What:** Create Reports.jsx with date range picker inputs (start_date, end_date), report type dropdown (Daily/Monthly/Event Performance), 'Generate Report' button calls adminService.getReports(type, params), displays results in table or chart using recharts, 'Export PDF' button calls adminService.getReports({...params, export: true}) which triggers browser download from backend endpoint. Uses AdminLayout and ProtectedRoute adminOnly.
      **Files:**
      - src/pages/admin/Reports.jsx
      **Verify:** Navigate to /admin/reports, select Monthly report, generate, verify data displays in table/chart. Click Export PDF, verify browser triggers download (backend returns PDF file via Laravel response()->download()).

---

## FEAT-005: Complete Routing and Documentation

- [ ] 15. Integrate all routes in App.jsx with context providers
      **What:** Update src/App.jsx to wrap Routes with AuthProvider > ThemeProvider > BookingProvider. Import all page components. Add public routes: / (Home), /login (Login), /register (Register), /forgot-password (ForgotPassword), /events (Events), /events/:id (EventDetail). Add protected customer routes wrapped with ProtectedRoute: /events/:id/seats (SeatSelection), /checkout (Checkout), /payment/:bookingId (Payment), /tickets (Tickets), /bookings (BookingHistory), /profile (Profile). Add protected admin routes wrapped with ProtectedRoute adminOnly={true}: /admin (AdminDashboard), /admin/stadiums (StadiumList), /admin/stadiums/create (StadiumForm), /admin/stadiums/:id/edit (StadiumForm), /admin/events (EventList), /admin/events/create (EventForm), /admin/events/:id/edit (EventForm), /admin/seats (SeatManagement), /admin/bookings (BookingManagement), /admin/users (UserManagement), /admin/reports (Reports). Add catch-all /* redirecting to / using Navigate.
      **Files:**
      - src/App.jsx
      **Verify:** Start dev server, visit / as logged-out user, verify home loads. Try /checkout, verify redirect to /login. Login as customer, navigate through full booking flow (/events → /events/:id → /events/:id/seats → /checkout → /payment → /tickets), verify all pages load correctly. Logout, login as admin, verify /admin loads and all admin routes accessible. Try /admin as customer, verify redirect or access denied. Visit /nonexistent, verify redirect to /.

- [ ] 16. Update frontend README.md with comprehensive documentation
      **What:** Update frontend/README.md with: project description, technology stack, setup instructions (npm install, npm run dev), environment requirements (backend must be running at http://localhost:8000, MySQL seeded), available routes (list all public/customer/admin routes), component architecture overview (contexts, layouts, pages structure), context providers usage guide (how to use useAuth, useTheme, useBooking), manual testing instructions (step-by-step booking flow test, admin features test), troubleshooting section (CORS errors, auth token issues, backend not running, seat selection not working).
      **Files:**
      - frontend/README.md
      **Verify:** Read frontend/README.md, verify all setup steps are clear, all routes documented, troubleshooting covers common issues. Follow setup instructions from scratch to ensure they work.

---

## Verification Checklist

After completing all steps, perform end-to-end testing:

1. **Backend Setup:** Ensure Laravel backend running (`cd backend && php artisan serve`) and database seeded (`php artisan db:seed`).
2. **Frontend Setup:** Install dependencies (`cd frontend && npm install`) and start dev server (`npm run dev`).
3. **Customer Flow Test:**
   - Visit http://localhost:5173 as guest
   - Register new account → verify redirect to /login
   - Login with new account → verify redirect to /
   - Browse /events → search/filter → click event
   - View event detail → click 'Select Seats'
   - Select 3 seats on map → verify visual feedback
   - Proceed to checkout → verify summary → confirm booking
   - Process payment → select method → verify 2s delay → redirect to tickets
   - View ticket with QR code → download PDF
   - View booking history → verify booking listed
   - Update profile → verify save
4. **Admin Flow Test:**
   - Logout → login as admin@stadium.com
   - View dashboard → verify stats and chart load
   - Create stadium → verify appears in list
   - Create event with image → verify uploads
   - Generate seats for stadium → verify in seat management table
   - View bookings → update status → verify change
   - View users → block user → verify toggle
   - Generate monthly report → export PDF → verify download
5. **Edge Cases:**
   - Try accessing /admin as customer → verify redirect
   - Try accessing /checkout without login → verify redirect to /login
   - Try selecting more than 10 seats → verify blocked
   - Logout → verify token cleared from localStorage
   - Toggle dark mode → verify persists on reload

---

## Notes

- **All dependencies already installed:** package.json includes react-router-dom, axios, recharts, qrcode.react, react-hot-toast, react-icons, date-fns, html2canvas, jspdf.
- **Axios instance configured:** src/api/axios.js has interceptors for auth token and 401 handling.
- **Tailwind classes ready:** index.css defines btn-primary, btn-secondary, card, input-field, seat-* classes, badge-* classes.
- **Backend fully functional:** All API endpoints at http://localhost:8000/api documented in backend/routes/api.php.
- **Seeded data available:** Backend includes seeders for users (admin/customers), stadiums, events, seats.
- **No test framework:** Verification is manual browser testing. No unit/integration tests required.
- **Build command:** `cd frontend && npm run build` produces production build in frontend/dist.

