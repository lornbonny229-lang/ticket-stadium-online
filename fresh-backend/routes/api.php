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
use App\Http\Controllers\Api\HeroBannerController;
use App\Http\Controllers\Api\PromotionalOfferController;
use App\Http\Controllers\Api\Admin\HeroBannerController as AdminHeroBannerController;
use App\Http\Controllers\Api\Admin\PromotionalOfferController as AdminPromotionalOfferController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\Admin\PaymentSettingsController;

use App\Http\Controllers\Api\ContactController;

// Contact messages (public submit)
Route::post('/contact', [ContactController::class, 'store']);

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/google', [AuthController::class, 'googleAuth']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/verify-reset-code', [AuthController::class, 'verifyResetCode']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

// Public Homepage Content
Route::get('/hero-banners', [HeroBannerController::class, 'index']);
Route::get('/promotional-offers', [PromotionalOfferController::class, 'index']);

// New Homepage CMS Content
Route::get('/homepage/sections', [\App\Http\Controllers\Api\HomepageContentController::class, 'getSections']);
Route::get('/homepage/sections/{key}', [\App\Http\Controllers\Api\HomepageContentController::class, 'getSectionByKey']);
Route::get('/homepage/items/{type}', [\App\Http\Controllers\Api\HomepageContentController::class, 'getItemsByType']);
Route::get('/homepage/content', [\App\Http\Controllers\Api\HomepageContentController::class, 'getAllContent']);

// Site Settings (Public)
Route::get('/settings', [\App\Http\Controllers\Api\SiteSettingPublicController::class, 'getSettings']);
Route::get('/settings/{key}', [\App\Http\Controllers\Api\SiteSettingPublicController::class, 'getSetting']);

Route::get('/events', [EventController::class, 'index'])->middleware('throttle:1000,1'); // 1000 requests per minute
Route::get('/events/{id}', [EventController::class, 'show'])->middleware('throttle:1000,1');
Route::get('/events/{id}/available-seats', [EventController::class, 'getAvailableSeats'])->middleware('throttle:1000,1');

Route::get('/stadiums', [StadiumController::class, 'index'])->middleware('throttle:1000,1');
Route::get('/stadiums/{id}', [StadiumController::class, 'show'])->middleware('throttle:1000,1');

Route::get('/stadiums/{stadiumId}/seats', [SeatController::class, 'index']);
Route::post('/seats/check-availability', [SeatController::class, 'checkAvailability']);

// Public PDF View (handles its own authentication)
Route::get('/tickets/{bookingId}/download-pdf', [TicketController::class, 'downloadPdf']);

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
    Route::post('/payments/generate-qr', [PaymentController::class, 'generateQr']);
    Route::get('/payments/{bookingId}/qr-status', [PaymentController::class, 'checkQrStatus']);
    
    // Invoices
    Route::get('/invoices/{bookingId}', [InvoiceController::class, 'index']);
    Route::get('/invoices/{bookingId}/pdf', [InvoiceController::class, 'downloadPdf']);
    
    // Tickets
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/tickets/{bookingId}', [TicketController::class, 'show']);
    Route::get('/tickets/booking/{bookingId}', [TicketController::class, 'show']);
    Route::get('/tickets/{bookingId}/view-pdf', [TicketController::class, 'viewPdf']);
    Route::post('/tickets/verify', [TicketController::class, 'verify']);
    Route::get('/tickets/code/{ticketCode}', [TicketController::class, 'getByCode']);
    Route::post('/tickets/{bookingId}/resend', [TicketController::class, 'resendEmail']);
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
    Route::get('/reports/event', [ReportController::class, 'eventPerformance']);
    Route::get('/reports/export', [ReportController::class, 'export']);
    
    // Homepage Content Management
    Route::get('/hero-banners', [AdminHeroBannerController::class, 'index']);
    Route::post('/hero-banners', [AdminHeroBannerController::class, 'store']);
    Route::get('/hero-banners/{id}', [AdminHeroBannerController::class, 'show']);
    Route::post('/hero-banners/{id}', [AdminHeroBannerController::class, 'update']);
    Route::delete('/hero-banners/{id}', [AdminHeroBannerController::class, 'destroy']);
    Route::put('/hero-banners/{id}/toggle-active', [AdminHeroBannerController::class, 'toggleActive']);
    
    Route::get('/promotional-offers', [AdminPromotionalOfferController::class, 'index']);
    Route::post('/promotional-offers', [AdminPromotionalOfferController::class, 'store']);
    Route::get('/promotional-offers/{id}', [AdminPromotionalOfferController::class, 'show']);
    Route::post('/promotional-offers/{id}', [AdminPromotionalOfferController::class, 'update']);
    Route::delete('/promotional-offers/{id}', [AdminPromotionalOfferController::class, 'destroy']);
    Route::put('/promotional-offers/{id}/toggle-active', [AdminPromotionalOfferController::class, 'toggleActive']);
    
    // New Homepage CMS Management
    Route::get('/homepage/sections', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'index']);
    Route::post('/homepage/sections', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'store']);
    Route::get('/homepage/sections/{id}', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'show']);
    Route::post('/homepage/sections/{id}', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'update']);
    Route::delete('/homepage/sections/{id}', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'destroy']);
    Route::put('/homepage/sections/{id}/toggle-active', [\App\Http\Controllers\Api\Admin\HomepageSectionController::class, 'toggleActive']);
    
    Route::get('/homepage/items', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'index']);
    Route::post('/homepage/items', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'store']);
    Route::get('/homepage/items/{id}', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'show']);
    Route::post('/homepage/items/{id}', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'update']);
    Route::delete('/homepage/items/{id}', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'destroy']);
    Route::put('/homepage/items/{id}/toggle-active', [\App\Http\Controllers\Api\Admin\HomepageItemController::class, 'toggleActive']);
    
    // Site Settings Management
    Route::get('/settings', [\App\Http\Controllers\Api\Admin\SiteSettingController::class, 'index']);
    Route::get('/settings/{key}', [\App\Http\Controllers\Api\Admin\SiteSettingController::class, 'show']);
    Route::put('/settings/{key}', [\App\Http\Controllers\Api\Admin\SiteSettingController::class, 'update']);
    Route::post('/settings/bulk-update', [\App\Http\Controllers\Api\Admin\SiteSettingController::class, 'bulkUpdate']);

    // Contact Messages
    Route::get('/contact-messages', [ContactController::class, 'index']);
    Route::put('/contact-messages/{id}/read', [ContactController::class, 'markRead']);
    Route::delete('/contact-messages/{id}', [ContactController::class, 'destroy']);

    // Payment Settings (Bakong / Telegram)
    Route::get('/payment-settings', [PaymentSettingsController::class, 'index']);
    Route::post('/payment-settings', [PaymentSettingsController::class, 'update']);
});
