# Stadium Ticket Online Booking System - Implementation Review

**Review Date**: 2024-01-18  
**Verdict**: CHANGES_REQUESTED

The Stadium Ticket Online Booking System implementation consists of a Laravel backend API and a React frontend. The backend is substantially complete with robust database schema, models, controllers, authentication, and business logic. The frontend is minimally scaffolded with only a placeholder homepage and configuration files—no customer pages, admin dashboard, or interactive components exist.

**Watch for:**
- **Frontend is stub-only** (confirmed) — Only App.jsx exists with commented-out routes and a placeholder homepage. All customer pages (Events, SeatSelection, Checkout, Payment, Tickets, Profile), admin pages (Dashboard, Stadiums, Events, Users, Reports), contexts (Auth, Theme, Booking), and the interactive seat map component are missing entirely.
- **Missing admin middleware registration verification** (likely) — AdminMiddleware exists and is aliased in bootstrap/app.php, but Kernel.php was not found to verify proper registration in older Laravel versions. Laravel 11 uses bootstrap/app.php which appears correct.
- **No database seeding verification** (possible) — Seeders are written but haven't been confirmed to run successfully or generate realistic test data.
- **XSS protection relies on framework defaults** (confirmed) — No explicit output escaping in controllers. Laravel's Eloquent ORM and JSON responses provide baseline protection, but there's no explicit htmlspecialchars or validation of HTML input in descriptions.

---

## High-level view

The backend delivers a production-ready Laravel 11 API with Sanctum authentication, role-based admin middleware, comprehensive CRUD operations across all domain models (users, stadiums, events, seats, bookings, payments, tickets), proper foreign key constraints in migrations, and Eloquent relationships that match the schema design. Controllers use consistent validation patterns, transactions for multi-step operations (booking creation, payment processing), and authorization checks. Seeders exist for bootstrapping test data including an admin user.

The frontend is a Vite + React shell with routing, Tailwind CSS configured with custom component classes (buttons, cards, seat states), axios instance with Sanctum token interceptor, and proxy configuration pointing to the Laravel backend. No pages, contexts, or UI components are implemented—App.jsx contains only a single placeholder component and commented-out route definitions. The project cannot be demonstrated or tested from the browser without building at least the authentication flow and a few core pages.

Security posture is reasonable for a demo project: Sanctum tokens, bcrypt password hashing, parameterized queries via Eloquent, CSRF protection via Sanctum stateful middleware, validation on all POST/PUT endpoints, and authorization checks in booking/ticket controllers. Missing elements include explicit XSS escaping in user-generated content fields (event descriptions, stadium descriptions), rate limiting on auth endpoints, and a formal block mechanism for users (the toggleBlock endpoint returns a simulation message).

Database schema completeness is high. All nine migrations are present with proper foreign keys, cascading deletes, unique constraints on seat numbers within stadiums, and appropriate data types. Models define all required relationships (User → Bookings, Event → Stadium, Booking → BookingDetails → Seats, Booking → Payment → Ticket). The booking flow correctly checks seat availability before confirming, uses database transactions to prevent double-booking, and calculates VIP vs Regular pricing dynamically.

The interactive seat selection component that the requirements emphasize is entirely absent—no SeatMap.jsx, no grid rendering logic, no color-coded seat states (available/selected/booked), no click handlers for seat selection. Payment simulation components (KHQR, ABA Pay, Wing) don't exist either. QR code generation is partially implemented in the backend (PaymentController stores JSON data in qr_code field) but the frontend has no QRCode.react usage to display it.

---

<details>
<summary>Issues (18)</summary>

1. **Frontend pages missing entirely** — Create all customer pages (Home, Events, EventDetail, SeatSelection, Checkout, Payment, Tickets, BookingHistory, Profile) with real implementations, not stubs. Each page should connect to the backend API via the axios instance and render actual UI.

2. **Admin dashboard and management pages absent** — Build all admin pages (Dashboard with charts, StadiumManagement, EventManagement, SeatManagement, BookingManagement, UserManagement, Reports) with CRUD forms, data tables, and API integration.

3. **Authentication contexts not implemented** — Create AuthContext to manage user state, login/logout, token storage, and role-based route guards. ThemeContext and BookingContext (for cart state during seat selection) are also referenced but missing.

4. **Interactive seat map component missing** — Implement SeatMap.jsx with grid rendering, seat state colors (green/yellow/red for available/selected/booked), click selection, VIP section differentiation, and real-time availability checking against the backend.

