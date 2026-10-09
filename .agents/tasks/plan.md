# Implementation Plan: Stadium Ticket Online Booking System

## Project Overview
Full-stack online stadium ticket booking platform with:
- **Frontend**: React.js + Tailwind CSS + Vite
- **Backend**: Laravel 10+ API
- **Database**: MySQL (XAMPP)
- **Authentication**: Laravel Sanctum
- **Payment**: KHQR, ABA Pay, Wing (simulation)
- **QR Codes**: Ticket generation with QR codes and PDF download

**Workspace**: `d:\ticket stadium online`

---

## Implementation Order & Plan

### Phase 1: Project Setup & Infrastructure

- [ ] 1. **Create project directory structure and initialize backend Laravel project**
      Create the backend folder and scaffold a fresh Laravel 10 project using Composer.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online"
      mkdir backend
      cd backend
      composer create-project laravel/laravel . "^10.0"
      ```
      
      **Files Created**: 
      - `d:\ticket stadium online\backend\` (complete Laravel structure)
      
      **Verify**: 
      Run `php artisan --version` in `d:\ticket stadium online\backend` and confirm Laravel 10.x is installed.

- [ ] 2. **Configure Laravel environment for XAMPP MySQL**
      Update the `.env` file to connect to MySQL running on XAMPP (localhost, port 3306).
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\.env`
      
      **Changes**:
      ```env
      DB_CONNECTION=mysql
      DB_HOST=127.0.0.1
      DB_PORT=3306
      DB_DATABASE=stadium_booking
      DB_USERNAME=root
      DB_PASSWORD=
      
      APP_URL=http://localhost:8000
      FRONTEND_URL=http://localhost:5173
      SANCTUM_STATEFUL_DOMAINS=localhost:5173
      SESSION_DOMAIN=localhost
      ```
      
      **Verify**: 
      Start XAMPP MySQL service, create database `stadium_booking` via phpMyAdmin, then run `php artisan migrate` (should succeed with default migrations).

- [ ] 3. **Install Laravel Sanctum for API authentication**
      Install and configure Laravel Sanctum for token-based API authentication.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      composer require laravel/sanctum
      php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
      php artisan migrate
      ```
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\config\sanctum.php`
      - `d:\ticket stadium online\backend\app\Http\Kernel.php` (add Sanctum middleware to api)
      - `d:\ticket stadium online\backend\config\cors.php` (configure for frontend)
      
      **Verify**: 
      Check that `personal_access_tokens` table exists in database after migration.

- [ ] 4. **Install additional Laravel packages**
      Install QR code generator, PDF generator, and other required packages.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      composer require simplesoftwareio/simple-qrcode
      composer require barryvdh/laravel-dompdf
      composer require intervention/image
      ```
      
      **Verify**: 
      Run `composer show` and confirm all three packages are listed.

- [ ] 5. **Configure CORS for React frontend**
      Update CORS configuration to allow requests from React dev server.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\config\cors.php`
      
      **Changes**:
      ```php
      'paths' => ['api/*', 'sanctum/csrf-cookie'],
      'allowed_origins' => ['http://localhost:5173'],
      'allowed_methods' => ['*'],
      'allowed_headers' => ['*'],
      'exposed_headers' => [],
      'max_age' => 0,
      'supports_credentials' => true,
      ```
      
      **Verify**: 
      Review the file and confirm settings match.

- [ ] 6. **Initialize React frontend project with Vite**
      Create the frontend folder and scaffold a React + Vite project.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online"
      npm create vite@latest frontend -- --template react
      cd frontend
      npm install
      ```
      
      **Files Created**: 
      - `d:\ticket stadium online\frontend\` (complete Vite + React structure)
      
      **Verify**: 
      Run `npm run dev` in `d:\ticket stadium online\frontend` and confirm Vite dev server starts on port 5173.

- [ ] 7. **Install frontend dependencies**
      Install Tailwind CSS, React Router, Axios, Recharts, QR code library, and other frontend packages.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\frontend"
      npm install -D tailwindcss postcss autoprefixer
      npx tailwindcss init -p
      npm install react-router-dom axios recharts qrcode.react react-hot-toast lucide-react
      npm install jspdf html2canvas
      ```
      
      **Verify**: 
      Check `package.json` and confirm all dependencies are listed.

- [ ] 8. **Configure Tailwind CSS with dark mode support**
      Set up Tailwind CSS configuration with dark mode class strategy.
      
      **Files Modified**:
      - `d:\ticket stadium online\frontend\tailwind.config.js`
      - `d:\ticket stadium online\frontend\src\index.css`
      
      **Changes in tailwind.config.js**:
      ```js
      export default {
        content: [
          "./index.html",
          "./src/**/*.{js,ts,jsx,tsx}",
        ],
        darkMode: 'class',
        theme: {
          extend: {
            colors: {
              primary: '#3b82f6',
              secondary: '#10b981',
            }
          },
        },
        plugins: [],
      }
      ```
      
      **Changes in index.css**:
      ```css
      @tailwind base;
      @tailwind components;
      @tailwind utilities;
      ```
      
      **Verify**: 
      Start dev server and confirm Tailwind styles are applied.

- [ ] 9. **Configure Vite proxy for Laravel API**
      Set up Vite to proxy API requests to Laravel backend.
      
      **Files Modified**:
      - `d:\ticket stadium online\frontend\vite.config.js`
      
      **Changes**:
      ```js
      import { defineConfig } from 'vite'
      import react from '@vitejs/plugin-react'
      
      export default defineConfig({
        plugins: [react()],
        server: {
          port: 5173,
          proxy: {
            '/api': {
              target: 'http://localhost:8000',
              changeOrigin: true,
            },
            '/sanctum': {
              target: 'http://localhost:8000',
              changeOrigin: true,
            }
          }
        }
      })
      ```
      
      **Verify**: 
      Review the file and confirm proxy configuration is correct.

---

### Phase 2: Database Schema & Models

