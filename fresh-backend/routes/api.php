<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\StadiumController;
use App\Http\Controllers\Api\SeatController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\HeroBannerController;
use App\Http\Controllers\Api\PromotionalOfferController;
use App\Http\Controllers\Api\HomepageContentController;
use App\Http\Controllers\Api\SiteSettingPublicController;

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\StadiumController as AdminStadiumController;
use App\Http\Controllers\Api\Admin\EventController as AdminEventController;
use App\Http\Controllers\Api\Admin\SeatController as AdminSeatController;
use App\Http\Controllers\Api\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\HeroBannerController as AdminHeroBannerController;
use App\Http\Controllers\Api\Admin\PromotionalOfferController as AdminPromotionalOfferController;
use App\Http\Controllers\Api\Admin\HomepageSectionController;
use App\Http\Controllers\Api\Admin\HomepageItemController;
use App\Http\Controllers\Api\Admin\SiteSettingController;
use App\Http\Controllers\Api\Admin\PaymentSettingsController;
use App\Http\Controllers\Api\Admin\ExtraQrCodeController;

/*
|--------------------------------------------------------------------------
| PUBLIC API ROUTES
|--------------------------------------------------------------------------
*/

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:10,1');

Route::get('/extra-qr-codes', [
    ExtraQrCodeController::class,
    'publicIndex'
]);

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->group(function () {

    Route::post('/register', [
        AuthController::class,
        'register'
    ])->middleware('throttle:5,1');

    Route::post('/login', [
        AuthController::class,
        'login'
    ])->middleware('throttle:10,1');

    // Google login temporarily disabled.
    Route::post('/google', function () {
        return response()->json([
            'success' => false,
            'message' => 'Google login is temporarily unavailable.'
        ], 503);
    })->middleware('throttle:5,1');

    Route::post('/forgot-password', [
        AuthController::class,
        'forgotPassword'
    ])->middleware('throttle:5,1');

    Route::post('/verify-reset-code', [
        AuthController::class,
        'verifyResetCode'
    ])->middleware('throttle:10,1');

    Route::post('/reset-password', [
        AuthController::class,
        'resetPassword'
    ])->middleware('throttle:5,1');
});

/*
|--------------------------------------------------------------------------
| PUBLIC HOMEPAGE
|--------------------------------------------------------------------------
*/

Route::get('/hero-banners', [
    HeroBannerController::class,
    'index'
]);

Route::get('/promotional-offers', [
    PromotionalOfferController::class,
    'index'
]);

Route::get('/homepage/sections', [
    HomepageContentController::class,
    'getSections'
]);

Route::get('/homepage/sections/{key}', [
    HomepageContentController::class,
    'getSectionByKey'
]);

Route::get('/homepage/items/{type}', [
    HomepageContentController::class,
    'getItemsByType'
]);

Route::get('/homepage/content', [
    HomepageContentController::class,
    'getAllContent'
]);

/*
|--------------------------------------------------------------------------
| PUBLIC SETTINGS
|--------------------------------------------------------------------------
*/

Route::get('/settings', [
    SiteSettingPublicController::class,
    'getSettings'
]);

Route::get('/settings/{key}', [
    SiteSettingPublicController::class,
    'getSetting'
]);

/*
|--------------------------------------------------------------------------
| EVENTS
|--------------------------------------------------------------------------
*/

Route::get('/events', [
    EventController::class,
    'index'
])->middleware('throttle:120,1');

Route::get('/events/{id}', [
    EventController::class,
    'show'
])->middleware('throttle:120,1');

Route::get('/events/{id}/available-seats', [
    EventController::class,
    'getAvailableSeats'
])->middleware('throttle:120,1');

/*
|--------------------------------------------------------------------------
| STADIUMS
|--------------------------------------------------------------------------
*/

Route::get('/stadiums', [
    StadiumController::class,
    'index'
])->middleware('throttle:120,1');

Route::get('/stadiums/{id}', [
    StadiumController::class,
    'show'
])->middleware('throttle:120,1');

Route::get('/stadiums/{stadiumId}/seats', [
    SeatController::class,
    'index'
]);

Route::post('/seats/check-availability', [
    SeatController::class,
    'checkAvailability'
])->middleware('throttle:60,1');