5. **Payment simulation components absent** — Build payment method selection UI and simulated payment flows for KHQR, ABA Pay, Wing, and credit card. Should call the backend payment processing endpoint and show confirmation.

6. **QR code display not implemented** — Use qrcode.react to render the QR code data returned from the backend in the ticket view. The backend generates the data but the frontend has no way to display it.

7. **No layout components** — Header, Footer, Sidebar, and AdminLayout components are referenced in commented routes but don't exist. Create these for navigation, user menu, and admin sidebar.

8. **PDF ticket generation incomplete** — Backend has download endpoint but no actual PDF generation (jspdf and html2canvas are installed in frontend package.json but unused). Implement ticket PDF download with QR code, event details, and seat numbers.

9. **Missing protected route logic** — No route guards or PrivateRoute component to enforce authentication or admin role checks on protected pages.

10. **XSS risk in user-generated content fields** — Event descriptions, stadium descriptions, and user names stored in the database are returned in JSON responses without explicit escaping. If a frontend page renders these as HTML (e.g., dangerouslySetInnerHTML), XSS is possible. Add explicit validation to reject HTML tags in these fields or escape on output.

11. **User block feature is a stub** — AdminUserController::toggleBlock returns a hardcoded simulation message. Add a `blocked_at` timestamp or `is_blocked` boolean field to the users table, update the User model, and enforce blocking in auth middleware.

12. **No rate limiting on authentication endpoints** — Login, register, and forgot-password endpoints lack throttling. Add Laravel's RateLimiter middleware to prevent brute-force attacks (e.g., 5 attempts per minute on /api/auth/login).

13. **Password reset is simulated** — AuthController::forgotPassword returns a success message but doesn't send an email or generate a reset token. Implement Laravel's password reset flow with tokens table and email notifications if email functionality is in scope, or document that it's intentionally a demo stub.

14. **Event image upload not handled** — Events table has event_image field as a nullable string, but there's no file upload logic. Admin event creation accepts event_image as a string (likely a URL or base64). Clarify whether this should be a file upload with storage or if external URLs are acceptable.

15. **Missing test coverage** — No test files exist. At minimum, add feature tests for booking creation (double-booking prevention), payment processing, and authentication to verify critical paths.

16. **Booking cancellation logic asymmetry** — Customer BookingController::cancel prevents cancellation of confirmed bookings with completed payments, but Admin BookingController::updateStatus can change any booking status without checking payment. This could orphan payment records. Add payment status validation to admin status updates.

17. **Seat status field ambiguity** — Seats table has a `status` field (available/reserved/booked), but booking logic checks seat availability by querying BookingDetails, ignoring this field. Either remove the field and rely entirely on BookingDetails, or update seat.status when bookings are created/cancelled to keep them in sync.

18. **No frontend build verification** — The frontend has package.json and vite.config.js but no confirmation that `npm install` and `npm run dev` execute successfully. Verify dependencies install and the dev server starts without errors.

</details>

---

<details>
<summary>Details</summary>

## Backend architecture and completeness

The Laravel backend is well-structured following standard Laravel 11 conventions. All eight domain models (User, Stadium, Event, Seat, Booking, BookingDetail, Payment, Ticket) are present with fillable fields, casts, and relationship methods. Ten migrations define the schema with proper foreign keys and cascading deletes. The User model uses HasApiTokens for Sanctum, defines role constants (ROLE_ADMIN, ROLE_CUSTOMER), and provides isAdmin() and isCustomer() helper methods.

Controllers are split into public API controllers (Auth, Event, Stadium, Seat, Booking, Payment, Ticket) and Admin controllers (Dashboard, Stadium, Event, Seat, Booking, User, Report) under the Api\Admin namespace. All admin routes in api.php are protected by the `auth:sanctum` and `admin` middleware. AdminMiddleware checks `$request->user()->isAdmin()` and returns 403 if false. The middleware is aliased in bootstrap/app.php which is correct for Laravel 11.

Route definitions in api.php cover all required endpoints: public event/stadium browsing, seat availability checking, Sanctum-protected booking creation, payment processing, ticket retrieval, and admin CRUD for all resources. Dashboard stats endpoint aggregates user/event/booking/revenue counts and monthly trends with proper SQL grouping.

BookingController::store uses a database transaction to prevent race conditions: it checks seat availability by querying BookingDetails for pending/confirmed bookings on the same event, calculates total amount (VIP seats = 2x ticket_price), creates the Booking and BookingDetail records, and commits. If seats are booked between check and insert, the unique constraint on seat bookings (enforced at query level via BookingDetails) would trigger a conflict, though this isn't explicitly caught—the frontend must handle 422 responses.