- [ ] 10. **Create users table migration (extend default)**
      Extend the default Laravel users table to include phone and role fields.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration add_phone_and_role_to_users_table --table=users
      ```
      
      **Files Created/Modified**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_add_phone_and_role_to_users_table.php`
      
      **Migration Content**:
      ```php
      Schema::table('users', function (Blueprint $table) {
          $table->string('phone', 20)->nullable()->after('email');
          $table->enum('role', ['customer', 'admin'])->default('customer')->after('password');
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm users table has phone and role columns.

- [ ] 11. **Create stadiums table migration**
      Create migration for stadiums table with name, location, capacity, and description.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_stadiums_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_stadiums_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('stadiums', function (Blueprint $table) {
          $table->id();
          $table->string('stadium_name', 255);
          $table->string('location', 255);
          $table->integer('capacity');
          $table->text('description')->nullable();
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm stadiums table is created.

- [ ] 12. **Create events table migration**
      Create migration for events table with stadium relationship, event details, pricing, and image.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_events_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_events_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('events', function (Blueprint $table) {
          $table->id();
          $table->foreignId('stadium_id')->constrained('stadiums')->onDelete('cascade');
          $table->string('event_name', 255);
          $table->text('description')->nullable();
          $table->date('event_date');
          $table->time('start_time');
          $table->time('end_time');
          $table->decimal('ticket_price', 10, 2);
          $table->enum('status', ['upcoming', 'ongoing', 'completed', 'cancelled'])->default('upcoming');
          $table->string('event_image', 255)->nullable();
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm events table is created with foreign key to stadiums.

- [ ] 13. **Create seats table migration**
      Create migration for seats table with stadium relationship, seat details, section, and type.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_seats_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_seats_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('seats', function (Blueprint $table) {
          $table->id();
          $table->foreignId('stadium_id')->constrained('stadiums')->onDelete('cascade');
          $table->string('seat_number', 20);
          $table->string('section', 50);
          $table->enum('seat_type', ['VIP', 'Regular'])->default('Regular');
          $table->enum('status', ['available', 'reserved', 'booked'])->default('available');
          $table->timestamps();
          $table->unique(['stadium_id', 'seat_number']);
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm seats table is created with composite unique key.

- [ ] 14. **Create bookings table migration**
      Create migration for bookings table with user and event relationships.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_bookings_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_bookings_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('bookings', function (Blueprint $table) {
          $table->id();
          $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
          $table->foreignId('event_id')->constrained('events')->onDelete('cascade');
          $table->dateTime('booking_date');
          $table->decimal('total_amount', 10, 2);
          $table->enum('booking_status', ['pending', 'confirmed', 'cancelled'])->default('pending');
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm bookings table is created.

- [ ] 15. **Create booking_details table migration**
      Create migration for booking_details table (junction table for bookings and seats).
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_booking_details_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_booking_details_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('booking_details', function (Blueprint $table) {
          $table->id();
          $table->foreignId('booking_id')->constrained('bookings')->onDelete('cascade');
          $table->foreignId('seat_id')->constrained('seats')->onDelete('cascade');
          $table->decimal('ticket_price', 10, 2);
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm booking_details table is created.

- [ ] 16. **Create payments table migration**
      Create migration for payments table with booking relationship and payment details.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_payments_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_payments_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('payments', function (Blueprint $table) {
          $table->id();
          $table->foreignId('booking_id')->constrained('bookings')->onDelete('cascade');
          $table->enum('payment_method', ['KHQR', 'ABA Pay', 'Wing', 'Credit Card']);
          $table->string('transaction_code', 100)->unique();
          $table->decimal('amount', 10, 2);
          $table->enum('payment_status', ['pending', 'completed', 'failed', 'refunded'])->default('pending');
          $table->dateTime('payment_date');
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm payments table is created.

- [ ] 17. **Create tickets table migration**
      Create migration for tickets table with QR code, ticket code, and download URL.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:migration create_tickets_table
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\migrations\YYYY_MM_DD_HHMMSS_create_tickets_table.php`
      
      **Migration Content**:
      ```php
      Schema::create('tickets', function (Blueprint $table) {
          $table->id();
          $table->foreignId('booking_id')->constrained('bookings')->onDelete('cascade');
          $table->text('qr_code');
          $table->string('ticket_code', 50)->unique();
          $table->string('download_url', 255)->nullable();
          $table->dateTime('issued_date');
          $table->timestamps();
      });
      ```
      
      **Verify**: 
      Run `php artisan migrate` and confirm tickets table is created.

- [ ] 18. **Create Eloquent Model: User with relationships**
      Update the default User model to include relationships and role checks.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\app\Models\User.php`
      
      **Changes**: Add to User model:
      ```php
      protected $fillable = ['name', 'email', 'phone', 'password', 'role'];
      
      public function bookings() {
          return $this->hasMany(Booking::class);
      }
      
      public function isAdmin() {
          return $this->role === 'admin';
      }
      
      public function isCustomer() {
          return $this->role === 'customer';
      }
      ```
      
      **Verify**: 
      Run `php artisan tinker` and execute `User::factory()->create()` to confirm model works.

- [ ] 19. **Create Eloquent Models: Stadium, Event, Seat**
      Generate models for Stadium, Event, and Seat with relationships.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:model Stadium
      php artisan make:model Event
      php artisan make:model Seat
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Models\Stadium.php`
      - `d:\ticket stadium online\backend\app\Models\Event.php`
      - `d:\ticket stadium online\backend\app\Models\Seat.php`
      
      **Stadium Model**:
      ```php
      protected $fillable = ['stadium_name', 'location', 'capacity', 'description'];
      
      public function events() {
          return $this->hasMany(Event::class);
      }
      
      public function seats() {
          return $this->hasMany(Seat::class);
      }
      ```
      
      **Event Model**:
      ```php
      protected $fillable = ['stadium_id', 'event_name', 'description', 'event_date', 'start_time', 'end_time', 'ticket_price', 'status', 'event_image'];
      
      public function stadium() {
          return $this->belongsTo(Stadium::class);
      }
      
      public function bookings() {
          return $this->hasMany(Booking::class);
      }
      ```
      
      **Seat Model**:
      ```php
      protected $fillable = ['stadium_id', 'seat_number', 'section', 'seat_type', 'status'];
      
      public function stadium() {
          return $this->belongsTo(Stadium::class);
      }
      
      public function bookingDetails() {
          return $this->hasMany(BookingDetail::class);
      }
      ```
      
      **Verify**: 
      Run `php artisan tinker` and test relationships: `Stadium::first()->events`.