/*
|--------------------------------------------------------------------------
| AUTHENTICATED CUSTOMER ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum'])->group(function () {

    /*
    | Authentication
    */

    Route::post('/auth/logout', [
        AuthController::class,
        'logout'
    ]);

    Route::get('/auth/user', [
        AuthController::class,
        'user'
    ]);

    Route::put('/auth/profile', [
        AuthController::class,
        'updateProfile'
    ]);

    /*
    | Bookings
    */

    Route::post('/bookings', [
        BookingController::class,
        'store'
    ])->middleware('throttle:10,1');

    Route::get('/bookings', [
        BookingController::class,
        'index'
    ]);

    Route::get('/bookings/{id}', [
        BookingController::class,
        'show'
    ]);

    Route::put('/bookings/{id}/cancel', [
        BookingController::class,
        'cancel'
    ]);

    /*
    |--------------------------------------------------------------------------
    | PAYMENTS - TEMPORARILY DISABLED
    |--------------------------------------------------------------------------
    */

    Route::post('/payments/process', function () {
        return response()->json([
            'success' => false,
            'message' => 'Direct payment processing is temporarily unavailable.'
        ], 503);
    })->middleware('throttle:10,1');

    Route::get('/payments/{id}/status', function () {
        return response()->json([
            'success' => false,
            'message' => 'Payment status lookup is temporarily unavailable.'
        ], 503);
    })->middleware('throttle:30,1');

    Route::post('/payments/generate-qr', function () {
        return response()->json([
            'success' => false,
            'message' => 'QR payments are temporarily unavailable.'
        ], 503);
    })->middleware('throttle:10,1');

    Route::get('/payments/{bookingId}/qr-status', function () {
        return response()->json([
            'success' => false,
            'message' => 'QR payment status is temporarily unavailable.'
        ], 503);
    })->middleware('throttle:30,1');

    /*
    | Invoices
    */

    Route::get('/invoices/{bookingId}', [
        InvoiceController::class,
        'index'
    ]);

    Route::get('/invoices/{bookingId}/pdf', [
        InvoiceController::class,
        'downloadPdf'
    ]);

    /*
    | Tickets
    */

    Route::get('/tickets', [
        TicketController::class,
        'index'
    ]);

    Route::get('/tickets/booking/{bookingId}', [
        TicketController::class,
        'show'
    ]);

    // Staff only: these return another customer's ticket and booking.
    Route::get('/tickets/code/{ticketCode}', [
        TicketController::class,
        'getByCode'
    ])->middleware('staff');

    Route::post('/tickets/verify', [
        TicketController::class,
        'verify'
    ])->middleware('staff');

    Route::get('/tickets/{bookingId}/download-pdf', [
        TicketController::class,
        'downloadPdf'
    ]);

    Route::get('/tickets/{bookingId}/view-pdf', [
        TicketController::class,
        'viewPdf'
    ]);

    Route::post('/tickets/{bookingId}/resend', [
        TicketController::class,
        'resendEmail'
    ]);

    Route::get('/tickets/{bookingId}', [
        TicketController::class,
        'show'
    ]);

    /*
    | Notifications
    */

    Route::get('/notifications', [
        NotificationController::class,
        'index'
    ]);

    Route::post('/notifications', [
        NotificationController::class,
        'store'
    ]);

    Route::put('/notifications/mark-all-read', [
        NotificationController::class,
        'markAllAsRead'
    ]);

    Route::put('/notifications/{id}/read', [
        NotificationController::class,
        'markAsRead'
    ]);
});