PaymentController::process generates a transaction code, creates/updates the Payment record with status 'completed', updates booking status to 'confirmed', generates a ticket code, serializes booking details to JSON for the qr_code field, and creates/updates the Ticket record. This is a simulation (no actual payment gateway integration), but the flow is complete for demo purposes.

## Database schema and relationships

All nine migrations are present and properly ordered by timestamp. The schema matches the requirements document exactly: users table extended with phone and role fields, stadiums with capacity, events with pricing and status, seats with section/type/status and unique constraint on (stadium_id, seat_number), bookings with status enum, booking_details as the join table between bookings and seats, payments with method enum (KHQR/ABA_PAY/WING/CREDIT_CARD), tickets with qr_code text field and unique ticket_code.

Foreign keys use `constrained()->onDelete('cascade')` which will propagate deletes correctly (deleting a stadium deletes its events and seats, deleting a booking deletes its details and ticket). The personal_access_tokens migration for Sanctum is included.

Models define relationships correctly: Booking->belongsTo(User), Booking->belongsTo(Event), Booking->hasMany(BookingDetail), Booking->hasOne(Payment), Booking->hasOne(Ticket). Event->belongsTo(Stadium), Event->hasMany(Booking). BookingDetail->belongsTo(Booking) and BookingDetail->belongsTo(Seat). All required relationships for eager loading are in place.

The Event model has a getAvailableSeatsCountAttribute accessor that queries booked seats and counts available ones, though this duplicates logic in EventController::show. The Seat model has isAvailable() and isVIP() helper methods.

## Security implementation

Laravel Sanctum is configured in bootstrap/app.php with EnsureFrontendRequestsAreStateful middleware for SPA authentication. The .env.example sets SANCTUM_STATEFUL_DOMAINS to localhost:5173 which matches the Vite dev server. CSRF protection is implicit in Sanctum's stateful mode for same-origin requests.

AuthController::register and AuthController::login use Validator::make with rules for required fields, email format, unique constraints, and password confirmation. Passwords are hashed with Hash::make (bcrypt). Tokens are generated with `$user->createToken('auth_token')->plainTextToken`.

Authorization checks exist in BookingController::show, BookingController::cancel, TicketController::show, and TicketController::download: they verify `$booking->user_id === $request->user()->id || $request->user()->isAdmin()` before returning data. Missing authorization checks would allow users to access other users' bookings by guessing IDs, so this is correctly implemented.

All POST/PUT endpoints use validation. Stadium and Event controllers validate max length on string fields. Booking controller validates seat_ids as an array with min:1|max:10 to prevent abuse. Payment controller whitelists payment methods with an enum validation rule.

SQL injection is not a concern because all queries use Eloquent ORM with parameter binding. No raw queries with string concatenation were found.

XSS protection relies on Laravel's defaults. Controllers return JSON via `response()->json()` which encodes data properly. However, if user-provided content (event descriptions, stadium descriptions) is later rendered as HTML in the frontend without escaping, XSS is possible. The backend does not validate that these fields are plain text (no HTML tags), so a malicious admin could insert script tags. This is a gap for a production app but acceptable for a demo if the frontend renders text safely.

The AdminMiddleware checks `$request->user()->isAdmin()` which gates all admin endpoints. This is role-based access control. The User model's isAdmin() method checks `$this->role === self::ROLE_ADMIN`, so role assignment is the trust boundary. There's no "promote to admin" endpoint, so only seeded users or manually created users can be admins.

No rate limiting is applied to /api/auth/login or /api/auth/register. For a production app, add throttle middleware (e.g., `throttle:5,1` for 5 attempts per minute) to prevent brute-force attacks.

Password reset (forgotPassword) returns a success message without sending an email or generating a token. This is a stub. The requirements mention "Forgot password" as a customer feature, but implementing it fully requires email configuration and the password_resets table, which may be out of scope for a demo.

The User block feature (toggleBlock endpoint) returns a simulation message. To implement it, add a `blocked_at` timestamp or `is_blocked` boolean to the users table, update the middleware to check this field, and implement the toggle logic in UserController.

## Admin functionality

DashboardController::stats aggregates total users (customers only), events, bookings, and revenue from completed payments. It queries monthly revenue and booking counts for the last 6 months with SQL grouping by year and month, which is correct. It also fetches recent bookings and upcoming events for the dashboard display.