- [ ] 20. **Create Eloquent Models: Booking, BookingDetail, Payment, Ticket**
      Generate models for Booking, BookingDetail, Payment, and Ticket with relationships.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:model Booking
      php artisan make:model BookingDetail
      php artisan make:model Payment
      php artisan make:model Ticket
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Models\Booking.php`
      - `d:\ticket stadium online\backend\app\Models\BookingDetail.php`
      - `d:\ticket stadium online\backend\app\Models\Payment.php`
      - `d:\ticket stadium online\backend\app\Models\Ticket.php`
      
      **Booking Model**:
      ```php
      protected $fillable = ['user_id', 'event_id', 'booking_date', 'total_amount', 'booking_status'];
      
      public function user() {
          return $this->belongsTo(User::class);
      }
      
      public function event() {
          return $this->belongsTo(Event::class);
      }
      
      public function bookingDetails() {
          return $this->hasMany(BookingDetail::class);
      }
      
      public function payment() {
          return $this->hasOne(Payment::class);
      }
      
      public function ticket() {
          return $this->hasOne(Ticket::class);
      }
      ```
      
      **BookingDetail Model**:
      ```php
      protected $fillable = ['booking_id', 'seat_id', 'ticket_price'];
      
      public function booking() {
          return $this->belongsTo(Booking::class);
      }
      
      public function seat() {
          return $this->belongsTo(Seat::class);
      }
      ```
      
      **Payment Model**:
      ```php
      protected $fillable = ['booking_id', 'payment_method', 'transaction_code', 'amount', 'payment_status', 'payment_date'];
      
      public function booking() {
          return $this->belongsTo(Booking::class);
      }
      ```
      
      **Ticket Model**:
      ```php
      protected $fillable = ['booking_id', 'qr_code', 'ticket_code', 'download_url', 'issued_date'];
      
      public function booking() {
          return $this->belongsTo(Booking::class);
      }
      ```
      
      **Verify**: 
      Run `php artisan tinker` and test: `Booking::first()->ticket`.

---

### Phase 3: Backend API - Authentication & Middleware

- [ ] 21. **Create AuthController for registration, login, logout**
      Implement authentication endpoints using Laravel Sanctum.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/AuthController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\AuthController.php`
      
      **Methods**:
      - `register(Request $request)` - Create new user, return token
      - `login(Request $request)` - Authenticate user, return token
      - `logout(Request $request)` - Revoke token
      - `profile(Request $request)` - Return authenticated user data
      - `updateProfile(Request $request)` - Update user profile
      
      **Verify**: 
      Use Postman to test POST `/api/auth/register` and confirm user is created and token returned.

- [ ] 22. **Create Form Request validators for authentication**
      Create validation classes for register and login requests.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:request RegisterRequest
      php artisan make:request LoginRequest
      php artisan make:request UpdateProfileRequest
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Requests\RegisterRequest.php`
      - `d:\ticket stadium online\backend\app\Http\Requests\LoginRequest.php`
      - `d:\ticket stadium online\backend\app\Http\Requests\UpdateProfileRequest.php`
      
      **RegisterRequest rules**:
      ```php
      'name' => 'required|string|max:255',
      'email' => 'required|email|unique:users,email',
      'phone' => 'nullable|string|max:20',
      'password' => 'required|string|min:8|confirmed',
      ```
      
      **LoginRequest rules**:
      ```php
      'email' => 'required|email',
      'password' => 'required|string',
      ```
      
      **Verify**: 
      Test with invalid data via Postman and confirm validation errors are returned.

- [ ] 23. **Create role-based middleware (Admin, Customer)**
      Create middleware to restrict routes by user role.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:middleware EnsureUserIsAdmin
      php artisan make:middleware EnsureUserIsCustomer
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Middleware\EnsureUserIsAdmin.php`
      - `d:\ticket stadium online\backend\app\Http\Middleware\EnsureUserIsCustomer.php`
      
      **Register in** `d:\ticket stadium online\backend\app\Http\Kernel.php`:
      ```php
      protected $middlewareAliases = [
          'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
          'customer' => \App\Http\Middleware\EnsureUserIsCustomer::class,
      ];
      ```
      
      **Verify**: 
      Add middleware to a test route and confirm 403 response for wrong role.

- [ ] 24. **Define authentication API routes**
      Set up routes for authentication endpoints.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\routes\api.php`
      
      **Routes**:
      ```php
      Route::post('/auth/register', [AuthController::class, 'register']);
      Route::post('/auth/login', [AuthController::class, 'login']);
      Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
      
      Route::middleware('auth:sanctum')->group(function () {
          Route::post('/auth/logout', [AuthController::class, 'logout']);
          Route::get('/auth/profile', [AuthController::class, 'profile']);
          Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
      });
      ```
      
      **Verify**: 
      Run `php artisan route:list` and confirm all auth routes are registered.

---

### Phase 4: Backend API - Stadium & Event Management

- [ ] 25. **Create StadiumController with CRUD operations**
      Implement stadium management endpoints for admin.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/StadiumController --resource
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\StadiumController.php`
      
      **Methods**:
      - `index()` - List all stadiums
      - `store(Request $request)` - Create stadium (admin only)
      - `show($id)` - Get stadium details with seats
      - `update(Request $request, $id)` - Update stadium (admin only)
      - `destroy($id)` - Delete stadium (admin only)
      
      **Verify**: 
      Use Postman to test POST `/api/stadiums` with admin token and confirm stadium is created.

- [ ] 26. **Create EventController with CRUD and filtering**
      Implement event management endpoints with search, filter by status/stadium, pagination.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/EventController --resource
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\EventController.php`
      
      **Methods**:
      - `index(Request $request)` - List events with filters (status, stadium, search, pagination)
      - `store(Request $request)` - Create event (admin only)
      - `show($id)` - Get event details with stadium and available seats count
      - `update(Request $request, $id)` - Update event (admin only)
      - `destroy($id)` - Delete event (admin only)
      - `featured()` - Get featured/upcoming events for homepage
      
      **Verify**: 
      Test GET `/api/events?status=upcoming&search=football` and confirm filtering works.

- [ ] 27. **Create SeatController for seat management and availability**
      Implement seat generation, listing, and availability checking.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/SeatController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\SeatController.php`
      
      **Methods**:
      - `index($stadiumId)` - List all seats for a stadium
      - `generateSeats(Request $request, $stadiumId)` - Auto-generate seats (admin only)
      - `availableSeatsForEvent($eventId)` - Get available seats for specific event
      - `update(Request $request, $id)` - Update seat status (admin only)
      
      **Verify**: 
      Test POST `/api/stadiums/{id}/seats/generate` and confirm seats are created in database.

- [ ] 28. **Define Stadium, Event, and Seat API routes**
      Set up routes for stadium, event, and seat management.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\routes\api.php`
      
      **Routes**:
      ```php
      Route::get('/stadiums', [StadiumController::class, 'index']);
      Route::get('/stadiums/{id}', [StadiumController::class, 'show']);
      
      Route::get('/events', [EventController::class, 'index']);
      Route::get('/events/featured', [EventController::class, 'featured']);
      Route::get('/events/{id}', [EventController::class, 'show']);
      
      Route::get('/events/{eventId}/seats', [SeatController::class, 'availableSeatsForEvent']);
      
      Route::middleware(['auth:sanctum', 'admin'])->group(function () {
          Route::post('/stadiums', [StadiumController::class, 'store']);
          Route::put('/stadiums/{id}', [StadiumController::class, 'update']);
          Route::delete('/stadiums/{id}', [StadiumController::class, 'destroy']);
          
          Route::post('/events', [EventController::class, 'store']);
          Route::put('/events/{id}', [EventController::class, 'update']);
          Route::delete('/events/{id}', [EventController::class, 'destroy']);
          
          Route::post('/stadiums/{stadiumId}/seats/generate', [SeatController::class, 'generateSeats']);
          Route::put('/seats/{id}', [SeatController::class, 'update']);
      });
      ```
      
      **Verify**: 
      Run `php artisan route:list --path=api/stadiums` and confirm routes exist.

---

### Phase 5: Backend API - Booking, Payment & Ticket System

- [ ] 29. **Create BookingController with booking flow**
      Implement booking creation, confirmation, and management.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/BookingController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\BookingController.php`
      
      **Methods**:
      - `store(Request $request)` - Create booking (reserve seats, calculate total)
      - `index(Request $request)` - Get user's bookings (customer) or all bookings (admin)
      - `show($id)` - Get booking details with seats and payment
      - `cancel($id)` - Cancel booking
      - `confirm($id)` - Confirm booking (admin only)
      
      **Logic**: Validate seat availability, lock seats (status = reserved), create booking + booking_details in transaction.
      
      **Verify**: 
      Test POST `/api/bookings` with seat_ids array and confirm seats are reserved.