/*
|--------------------------------------------------------------------------
| STAFF ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'staff'])
    ->prefix('staff')
    ->group(function () {

        Route::get('/bookings', [
            AdminBookingController::class,
            'index'
        ]);

        Route::get('/bookings/{id}', [
            AdminBookingController::class,
            'show'
        ]);

        Route::put('/bookings/{id}/status', [
            AdminBookingController::class,
            'updateStatus'
        ]);

        Route::get('/payments', function (Request $request) {

            $payments = DB::table('payments')
                ->join(
                    'bookings',
                    'payments.booking_id',
                    '=',
                    'bookings.id'
                )
                ->join(
                    'users',
                    'bookings.user_id',
                    '=',
                    'users.id'
                )
                ->join(
                    'events',
                    'bookings.event_id',
                    '=',
                    'events.id'
                )
                ->select(
                    'payments.*',
                    'bookings.booking_number',
                    'bookings.booking_status',
                    'users.name as customer_name',
                    'users.email as customer_email',
                    'events.event_name'
                )
                ->orderBy('payments.created_at', 'desc')
                ->paginate(20);

            return response()->json([
                'success' => true,
                'data' => $payments
            ]);
        });

        Route::get('/stats', function (Request $request) {

            $today = now()->format('Y-m-d');

            return response()->json([
                'success' => true,
                'data' => [
                    'today_bookings' => DB::table('bookings')
                        ->whereDate('created_at', $today)
                        ->count(),

                    'total_bookings' => DB::table('bookings')
                        ->count(),

                    'confirmed' => DB::table('bookings')
                        ->where('booking_status', 'confirmed')
                        ->count(),

                    'pending' => DB::table('bookings')
                        ->where('booking_status', 'pending')
                        ->count(),

                    'today_revenue' => DB::table('payments')
                        ->whereDate('created_at', $today)
                        ->where('payment_status', 'completed')
                        ->sum('amount'),

                    'total_revenue' => DB::table('payments')
                        ->where('payment_status', 'completed')
                        ->sum('amount'),

                    'recent_bookings' => DB::table('bookings')
                        ->join(
                            'users',
                            'bookings.user_id',
                            '=',
                            'users.id'
                        )
                        ->join(
                            'events',
                            'bookings.event_id',
                            '=',
                            'events.id'
                        )
                        ->select(
                            'bookings.*',
                            'users.name as user_name',
                            'events.event_name'
                        )
                        ->orderBy('bookings.created_at', 'desc')
                        ->limit(8)
                        ->get(),
                ]
            ]);
        });

        Route::post('/verify-ticket', [
            TicketController::class,
            'verify'
        ]);
    });

/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->group(function () {

        Route::get('/dashboard/stats', [
            DashboardController::class,
            'stats'
        ]);

        /*
        | Stadium Management
        */

        Route::get('/stadiums', [
            AdminStadiumController::class,
            'index'
        ]);

        Route::post('/stadiums', [
            AdminStadiumController::class,
            'store'
        ]);

        Route::get('/stadiums/{id}', [
            AdminStadiumController::class,
            'show'
        ]);

        Route::put('/stadiums/{id}', [
            AdminStadiumController::class,
            'update'
        ]);

        Route::delete('/stadiums/{id}', [
            AdminStadiumController::class,
            'destroy'
        ]);

        Route::post('/stadiums/{stadiumId}/generate-seats', [
            AdminSeatController::class,
            'generateSeats'
        ]);

        /*
        | Event Management
        */

        Route::get('/events', [
            AdminEventController::class,
            'index'
        ]);

        Route::post('/events', [
            AdminEventController::class,
            'store'
        ]);

        Route::get('/events/{id}', [
            AdminEventController::class,
            'show'
        ]);

        Route::put('/events/{id}', [
            AdminEventController::class,
            'update'
        ]);

        Route::post('/events/{id}', [
            AdminEventController::class,
            'update'
        ]);

        Route::delete('/events/{id}', [
            AdminEventController::class,
            'destroy'
        ]);

        Route::put('/events/{id}/status', [
            AdminEventController::class,
            'updateStatus'
        ]);

        /*
        | Seat Management
        */

        Route::get('/seats', [
            AdminSeatController::class,
            'index'
        ]);

        Route::post('/seats/generate', [
            AdminSeatController::class,
            'generateSeats'
        ]);

        Route::post('/seats/bulk-update', [
            AdminSeatController::class,
            'bulkUpdate'
        ]);

        Route::put('/seats/{id}', [
            AdminSeatController::class,
            'update'
        ]);

        Route::put('/seats/{id}/status', [
            AdminSeatController::class,
            'updateStatus'
        ]);

        Route::delete('/seats/{id}', [
            AdminSeatController::class,
            'destroy'
        ]);

        /*
        | Booking Management
        */

        Route::get('/bookings', [
            AdminBookingController::class,
            'index'
        ]);

        Route::get('/bookings/{id}', [
            AdminBookingController::class,
            'show'
        ]);

        Route::put('/bookings/{id}/status', [
            AdminBookingController::class,
            'updateStatus'
        ]);

        Route::post('/bookings/{id}/refund', [
            AdminBookingController::class,
            'refund'
        ]);

        /*
        | User Management
        */

        Route::get('/users', [
            AdminUserController::class,
            'index'
        ]);

        Route::get('/users/{id}', [
            AdminUserController::class,
            'show'
        ]);

        Route::put('/users/{id}', [
            AdminUserController::class,
            'update'
        ]);

        Route::put('/users/{id}/toggle-block', [
            AdminUserController::class,
            'toggleBlock'
        ]);

        /*
        | Reports
        */

        Route::get('/reports/daily', [
            ReportController::class,
            'daily'
        ]);

        Route::get('/reports/monthly', [
            ReportController::class,
            'monthly'
        ]);

        Route::get('/reports/event', [
            ReportController::class,
            'eventPerformance'
        ]);

        Route::get('/reports/export', [
            ReportController::class,
            'export'
        ]);

        /*
        | Homepage Management
        */

        Route::get('/hero-banners', [
            AdminHeroBannerController::class,
            'index'
        ]);

        Route::post('/hero-banners', [
            AdminHeroBannerController::class,
            'store'
        ]);

        Route::get('/hero-banners/{id}', [
            AdminHeroBannerController::class,
            'show'
        ]);

        Route::post('/hero-banners/{id}', [
            AdminHeroBannerController::class,
            'update'
        ]);

        Route::delete('/hero-banners/{id}', [
            AdminHeroBannerController::class,
            'destroy'
        ]);

        Route::put('/hero-banners/{id}/toggle-active', [
            AdminHeroBannerController::class,
            'toggleActive'
        ]);

        /*
        | Promotional Offers
        */

        Route::get('/promotional-offers', [
            AdminPromotionalOfferController::class,
            'index'
        ]);

        Route::post('/promotional-offers', [
            AdminPromotionalOfferController::class,
            'store'
        ]);

        Route::get('/promotional-offers/{id}', [
            AdminPromotionalOfferController::class,
            'show'
        ]);

        Route::post('/promotional-offers/{id}', [
            AdminPromotionalOfferController::class,
            'update'
        ]);

        Route::delete('/promotional-offers/{id}', [
            AdminPromotionalOfferController::class,
            'destroy'
        ]);

        Route::put('/promotional-offers/{id}/toggle-active', [
            AdminPromotionalOfferController::class,
            'toggleActive'
        ]);

        /*
        | Homepage CMS
        */

        Route::get('/homepage/sections', [
            HomepageSectionController::class,
            'index'
        ]);

        Route::post('/homepage/sections', [
            HomepageSectionController::class,
            'store'
        ]);

        Route::get('/homepage/sections/{id}', [
            HomepageSectionController::class,
            'show'
        ]);

        Route::post('/homepage/sections/{id}', [
            HomepageSectionController::class,
            'update'
        ]);

        Route::delete('/homepage/sections/{id}', [
            HomepageSectionController::class,
            'destroy'
        ]);

        Route::put('/homepage/sections/{id}/toggle-active', [
            HomepageSectionController::class,
            'toggleActive'
        ]);

        Route::get('/homepage/items', [
            HomepageItemController::class,
            'index'
        ]);

        Route::post('/homepage/items', [
            HomepageItemController::class,
            'store'
        ]);

        Route::get('/homepage/items/{id}', [
            HomepageItemController::class,
            'show'
        ]);

        Route::post('/homepage/items/{id}', [
            HomepageItemController::class,
            'update'
        ]);

        Route::delete('/homepage/items/{id}', [
            HomepageItemController::class,
            'destroy'
        ]);

        Route::put('/homepage/items/{id}/toggle-active', [
            HomepageItemController::class,
            'toggleActive'
        ]);

        /*
        | Site Settings
        */

        Route::get('/settings', [
            SiteSettingController::class,
            'index'
        ]);

        Route::get('/settings/{key}', [
            SiteSettingController::class,
            'show'
        ]);

        Route::put('/settings/{key}', [
            SiteSettingController::class,
            'update'
        ]);

        Route::post('/settings/bulk-update', [
            SiteSettingController::class,
            'bulkUpdate'
        ]);

        /*
        | Contact Messages
        */

        Route::get('/contact-messages', [
            ContactController::class,
            'index'
        ]);

        Route::put('/contact-messages/{id}/read', [
            ContactController::class,
            'markRead'
        ]);

        Route::delete('/contact-messages/{id}', [
            ContactController::class,
            'destroy'
        ]);

        /*
        | Extra Bank QR Codes
        */

        Route::get('/extra-qr-codes', [
            ExtraQrCodeController::class,
            'index'
        ]);

        Route::post('/extra-qr-codes', [
            ExtraQrCodeController::class,
            'store'
        ]);

        Route::post('/extra-qr-codes/{id}/update', [
            ExtraQrCodeController::class,
            'update'
        ]);

        Route::put('/extra-qr-codes/{id}', [
            ExtraQrCodeController::class,
            'update'
        ]);

        Route::put('/extra-qr-codes/{id}/toggle', [
            ExtraQrCodeController::class,
            'toggle'
        ]);

        Route::delete('/extra-qr-codes/{id}', [
            ExtraQrCodeController::class,
            'destroy'
        ]);

        /*
        | Payment Settings
        */

        Route::get('/payment-settings', [
            PaymentSettingsController::class,
            'index'
        ]);

        Route::post('/payment-settings', [
            PaymentSettingsController::class,
            'update'
        ]);
    });