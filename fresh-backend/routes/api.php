<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\StadiumController;
use App\Http\Controllers\Api\SeatController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\StadiumController as AdminStadiumController;
use App\Http\Controllers\Api\Admin\EventController as AdminEventController;
use App\Http\Controllers\Api\Admin\SeatController as AdminSeatController;
use App\Http\Controllers\Api\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Admin\ReportController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);

Route::get('/events', [EventController::class, 'index'])->middleware('throttle:1000,1'); // 1000 requests per minute
Route::get('/events/{id}', [EventController::class, 'show'])->middleware('throttle:1000,1');
Route::get('/events/{id}/available-seats', [EventController::class, 'getAvailableSeats'])->middleware('throttle:1000,1');

Route::get('/stadiums', [StadiumController::class, 'index'])->middleware('throttle:1000,1');
Route::get('/stadiums/{id}', [StadiumController::class, 'show'])->middleware('throttle:1000,1');

Route::get('/stadiums/{stadiumId}/seats', [SeatController::class, 'index']);
Route::post('/seats/check-availability', [SeatController::class, 'checkAvailability']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/user', [AuthController::class, 'user']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    
    // Bookings
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::get('/bookings/{id}', [BookingController::class, 'show']);
    Route::put('/bookings/{id}/cancel', [BookingController::class, 'cancel']);
    
    // Payments
    Route::post('/payments/process', [PaymentController::class, 'process']);
    Route::get('/payments/{id}/status', [PaymentController::class, 'checkStatus']);
    
    // Tickets
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/tickets/{bookingId}', [TicketController::class, 'show']);
    Route::get('/tickets/{bookingId}/download', [TicketController::class, 'download']);
});

// Admin routes
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    
    // Stadium Management
    Route::get('/stadiums', [AdminStadiumController::class, 'index']);
    Route::post('/stadiums', [AdminStadiumController::class, 'store']);
    Route::get('/stadiums/{id}', [AdminStadiumController::class, 'show']);
    Route::put('/stadiums/{id}', [AdminStadiumController::class, 'update']);
    Route::delete('/stadiums/{id}', [AdminStadiumController::class, 'destroy']);
    Route::post('/stadiums/{stadiumId}/generate-seats', [AdminSeatController::class, 'generateSeats']);
    
    // Event Management
    Route::get('/events', [AdminEventController::class, 'index']);
    Route::post('/events', [AdminEventController::class, 'store']);
    Route::get('/events/{id}', [AdminEventController::class, 'show']);
    Route::put('/events/{id}', [AdminEventController::class, 'update']);
    Route::delete('/events/{id}', [AdminEventController::class, 'destroy']);
    Route::put('/events/{id}/status', [AdminEventController::class, 'updateStatus']);
    
    // Seat Management
    Route::get('/seats', [AdminSeatController::class, 'index']);
    Route::post('/seats/generate', [AdminSeatController::class, 'generateSeats']);
    Route::put('/seats/{id}/status', [AdminSeatController::class, 'updateStatus']);
    Route::delete('/seats/{id}', [AdminSeatController::class, 'destroy']);
    
    // Booking Management
    Route::get('/bookings', [AdminBookingController::class, 'index']);
    Route::get('/bookings/{id}', [AdminBookingController::class, 'show']);
    Route::put('/bookings/{id}/status', [AdminBookingController::class, 'updateStatus']);
    Route::post('/bookings/{id}/refund', [AdminBookingController::class, 'refund']);
    
    // User Management
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::get('/users/{id}', [AdminUserController::class, 'show']);
    Route::put('/users/{id}', [AdminUserController::class, 'update']);
    Route::put('/users/{id}/toggle-block', [AdminUserController::class, 'toggleBlock']);
    
    // Reports
    Route::get('/reports/daily', [ReportController::class, 'daily']);
    Route::get('/reports/monthly', [ReportController::class, 'monthly']);
    Route::get('/reports/events', [ReportController::class, 'eventPerformance']);
    Route::get('/reports/export', [ReportController::class, 'export']);
});