- [ ] 30. **Create PaymentController for payment simulation**
      Implement payment processing with KHQR, ABA Pay, Wing simulation.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/PaymentController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\PaymentController.php`
      
      **Methods**:
      - `initiatePayment(Request $request, $bookingId)` - Start payment process, generate transaction code
      - `confirmPayment(Request $request, $bookingId)` - Simulate payment success, update booking status to confirmed, update seat status to booked
      - `getPaymentStatus($bookingId)` - Check payment status
      
      **Logic**: Generate unique transaction_code, create Payment record, on confirmation trigger ticket generation.
      
      **Verify**: 
      Test POST `/api/bookings/{id}/payment` and confirm payment record is created.

- [ ] 31. **Create TicketController with QR code and PDF generation**
      Implement ticket generation with QR code and PDF download.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/TicketController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\TicketController.php`
      
      **Methods**:
      - `generateTicket($bookingId)` - Generate ticket with QR code (called after payment confirmation)
      - `show($bookingId)` - Get ticket details
      - `download($bookingId)` - Generate and download PDF ticket
      
      **Logic**: Use SimpleSoftwareIO QR code to generate QR with booking/ticket info, use DomPDF to create ticket PDF with event details, seat numbers, QR code.
      
      **Verify**: 
      Test GET `/api/tickets/{bookingId}/download` and confirm PDF is generated.

- [ ] 32. **Define Booking, Payment, and Ticket API routes**
      Set up routes for booking, payment, and ticket operations.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\routes\api.php`
      
      **Routes**:
      ```php
      Route::middleware('auth:sanctum')->group(function () {
          Route::post('/bookings', [BookingController::class, 'store']);
          Route::get('/bookings', [BookingController::class, 'index']);
          Route::get('/bookings/{id}', [BookingController::class, 'show']);
          Route::post('/bookings/{id}/cancel', [BookingController::class, 'cancel']);
          
          Route::post('/bookings/{bookingId}/payment', [PaymentController::class, 'initiatePayment']);
          Route::post('/bookings/{bookingId}/payment/confirm', [PaymentController::class, 'confirmPayment']);
          Route::get('/bookings/{bookingId}/payment/status', [PaymentController::class, 'getPaymentStatus']);
          
          Route::get('/tickets/{bookingId}', [TicketController::class, 'show']);
          Route::get('/tickets/{bookingId}/download', [TicketController::class, 'download']);
      });
      
      Route::middleware(['auth:sanctum', 'admin'])->group(function () {
          Route::post('/bookings/{id}/confirm', [BookingController::class, 'confirm']);
      });
      ```
      
      **Verify**: 
      Run `php artisan route:list --path=api/bookings` and confirm all routes exist.

---

### Phase 6: Backend API - Admin Dashboard & Analytics

- [ ] 33. **Create AdminController for dashboard statistics**
      Implement admin dashboard endpoints with stats and analytics.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:controller Api/AdminController
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\app\Http\Controllers\Api\AdminController.php`
      
      **Methods**:
      - `dashboard()` - Get overview stats (total users, events, bookings, revenue)
      - `revenueStats(Request $request)` - Get daily/monthly revenue data for charts
      - `eventPerformance()` - Get sales per event
      - `userManagement()` - List all users with pagination
      - `updateUser(Request $request, $id)` - Edit user or block user
      - `exportReport(Request $request)` - Generate PDF report
      
      **Verify**: 
      Test GET `/api/admin/dashboard` with admin token and confirm stats are returned.

- [ ] 34. **Define Admin API routes**
      Set up admin-only routes for dashboard and management.
      
      **Files Modified**:
      - `d:\ticket stadium online\backend\routes\api.php`
      
      **Routes**:
      ```php
      Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
          Route::get('/dashboard', [AdminController::class, 'dashboard']);
          Route::get('/revenue-stats', [AdminController::class, 'revenueStats']);
          Route::get('/event-performance', [AdminController::class, 'eventPerformance']);
          Route::get('/users', [AdminController::class, 'userManagement']);
          Route::put('/users/{id}', [AdminController::class, 'updateUser']);
          Route::get('/reports/export', [AdminController::class, 'exportReport']);
      });
      ```
      
      **Verify**: 
      Run `php artisan route:list --path=api/admin` and confirm routes are protected by admin middleware.

---

### Phase 7: Backend - Database Seeders

- [ ] 35. **Create AdminUserSeeder for initial admin account**
      Seed default admin user for testing.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:seeder AdminUserSeeder
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\seeders\AdminUserSeeder.php`
      
      **Seeder Content**:
      ```php
      User::create([
          'name' => 'Admin User',
          'email' => 'admin@stadium.com',
          'phone' => '0123456789',
          'password' => Hash::make('password'),
          'role' => 'admin',
      ]);
      ```
      
      **Update DatabaseSeeder**:
      ```php
      $this->call([
          AdminUserSeeder::class,
      ]);
      ```
      
      **Verify**: 
      Run `php artisan db:seed --class=AdminUserSeeder` and confirm admin user exists in database.

- [ ] 36. **Create StadiumSeeder and EventSeeder for demo data**
      Seed sample stadiums and events for testing and demo.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan make:seeder StadiumSeeder
      php artisan make:seeder EventSeeder
      php artisan make:seeder SeatSeeder
      ```
      
      **Files Created**:
      - `d:\ticket stadium online\backend\database\seeders\StadiumSeeder.php`
      - `d:\ticket stadium online\backend\database\seeders\EventSeeder.php`
      - `d:\ticket stadium online\backend\database\seeders\SeatSeeder.php`
      
      **StadiumSeeder**: Create 3-5 stadiums with varying capacities
      **EventSeeder**: Create 8-10 upcoming events linked to stadiums
      **SeatSeeder**: Generate seats for each stadium (use same logic as generateSeats method)
      
      **Update DatabaseSeeder** to call all seeders.
      
      **Verify**: 
      Run `php artisan db:seed` and confirm stadiums, events, and seats exist in database.