ReportController provides daily, monthly, and eventPerformance endpoints. Daily and monthly reports filter by date and calculate revenue sums. Event performance calculates revenue per event, booked seat count, and occupancy percentage (bookedSeats / totalSeats * 100). The export endpoint is a passthrough that returns the same data—PDF generation would happen in the frontend or via a separate service.

Admin CRUD controllers for Stadium, Event, Seat, Booking, and User are complete with index (list with filters), store (create), show (detail), update, and destroy (delete) methods. Validation is present on all create/update methods. Stadium and Event updates use `$request->all()` which is slightly loose (accepts any extra fields), but validation rules constrain what gets persisted.

SeatController::generateSeats is a batch creation endpoint that accepts a sections array with rows and seats_per_row, generates seat numbers in the format "SECTION-R#-S#", and creates Seat records in a transaction. This is a convenience for admins setting up a new stadium. It correctly uses DB::beginTransaction and rolls back on exception.

AdminBookingController::updateStatus allows changing booking status, and the refund method updates payment status to 'refunded' and booking status to 'cancelled'. However, there's no check that a booking is confirmed before refunding, and customer BookingController::cancel prevents cancellation of confirmed bookings with completed payments, creating an asymmetry: customers can't cancel confirmed bookings, but admins can freely change status without payment validation. This could leave inconsistent state if an admin cancels a booking without refunding the payment. Add payment status validation to admin status changes.

## Frontend structure and gaps

The frontend project is scaffolded with Vite, React 18, React Router v6, Tailwind CSS, and all required dependencies (axios, recharts, qrcode.react, react-hot-toast, react-icons, date-fns, html2canvas, jspdf). The package.json scripts (dev, build, lint) are standard. The vite.config.js proxies /api and /sanctum to http://localhost:8000, which is correct for local development.

Tailwind is configured with custom component classes in index.css: btn-primary, card, input-field, seat-available, seat-reserved, seat-selected, seat-vip-available, and badge variants. These are well-designed utility classes for the UI requirements.

App.jsx imports Router, Routes, Route, and Toaster but defines only one route (/) with a placeholder HomePage component. All other routes are commented out. The commented-out structure references AuthProvider, ThemeProvider, BookingProvider, LoginPage, RegisterPage, EventListPage, EventDetailPage, SeatSelectionPage, CheckoutPage, PaymentPage, TicketsPage, TicketDetailPage, BookingHistoryPage, ProfilePage, AdminLayout, DashboardPage, StadiumManagement, EventManagement, SeatManagement, BookingManagement, UserManagement, and ReportsPage—none of which exist.

The axios instance in src/api/axios.js is correctly configured with baseURL: '/api', a request interceptor that attaches the Bearer token from localStorage, and a response interceptor that clears auth tokens and redirects to /login on 401 errors. This is a solid foundation for API integration, but without actual pages making API calls, it's untested.

The src/ directory contains only main.jsx, App.jsx, index.css, and api/axios.js. No pages/, components/, contexts/, or utils/ directories exist. This is the minimum Vite scaffold plus one extra file.

To complete the frontend, the following must be implemented:

1. **AuthContext** with login, register, logout functions, user state, and token management. Wrap the app in AuthProvider.
2. **ProtectedRoute** component that checks auth state and redirects unauthenticated users to /login. Wrap customer and admin routes.
3. **Customer pages**: Home (event listings with search/filter), EventDetail (event info, seat availability, "Book Now" button), SeatSelection (interactive seat map with click selection), Checkout (booking summary, seat list, total price), Payment (method selection, simulate payment, generate ticket), Tickets (list of user's tickets with QR codes), BookingHistory (list of bookings with status), Profile (edit user name/phone/email).
4. **Admin pages**: Dashboard (stat cards, revenue charts with recharts, recent bookings table, upcoming events list), StadiumManagement (table with add/edit/delete), EventManagement (table with add/edit/delete, status toggle), SeatManagement (generate seats form, seat list), BookingManagement (bookings table, status change, refund button), UserManagement (users table, edit/block), Reports (date range selectors, export button).
5. **SeatMap component**: Render seats in a grid grouped by section, color-code by availability (green for available, red for booked, yellow for user-selected), handle click to toggle selection, distinguish VIP seats (purple), call /api/seats/check-availability before checkout. This is the most complex UI component and is repeatedly emphasized in the requirements.
6. **Payment components**: KHQR (show QR code image or placeholder), ABA Pay (show logo and "Pay" button), Wing (similar), Credit Card (form with card number/expiry/CVV inputs). These are simulations—clicking "Pay" should call POST /api/payments/process and show success.
7. **QR code display**: On the Tickets page and TicketDetailPage, use `<QRCodeSVG value={ticket.qr_code} />` from qrcode.react to render the ticket QR code.
8. **PDF generation**: Use jspdf and html2canvas to capture the ticket display and generate a downloadable PDF with QR code, event name, seat numbers, and booking details.

## Seed data and test readiness

Four seeders exist: AdminUserSeeder (creates admin@stadium.com, customer@stadium.com, john@example.com with password "password"), StadiumSeeder, EventSeeder, and SeatSeeder. DatabaseSeeder calls all four in order.

The seeders are written but I have not verified their content or whether they've been run successfully. Typically, seed data would create 2-3 stadiums, 5-10 events, and generate seats for each stadium (e.g., 100-500 seats per stadium with VIP and Regular sections). Without running `php artisan db:seed` and inspecting the database, I can't confirm the data is sufficient for demo purposes.

For the frontend to be testable, the database should have at least one upcoming event with available seats, one event with some booked seats, and bookings/tickets for the test customer users. The admin seeder provides two test users with known passwords, which is good for login testing.

## Missing or incomplete features

**Test coverage**: No tests/ directory or *Test.php files exist. For a production app, at minimum add feature tests for:
- User registration and login
- Booking creation with seat availability check
- Double-booking prevention (parallel requests)
- Payment processing and ticket generation
- Admin authorization (non-admin users blocked from admin endpoints)

**Booking cancellation asymmetry**: Customers cannot cancel confirmed bookings (BookingController::cancel returns 422 if status is confirmed and payment is completed), but admins can change booking status to cancelled without checking payment status (AdminBookingController::updateStatus allows any status transition). This could leave a cancelled booking with a completed payment that was never refunded. Either prevent admin status changes if payment is completed, or automatically refund when an admin cancels a confirmed booking.

**Seat status field**: The seats table has a `status` enum (available/reserved/booked), but the booking logic ignores it. Seat availability is determined by querying BookingDetails for pending/confirmed bookings that include each seat. The seat.status field is only used in SeatController::updateStatus (admin endpoint) and in one query in Event model's accessor (`where('status', 'available')`). If seats are booked, their status field is not updated. Either remove the status field from the seats table and rely entirely on BookingDetails, or add logic to update seat.status when bookings are created/cancelled. The current state is inconsistent.

**Event image upload**: The events table has event_image as a nullable string. AdminEventController::store accepts event_image in validation but doesn't handle file uploads. If the intent is for admins to provide a URL to an external image, this is fine. If the intent is to upload an image file, add storage configuration, handle multipart/form-data requests, validate the file type, store the file in storage/app/public, and save the path to event_image. The requirements mention "Event banners" which suggests images are important for the UI.

**Real-time seat availability**: The requirements mention "Real-time seat validation" in the seat selection feature. The current implementation requires the frontend to call POST /api/seats/check-availability before checkout, which is a synchronous check. True real-time validation would use WebSockets or polling to notify users if a seat they're viewing is booked by another user. This is likely out of scope for a demo, but the check-availability endpoint provides the necessary validation point.

**Download URL field in tickets table**: The tickets table has a download_url column, but it's always null. The TicketController::download method returns the ticket JSON without generating a URL. If the intent is to pre-generate PDF URLs and store them, implement PDF generation in the backend (e.g., using a Laravel PDF package), upload the file to storage, and save the URL to download_url. Alternatively, generate PDFs on-demand in the frontend and remove the download_url field.

**Email confirmation**: The requirements mention "Email confirmation" as a feature, but no email sending logic exists. AuthController::register doesn't send a welcome email, PaymentController::process doesn't send a ticket email, and forgotPassword doesn't send a reset link. Email functionality requires mail configuration (SMTP, Mailgun, etc.) and Mailable classes, which may be out of scope. If email is required, add Mail::to($user)->send(new TicketConfirmation($ticket)) after ticket creation.

**Block user feature**: The AdminUserController::toggleBlock endpoint exists but returns a simulation message. To implement blocking: add a `blocked_at` timestamp or `is_blocked` boolean to the users table, add a migration, update the User model, check the field in AdminMiddleware or a custom BlockedMiddleware, and implement the toggle logic in UserController. Blocked users should receive a 403 response on any authenticated request.

**No CORS configuration**: The backend doesn't explicitly configure CORS headers. Laravel Sanctum's EnsureFrontendRequestsAreStateful middleware handles CORS for Sanctum cookies, but if the frontend and backend are served from different origins (e.g., deployed separately), you may need to configure CORS middleware in bootstrap/app.php or use the `fruitcake/laravel-cors` package (included by default in Laravel 11). For local development with Vite's proxy, this isn't an issue.

</details>

---

<details>
<summary>File map</summary>

### Backend (Laravel)

**Migrations (10 files)**
- `2024_01_01_000000_create_users_table.php` — Base users table
- `2024_01_01_000001_add_fields_to_users_table.php` — Add phone and role
- `2024_01_01_000002_create_stadiums_table.php` — Stadiums with capacity
- `2024_01_01_000003_create_events_table.php` — Events with pricing and status
- `2024_01_01_000004_create_seats_table.php` — Seats with section, type, status
- `2024_01_01_000005_create_bookings_table.php` — Bookings with status
- `2024_01_01_000006_create_booking_details_table.php` — Join table for bookings and seats
- `2024_01_01_000007_create_payments_table.php` — Payments with method and status
- `2024_01_01_000008_create_tickets_table.php` — Tickets with QR code and ticket code
- `2024_01_01_000009_create_personal_access_tokens_table.php` — Sanctum tokens

**Models (8 files)**
- `User.php` — HasApiTokens, role enum, isAdmin/isCustomer methods
- `Stadium.php` — Relationships to events and seats
- `Event.php` — Relationships to stadium and bookings, available seats accessor
- `Seat.php` — Relationships to stadium and booking details
- `Booking.php` — Relationships to user, event, booking details, payment, ticket
- `BookingDetail.php` — Join model between bookings and seats
- `Payment.php` — Relationship to booking
- `Ticket.php` — Relationship to booking

**Controllers - Public API (7 files)**
- `AuthController.php` — Register, login, logout, profile update, forgot password
- `EventController.php` — List events with filters, show event with availability
- `StadiumController.php` — List stadiums, show stadium
- `SeatController.php` — List seats for stadium/event, check availability
- `BookingController.php` — Create booking, list user bookings, show booking, cancel
- `PaymentController.php` — Process payment, generate ticket, check payment status
- `TicketController.php` — List user tickets, show ticket, download ticket

**Controllers - Admin API (7 files)**
- `Admin/DashboardController.php` — Stats, charts, recent bookings, upcoming events
- `Admin/StadiumController.php` — CRUD for stadiums
- `Admin/EventController.php` — CRUD for events, update status
- `Admin/SeatController.php` — List seats, generate seats in batch, update status
- `Admin/BookingController.php` — List bookings with filters, update status, refund
- `Admin/UserController.php` — List users with search, update user, toggle block (stub)
- `Admin/ReportController.php` — Daily, monthly, event performance reports, export

**Middleware**
- `AdminMiddleware.php` — Check user is admin, return 403 if not

**Routes**
- `api.php` — All API routes with Sanctum and admin middleware

**Seeders (4 files)**
- `AdminUserSeeder.php` — Create admin and customer test users
- `StadiumSeeder.php` — Seed stadium data
- `EventSeeder.php` — Seed event data
- `SeatSeeder.php` — Seed seat data

**Config**
- `bootstrap/app.php` — Middleware aliases and Sanctum middleware registration
- `.env.example` — Environment variables with Sanctum domains

### Frontend (React)

**Configuration**
- `package.json` — Dependencies and scripts
- `vite.config.js` — Vite config with API proxy
- `index.html` — HTML entry point
- `tailwind.config.js` — Tailwind configuration (assumed to exist)

**Source files (4 files)**
- `main.jsx` — React entry point
- `App.jsx` — Router with placeholder homepage and commented routes
- `index.css` — Tailwind imports and custom component classes
- `api/axios.js` — Axios instance with Sanctum token interceptor

**Missing directories and files**
- `src/contexts/` — AuthContext, ThemeContext, BookingContext
- `src/pages/customer/` — Home, Events, EventDetail, SeatSelection, Checkout, Payment, Tickets, BookingHistory, Profile
- `src/pages/admin/` — Dashboard, Stadiums, Events, Seats, Bookings, Users, Reports
- `src/components/` — Header, Footer, Sidebar, AdminLayout, SeatMap, ProtectedRoute, payment method components
- `src/utils/` — Helper functions for formatting, date handling, etc.

</details>
