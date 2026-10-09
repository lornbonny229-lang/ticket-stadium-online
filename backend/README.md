# Stadium Ticket Booking - Backend API

Laravel 10+ backend API for Stadium Ticket Online Booking System.

## Requirements

- PHP 8.1 or higher
- Composer
- MySQL 5.7+ (XAMPP recommended)
- PHP Extensions: OpenSSL, PDO, Mbstring, Tokenizer, XML, Ctype, JSON

## Installation

1. **Install Dependencies**
   ```bash
   cd backend
   composer install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database Setup**
   - Start XAMPP and run MySQL
   - Create database named `stadium_booking` in phpMyAdmin
   - Update `.env` file with your database credentials:
     ```
     DB_DATABASE=stadium_booking
     DB_USERNAME=root
     DB_PASSWORD=
     ```

4. **Run Migrations and Seeders**
   ```bash
   php artisan migrate
   php artisan db:seed
   ```

5. **Start Development Server**
   ```bash
   php artisan serve
   ```
   
   API will be available at: http://localhost:8000

## Default Credentials

### Admin Account
- Email: `admin@stadium.com`
- Password: `password`

### Customer Account
- Email: `customer@stadium.com`
- Password: `password`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout (requires auth)
- `GET /api/auth/user` - Get authenticated user (requires auth)
- `PUT /api/auth/profile` - Update profile (requires auth)

### Events (Public)
- `GET /api/events` - List all events (with filters: status, search, stadium_id)
- `GET /api/events/{id}` - Get event details

### Stadiums (Public)
- `GET /api/stadiums` - List all stadiums
- `GET /api/stadiums/{id}` - Get stadium details

### Seats (Public)
- `GET /api/stadiums/{stadiumId}/seats?event_id={eventId}` - Get seats for stadium/event
- `POST /api/seats/check-availability` - Check seat availability

### Bookings (Authenticated)
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `GET /api/bookings/{id}` - Get booking details
- `PUT /api/bookings/{id}/cancel` - Cancel booking

### Payments (Authenticated)
- `POST /api/payments/process` - Process payment
- `GET /api/payments/{id}/status` - Check payment status

### Tickets (Authenticated)
- `GET /api/tickets` - Get user tickets
- `GET /api/tickets/{bookingId}` - Get ticket details
- `GET /api/tickets/{bookingId}/download` - Download ticket data

### Admin Routes (Requires Admin Role)

**Dashboard**
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

**Stadiums**
- `GET /api/admin/stadiums` - List stadiums
- `POST /api/admin/stadiums` - Create stadium
- `PUT /api/admin/stadiums/{id}` - Update stadium
- `DELETE /api/admin/stadiums/{id}` - Delete stadium

**Events**
- `GET /api/admin/events` - List events
- `POST /api/admin/events` - Create event
- `PUT /api/admin/events/{id}` - Update event
- `DELETE /api/admin/events/{id}` - Delete event
- `PUT /api/admin/events/{id}/status` - Update event status

**Seats**
- `GET /api/admin/seats?stadium_id={id}` - List seats
- `POST /api/admin/seats/generate` - Generate seats for stadium
- `PUT /api/admin/seats/{id}/status` - Update seat status
- `DELETE /api/admin/seats/{id}` - Delete seat

**Bookings**
- `GET /api/admin/bookings` - List all bookings
- `PUT /api/admin/bookings/{id}/status` - Update booking status
- `POST /api/admin/bookings/{id}/refund` - Refund booking

**Users**
- `GET /api/admin/users` - List users
- `PUT /api/admin/users/{id}` - Update user
- `PUT /api/admin/users/{id}/toggle-block` - Block/unblock user

**Reports**
- `GET /api/admin/reports/daily?date={date}` - Daily report
- `GET /api/admin/reports/monthly?month={m}&year={y}` - Monthly report
- `GET /api/admin/reports/events` - Event performance report

## Database Schema

- **users** - User accounts (customers and admins)
- **stadiums** - Stadium information
- **events** - Events hosted at stadiums
- **seats** - Stadium seats
- **bookings** - Ticket bookings
- **booking_details** - Booked seats
- **payments** - Payment transactions
- **tickets** - Generated tickets with QR codes

## Testing

Use Postman or any API client to test endpoints. Remember to:
1. Get auth token from `/api/auth/login`
2. Include token in Authorization header: `Bearer {token}`
3. Admin endpoints require admin role

## Troubleshooting

- **CORS errors**: Check `config/cors.php` and ensure frontend URL is in `allowed_origins`
- **Database connection failed**: Verify XAMPP MySQL is running and credentials are correct
- **404 on API routes**: Run `php artisan route:clear` and restart server
- **Token mismatch**: Check `SANCTUM_STATEFUL_DOMAINS` in `.env`

## License

MIT License