---

### Phase 8: Frontend - Project Structure & Utilities

- [ ] 37. **Create frontend folder structure**
      Set up organized folder structure for React components, pages, context, utils.
      
      **Folders to Create**:
      ```
      d:\ticket stadium online\frontend\src\
        ├── components\
        │   ├── layout\
        │   ├── auth\
        │   ├── customer\
        │   ├── admin\
        │   └── shared\
        ├── pages\
        │   ├── customer\
        │   └── admin\
        ├── context\
        ├── utils\
        ├── services\
        └── assets\
      ```
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\frontend\src"
      mkdir components\layout components\auth components\customer components\admin components\shared
      mkdir pages\customer pages\admin
      mkdir context utils services assets
      ```
      
      **Verify**: 
      Run `dir /s /b "d:\ticket stadium online\frontend\src"` and confirm all folders exist.

- [ ] 38. **Create Axios instance with interceptors**
      Set up centralized Axios configuration with auth token injection and error handling.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\services\api.js`
      
      **Content**:
      ```js
      import axios from 'axios';
      
      const api = axios.create({
          baseURL: 'http://localhost:8000/api',
          withCredentials: true,
      });
      
      api.interceptors.request.use((config) => {
          const token = localStorage.getItem('token');
          if (token) {
              config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
      });
      
      api.interceptors.response.use(
          (response) => response,
          (error) => {
              if (error.response?.status === 401) {
                  localStorage.removeItem('token');
                  window.location.href = '/login';
              }
              return Promise.reject(error);
          }
      );
      
      export default api;
      ```
      
      **Verify**: 
      Import api in a component and confirm no errors.

- [ ] 39. **Create AuthContext for authentication state management**
      Implement React Context for managing auth state across the app.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\context\AuthContext.jsx`
      
      **Features**:
      - Store user data and token
      - Login, logout, register functions
      - Check if user is admin
      - Persist token to localStorage
      
      **Verify**: 
      Wrap App in AuthProvider and confirm no errors in console.

- [ ] 40. **Create BookingContext for cart/booking state**
      Implement React Context for managing selected seats and booking flow.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\context\BookingContext.jsx`
      
      **Features**:
      - Store selected event
      - Store selected seats array
      - Calculate total amount
      - Clear booking after completion
      
      **Verify**: 
      Wrap App in BookingProvider and confirm no errors.

- [ ] 41. **Create ThemeContext for dark/light mode**
      Implement theme switching with Tailwind dark mode.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\context\ThemeContext.jsx`
      
      **Features**:
      - Toggle between light and dark mode
      - Persist preference to localStorage
      - Apply 'dark' class to html element
      
      **Verify**: 
      Wrap App in ThemeProvider and toggle theme, confirm dark mode applies.

- [ ] 42. **Create utility functions and helpers**
      Create helper functions for date formatting, price formatting, status badges, etc.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\utils\helpers.js`
      
      **Functions**:
      - `formatDate(date)` - Format date for display
      - `formatPrice(price)` - Format price with currency
      - `generateTransactionCode()` - Generate random transaction code
      - `getStatusColor(status)` - Return Tailwind color class for status
      
      **Verify**: 
      Import and call functions in console, confirm they work.

---

### Phase 9: Frontend - Shared Components

- [ ] 43. **Create shared UI components: Button, Input, Card, Modal**
      Build reusable UI components with consistent styling.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\shared\Button.jsx`
      - `d:\ticket stadium online\frontend\src\components\shared\Input.jsx`
      - `d:\ticket stadium online\frontend\src\components\shared\Card.jsx`
      - `d:\ticket stadium online\frontend\src\components\shared\Modal.jsx`
      - `d:\ticket stadium online\frontend\src\components\shared\LoadingSpinner.jsx`
      
      **Features**: Tailwind-styled, support light/dark mode, props for variants (primary, secondary, danger).
      
      **Verify**: 
      Create a test page importing all components and confirm they render.

- [ ] 44. **Create ProtectedRoute component for route guards**
      Implement route protection based on authentication and role.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\shared\ProtectedRoute.jsx`
      
      **Logic**: Check if user is authenticated, check if user has required role, redirect to login or 403 if unauthorized.
      
      **Verify**: 
      Wrap a test route with ProtectedRoute and confirm redirect works.

- [ ] 45. **Create Toast notification component**
      Implement toast notifications using react-hot-toast.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\shared\Toast.jsx`
      
      **Setup**: Configure Toaster in App.jsx with styling for light/dark mode.
      
      **Verify**: 
      Trigger a test toast and confirm it appears with correct styling.

---

### Phase 10: Frontend - Layout Components

- [ ] 46. **Create Header component with navigation**
      Build main header with logo, navigation links, theme toggle, user menu.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\layout\Header.jsx`
      
      **Features**:
      - Logo and site name
      - Navigation: Home, Events, My Bookings (customer), Dashboard (admin)
      - Theme toggle button
      - User dropdown (Profile, Logout)
      - Mobile responsive hamburger menu
      
      **Verify**: 
      Start dev server and confirm header renders with all elements.

- [ ] 47. **Create Footer component**
      Build footer with site info and links.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\layout\Footer.jsx`
      
      **Content**: Copyright, social links, contact info.
      
      **Verify**: 
      Confirm footer appears at bottom of pages.

- [ ] 48. **Create CustomerLayout and AdminLayout wrappers**
      Create layout components for customer and admin sections.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\layout\CustomerLayout.jsx`
      - `d:\ticket stadium online\frontend\src\components\layout\AdminLayout.jsx`
      
      **CustomerLayout**: Header + main content + Footer
      **AdminLayout**: AdminSidebar + main content area
      
      **Verify**: 
      Wrap a test page in each layout and confirm structure is correct.

- [ ] 49. **Create AdminSidebar component**
      Build admin sidebar navigation with menu items.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\layout\AdminSidebar.jsx`
      
      **Menu Items**:
      - Dashboard
      - Stadiums
      - Events
      - Bookings
      - Users
      - Reports
      
      **Features**: Active link highlighting, collapsible on mobile, icons from lucide-react.
      
      **Verify**: 
      Navigate between admin pages and confirm active states work.

---

### Phase 11: Frontend - Authentication Pages

- [ ] 50. **Create LoginPage component**
      Build login form with email and password fields.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\LoginPage.jsx`
      
      **Features**:
      - Email and password inputs
      - Form validation
      - Call AuthContext login function
      - Redirect to dashboard/home based on role
      - Link to register and forgot password
      
      **Verify**: 
      Navigate to /login, submit form, confirm API call is made and token is stored.

- [ ] 51. **Create RegisterPage component**
      Build registration form for new users.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\RegisterPage.jsx`
      
      **Features**:
      - Name, email, phone, password, confirm password inputs
      - Form validation
      - Call auth API register endpoint
      - Auto-login after registration
      - Link to login page
      
      **Verify**: 
      Navigate to /register, submit form, confirm user is created and logged in.

- [ ] 52. **Create ForgotPasswordPage component**
      Build forgot password form (basic UI, email only).
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\ForgotPasswordPage.jsx`
      
      **Features**: Email input, submit button, success message. Note: Full password reset requires email setup (out of scope, just UI).
      
      **Verify**: 
      Navigate to /forgot-password and confirm form renders.

- [ ] 53. **Create ProfilePage component**
      Build user profile view and edit form.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\ProfilePage.jsx`
      
      **Features**:
      - Display user info
      - Edit form for name, phone
      - Update profile API call
      - Show success toast on save
      
      **Verify**: 
      Navigate to /profile, edit name, submit, confirm API call updates user.

---

### Phase 12: Frontend - Customer Pages (Home & Events)

- [ ] 54. **Create HomePage component**
      Build landing page with featured events, search, and categories.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\HomePage.jsx`
      
      **Features**:
      - Hero banner with search bar
      - Featured/upcoming events grid
      - Event cards with image, name, date, price
      - Click card to navigate to event detail
      - Responsive grid layout
      
      **Verify**: 
      Navigate to /, confirm events load from API and display correctly.

- [ ] 55. **Create EventListPage component**
      Build events listing page with filters and search.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\EventListPage.jsx`
      
      **Features**:
      - List all events with pagination
      - Filter by status (upcoming, ongoing, completed)
      - Filter by stadium
      - Search by event name
      - Sort options (date, price)
      
      **Verify**: 
      Navigate to /events, apply filters, confirm API calls include query params.

- [ ] 56. **Create EventDetailPage component**
      Build event detail page showing full event info and seat selection button.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\EventDetailPage.jsx`
      
      **Features**:
      - Display event image, name, description
      - Show stadium info
      - Display date, time, price
      - Show available seats count
      - "Book Tickets" button navigates to seat selection
      
      **Verify**: 
      Navigate to /events/:id, confirm event details load from API.

---

### Phase 13: Frontend - Seat Selection & Booking Flow

- [ ] 57. **Create SeatMap component (interactive seat selection)**
      Build interactive seat map with color-coded seats.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\customer\SeatMap.jsx`
      
      **Features**:
      - Grid layout of seats by section
      - Color coding: green (available), red (booked), yellow (selected)
      - Click to select/deselect seat
      - VIP and Regular sections
      - Display seat number on hover
      - Real-time validation (prevent selecting booked seats)
      
      **Verify**: 
      Render SeatMap with test data, click seats, confirm selection state updates.

- [ ] 58. **Create SeatSelectionPage component**
      Build page for selecting seats for an event.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\SeatSelectionPage.jsx`
      
      **Features**:
      - Fetch available seats for event
      - Render SeatMap component
      - Show selected seats list and total price
      - "Proceed to Checkout" button
      - Store selected seats in BookingContext
      
      **Verify**: 
      Navigate to /events/:id/seats, select seats, confirm they appear in booking context.

- [ ] 59. **Create CheckoutPage component**
      Build checkout page with booking summary.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\CheckoutPage.jsx`
      
      **Features**:
      - Display event details
      - List selected seats with individual prices
      - Show total amount
      - User info display
      - "Proceed to Payment" button creates booking via API
      - On success, navigate to payment page
      
      **Verify**: 
      Navigate to /checkout, confirm booking summary displays, click proceed and confirm booking API is called.

- [ ] 60. **Create PaymentPage component with payment method simulation**
      Build payment page with KHQR, ABA Pay, Wing, Credit Card options.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\PaymentPage.jsx`
      - `d:\ticket stadium online\frontend\src\components\customer\PaymentSimulator.jsx`
      
      **Features**:
      - Show booking summary
      - Payment method selection (radio buttons)
      - PaymentSimulator component: Shows mock QR code for KHQR/ABA/Wing, card input for Credit Card
      - "Confirm Payment" button calls payment API
      - On success, navigate to ticket page
      
      **Verify**: 
      Navigate to /payment/:bookingId, select payment method, confirm, verify payment API is called.

---

### Phase 14: Frontend - Ticket & Booking History

- [ ] 61. **Create QRCodeDisplay component**
      Build component to display ticket QR code.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\customer\QRCodeDisplay.jsx`
      
      **Features**: Use qrcode.react library to render QR code from ticket data.
      
      **Verify**: 
      Render component with test data and confirm QR code displays.

- [ ] 62. **Create TicketPage component (E-Ticket view)**
      Build ticket display page with QR code and download option.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\TicketPage.jsx`
      
      **Features**:
      - Display event name, date, time, stadium
      - List booked seats
      - Show QRCodeDisplay
      - "Download PDF" button calls ticket download API
      - Display ticket code
      
      **Verify**: 
      Navigate to /tickets/:bookingId, confirm ticket details load, click download and confirm PDF is generated.

- [ ] 63. **Create BookingHistoryPage component**
      Build page listing all user bookings.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\customer\BookingHistoryPage.jsx`
      
      **Features**:
      - Fetch user's bookings from API
      - Display table/cards with booking ID, event, date, status, amount
      - Status badges (confirmed, pending, cancelled)
      - "View Ticket" button for confirmed bookings
      - "Cancel" button for pending bookings
      - Pagination if needed
      
      **Verify**: 
      Navigate to /my-bookings, confirm bookings load from API, click view ticket.

---

### Phase 15: Frontend - Admin Dashboard & Analytics

- [ ] 64. **Create AdminDashboardPage component**
      Build admin dashboard with statistics and charts.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\AdminDashboardPage.jsx`
      
      **Features**:
      - Stat cards: Total Users, Events, Bookings, Revenue
      - Revenue chart (Recharts line/bar chart) - monthly data
      - Recent bookings table
      - Event performance summary
      
      **Verify**: 
      Navigate to /admin/dashboard with admin account, confirm stats load and charts render.

- [ ] 65. **Create chart components for analytics**
      Build reusable chart components using Recharts.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\components\admin\RevenueChart.jsx`
      - `d:\ticket stadium online\frontend\src\components\admin\SalesChart.jsx`
      
      **Features**: Configure Recharts LineChart and BarChart with responsive container, tooltips, legends.
      
      **Verify**: 
      Pass test data to charts and confirm they render correctly.

---

### Phase 16: Frontend - Admin Management Pages

- [ ] 66. **Create StadiumManagementPage component**
      Build page for CRUD operations on stadiums.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\StadiumManagementPage.jsx`
      
      **Features**:
      - List all stadiums in table
      - "Add Stadium" button opens modal with form
      - Edit and delete buttons for each stadium
      - Form fields: name, location, capacity, description
      
      **Verify**: 
      Navigate to /admin/stadiums, create a stadium, confirm API call succeeds.

- [ ] 67. **Create EventManagementPage component**
      Build page for CRUD operations on events.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\EventManagementPage.jsx`
      
      **Features**:
      - List all events in table
      - "Add Event" button opens modal with form
      - Edit and delete buttons for each event
      - Form fields: event_name, stadium_id (dropdown), description, event_date, start_time, end_time, ticket_price, status, event_image (file upload)
      
      **Verify**: 
      Navigate to /admin/events, create an event, confirm API call succeeds.

- [ ] 68. **Create SeatManagementPage component**
      Build page for managing seats and auto-generation.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\SeatManagementPage.jsx`
      
      **Features**:
      - Select stadium dropdown
      - "Generate Seats" button with options (sections, VIP count, Regular count)
      - List seats for selected stadium
      - Edit individual seat status
      
      **Verify**: 
      Navigate to /admin/seats, generate seats for a stadium, confirm seats appear in database.

- [ ] 69. **Create BookingManagementPage component**
      Build page for viewing and managing all bookings.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\BookingManagementPage.jsx`
      
      **Features**:
      - List all bookings with filters (status, date range)
      - Display booking ID, user, event, date, amount, status
      - "View Details" button shows booking details modal
      - "Confirm" and "Cancel" actions
      
      **Verify**: 
      Navigate to /admin/bookings, confirm bookings load, test confirm action.

- [ ] 70. **Create UserManagementPage component**
      Build page for managing users.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\UserManagementPage.jsx`
      
      **Features**:
      - List all users in table
      - Display name, email, role, registration date
      - "Edit" button opens modal to change role
      - "Block/Unblock" toggle (or status field)
      - Search by name or email
      
      **Verify**: 
      Navigate to /admin/users, confirm users load, edit a user's role.

- [ ] 71. **Create ReportsPage component**
      Build page for viewing analytics and exporting reports.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\src\pages\admin\ReportsPage.jsx`
      
      **Features**:
      - Date range selector
      - Display daily/monthly revenue stats
      - Event performance table
      - "Export PDF" button calls report export API
      
      **Verify**: 
      Navigate to /admin/reports, select date range, click export and confirm PDF downloads.

---

### Phase 17: Frontend - Routing Setup

- [ ] 72. **Set up React Router with all routes**
      Configure React Router v6 with customer and admin routes.
      
      **Files Modified**:
      - `d:\ticket stadium online\frontend\src\App.jsx`
      
      **Routes**:
      ```jsx
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        
        {/* Customer routes */}
        <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
        <Route path="/events" element={<CustomerLayout><EventListPage /></CustomerLayout>} />
        <Route path="/events/:id" element={<CustomerLayout><EventDetailPage /></CustomerLayout>} />
        
        {/* Protected customer routes */}
        <Route path="/events/:id/seats" element={<ProtectedRoute><SeatSelectionPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/payment/:bookingId" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/tickets/:bookingId" element={<ProtectedRoute><TicketPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><BookingHistoryPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        
        {/* Admin routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminLayout><AdminDashboardPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/stadiums" element={<ProtectedRoute role="admin"><AdminLayout><StadiumManagementPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute role="admin"><AdminLayout><EventManagementPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/seats" element={<ProtectedRoute role="admin"><AdminLayout><SeatManagementPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute role="admin"><AdminLayout><BookingManagementPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminLayout><UserManagementPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute role="admin"><AdminLayout><ReportsPage /></AdminLayout></ProtectedRoute>} />
      </Routes>
      ```
      
      **Verify**: 
      Navigate to different routes and confirm correct pages render.

- [ ] 73. **Wrap App with all Context Providers**
      Set up context provider hierarchy in App or main entry.
      
      **Files Modified**:
      - `d:\ticket stadium online\frontend\src\main.jsx`
      
      **Changes**:
      ```jsx
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <BookingProvider>
              <App />
              <Toaster />
            </BookingProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
      ```
      
      **Verify**: 
      Start app and confirm no context-related errors.

---

### Phase 18: Testing & Integration

- [ ] 74. **Test complete customer booking flow end-to-end**
      Manually test the full customer journey from registration to ticket download.
      
      **Test Steps**:
      1. Register new customer account
      2. Login
      3. Browse events on homepage
      4. View event details
      5. Select seats
      6. Proceed to checkout
      7. Complete payment
      8. View and download ticket
      9. Check booking history
      
      **Verify**: 
      Complete entire flow without errors, confirm ticket PDF downloads with correct QR code.

- [ ] 75. **Test complete admin workflow end-to-end**
      Manually test all admin features.
      
      **Test Steps**:
      1. Login as admin (admin@stadium.com / password)
      2. View dashboard stats
      3. Create new stadium
      4. Generate seats for stadium
      5. Create new event
      6. View bookings
      7. Confirm a booking
      8. View user list
      9. Export report
      
      **Verify**: 
      All admin operations complete successfully, dashboard shows updated stats.

- [ ] 76. **Test responsive design on mobile and tablet**
      Verify UI works on different screen sizes.
      
      **Test**:
      - Open dev tools responsive mode
      - Test on mobile (375px), tablet (768px), desktop (1920px)
      - Check header hamburger menu on mobile
      - Check seat map scrolls on mobile
      - Check admin sidebar collapses on mobile
      
      **Verify**: 
      All layouts are usable on mobile and tablet screens.

- [ ] 77. **Test dark mode theme switching**
      Verify dark mode works across all pages.
      
      **Test**:
      - Toggle dark mode from header
      - Navigate through customer pages
      - Navigate through admin pages
      - Check colors and contrast
      
      **Verify**: 
      Dark mode applies correctly to all components, no readability issues.

- [ ] 78. **Test authentication and authorization**
      Verify route protection and role-based access control.
      
      **Test**:
      - Try accessing /admin/dashboard without login → redirects to login
      - Login as customer, try accessing admin routes → shows 403 or redirects
      - Login as admin, access admin routes → succeeds
      - Logout and confirm token is cleared
      
      **Verify**: 
      All protected routes enforce authentication, role checks work correctly.

- [ ] 79. **Test data validation and error handling**
      Verify form validation and API error handling.
      
      **Test**:
      - Submit login with invalid credentials → shows error message
      - Submit registration with mismatched passwords → shows validation error
      - Try booking seats that are already booked → shows error
      - Submit event form with missing required fields → shows validation errors
      
      **Verify**: 
      All validation errors display correctly, API errors show user-friendly messages.

- [ ] 80. **Seed database with demo data for presentation**
      Run all seeders to populate database with realistic demo data.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\backend"
      php artisan migrate:fresh --seed
      ```
      
      **Verify**: 
      Check database has multiple stadiums, events, seats, and admin user exists.

---

### Phase 19: Documentation & Deployment Preparation

- [ ] 81. **Create main project README**
      Write comprehensive README for the project root.
      
      **Files Created**:
      - `d:\ticket stadium online\README.md`
      
      **Content**:
      - Project overview and features
      - Technology stack
      - Prerequisites (PHP, Composer, Node.js, XAMPP)
      - Setup instructions (both backend and frontend)
      - Default admin credentials
      - Screenshots or demo video link (optional)
      
      **Verify**: 
      Review README and confirm all setup steps are clear.

- [ ] 82. **Create backend README with setup instructions**
      Write detailed backend setup guide.
      
      **Files Created**:
      - `d:\ticket stadium online\backend\README.md`
      
      **Content**:
      - Installation steps
      - Environment configuration
      - Database setup
      - Running migrations and seeders
      - Starting development server
      - API endpoints documentation (or link to Postman collection)
      
      **Verify**: 
      Follow README on a fresh setup and confirm it works.

- [ ] 83. **Create frontend README with setup instructions**
      Write detailed frontend setup guide.
      
      **Files Created**:
      - `d:\ticket stadium online\frontend\README.md`
      
      **Content**:
      - Installation steps
      - Environment variables (if any)
      - Starting development server
      - Building for production
      - Project structure overview
      
      **Verify**: 
      Follow README on a fresh setup and confirm it works.

- [ ] 84. **Create .env.example files for both backend and frontend**
      Provide example environment files.
      
      **Files Created**:
      - `d:\ticket stadium online\backend\.env.example`
      - `d:\ticket stadium online\frontend\.env.example` (if needed)
      
      **Content**: Copy from .env but remove sensitive values, add comments explaining each variable.
      
      **Verify**: 
      Copy .env.example to .env and confirm app works after filling in values.

- [ ] 85. **Add .gitignore files to protect sensitive data**
      Ensure .gitignore files exist and are properly configured.
      
      **Files to Check**:
      - `d:\ticket stadium online\backend\.gitignore` (should ignore .env, /vendor, /storage, /public/storage)
      - `d:\ticket stadium online\frontend\.gitignore` (should ignore node_modules, dist, .env.local)
      
      **Verify**: 
      Run `git status` and confirm .env and dependencies are not tracked.

- [ ] 86. **Test production build of frontend**
      Build frontend for production and verify no errors.
      
      **Commands**:
      ```cmd
      cd "d:\ticket stadium online\frontend"
      npm run build
      ```
      
      **Verify**: 
      Build completes successfully, dist folder is created with optimized assets.

- [ ] 87. **Final cleanup and code review**
      Review code for console.logs, unused imports, commented code, TODOs.
      
      **Tasks**:
      - Remove console.log statements from production code
      - Remove unused imports and variables
      - Clean up commented-out code
      - Ensure consistent code formatting
      - Check for any TODO comments and resolve or document
      
      **Verify**: 
      Run linter if available, manually review key files.

---

## Implementation Notes

### Windows/XAMPP Environment Specifics

1. **XAMPP MySQL Setup**:
   - Start Apache and MySQL from XAMPP Control Panel
   - Create database via phpMyAdmin (http://localhost/phpmyadmin)
   - Default MySQL credentials: username `root`, password empty

2. **PHP Path**:
   - Ensure PHP from XAMPP is in system PATH, or use full path: `C:\xampp\php\php.exe`
   - Test with: `php --version`

3. **Composer Installation**:
   - Download from https://getcomposer.org/download/
   - During installation, point to XAMPP's PHP executable

4. **Laravel Development Server**:
   - Run from backend folder: `php artisan serve`
   - Runs on http://localhost:8000 by default

5. **File Permissions**:
   - Ensure storage and bootstrap/cache directories are writable
   - May need to run: `chmod -R 775 storage bootstrap/cache` (on Windows, usually not an issue)

6. **Image Uploads**:
   - Create storage symlink: `php artisan storage:link`
   - Uploaded event images will be in `backend/storage/app/public/events/`

### Known Issues & Considerations

1. **CORS**: If getting CORS errors, double-check `config/cors.php` and `config/sanctum.php` settings match frontend URL.

2. **Database Charset**: Ensure database uses `utf8mb4_unicode_ci` collation for proper international character support.

3. **QR Code Storage**: QR codes are generated as base64 strings stored in database. For production, consider storing as files.

4. **Payment Simulation**: This is demo-only. Real payment integration requires payment gateway SDK and merchant accounts.

5. **Email**: Forgot password functionality requires email configuration (SMTP). Use Mailtrap for development.

6. **Seat Locking**: Current implementation reserves seats on booking creation. For production, implement proper seat locking with expiration (Redis recommended).

7. **PDF Generation**: DomPDF has limitations with complex layouts. Test PDF ticket generation thoroughly.

8. **Real-time Updates**: Seat availability doesn't update in real-time. Consider implementing WebSockets (Laravel Echo + Pusher) for live updates.

### Deployment Checklist (Not Implemented)

For future deployment to production:
- [ ] Configure production database
- [ ] Set up proper file storage (AWS S3 or similar)
- [ ] Configure production mail service
- [ ] Set up proper payment gateway integration
- [ ] Implement proper logging and monitoring
- [ ] Add rate limiting to API endpoints
- [ ] Set up automated backups
- [ ] Configure SSL certificates
- [ ] Optimize database queries and add indexes
- [ ] Implement caching (Redis)
- [ ] Set up CI/CD pipeline
- [ ] Configure production environment variables
- [ ] Build and deploy frontend to CDN or static hosting

---

## Execution Summary

This plan provides a complete, step-by-step implementation guide for building a full-stack Stadium Ticket Online Booking System. The steps are ordered by dependency and grouped into logical phases:

1. **Phases 1-2**: Infrastructure setup and database
2. **Phases 3-7**: Complete backend API with authentication, CRUD operations, booking flow, and seeders
3. **Phases 8-11**: Frontend foundation (structure, utilities, contexts, shared components, layouts)
4. **Phases 12-14**: Customer-facing pages (events, booking flow, tickets)
5. **Phases 15-16**: Admin dashboard and management pages
6. **Phase 17**: Routing and final integration
7. **Phase 18**: Testing
8. **Phase 19**: Documentation

Each step specifies:
- Exact commands to run (Windows cmd syntax)
- Files to create or modify with actual paths
- What to implement (methods, features, logic)
- How to verify the step worked

The coder can follow this plan sequentially, verifying each step before moving to the next, to build a complete, functional stadium ticket booking platform.
