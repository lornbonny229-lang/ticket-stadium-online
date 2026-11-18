<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Event;
use App\Models\Stadium;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $totalUsers = User::where('role', 'customer')->count();
        $totalEvents = Event::count();
        $totalStadiums = Stadium::count();
        $totalBookings = Booking::count();
        $totalRevenue = Payment::where('payment_status', 'completed')->sum('amount');
        $ticketsSold = Booking::where('booking_status', 'confirmed')->count();

        // Monthly revenue (last 6 months)
        // Use DB-agnostic date extraction that works on both SQLite and MySQL
        $driver = DB::connection()->getDriverName();

        if ($driver === 'sqlite') {
            $monthExpr = DB::raw("CAST(strftime('%m', payment_date) as INTEGER) as month");
            $yearExpr  = DB::raw("CAST(strftime('%Y', payment_date) as INTEGER) as year");
            $bMonthExpr = DB::raw("CAST(strftime('%m', created_at) as INTEGER) as month");
            $bYearExpr  = DB::raw("CAST(strftime('%Y', created_at) as INTEGER) as year");
        } else {
            $monthExpr = DB::raw('MONTH(payment_date) as month');
            $yearExpr  = DB::raw('YEAR(payment_date) as year');
            $bMonthExpr = DB::raw('MONTH(created_at) as month');
            $bYearExpr  = DB::raw('YEAR(created_at) as year');
        }

        $monthlyRevenue = Payment::where('payment_status', 'completed')
            ->where('payment_date', '>=', now()->subMonths(6))
            ->select(
                $yearExpr,
                $monthExpr,
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('year', 'month')
            ->orderBy('year', 'asc')
            ->orderBy('month', 'asc')
            ->get();

        // Monthly bookings count
        $monthlyBookings = Booking::where('created_at', '>=', now()->subMonths(6))
            ->select(
                $bYearExpr,
                $bMonthExpr,
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('year', 'month')
            ->orderBy('year', 'asc')
            ->orderBy('month', 'asc')
            ->get();

        // Recent bookings
        $recentBookings = Booking::with(['user', 'event', 'payment'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function($booking) {
                return [
                    'id' => $booking->id,
                    'booking_number' => $booking->booking_number,
                    'user_name' => $booking->user->name ?? 'N/A',
                    'user_email' => $booking->user->email ?? 'N/A',
                    'event_name' => $booking->event->event_name ?? 'N/A',
                    'event_date' => $booking->event->event_date ?? null,
                    'total_amount' => $booking->total_amount,
                    'booking_status' => $booking->booking_status,
                    'payment_status' => $booking->payment->payment_status ?? 'pending',
                    'payment_method' => $booking->payment->payment_method ?? null,
                    'booking_date' => $booking->booking_date,
                    'created_at' => $booking->created_at,
                ];
            });

        // Upcoming events
        $upcomingEvents = Event::where('status', 'upcoming')
            ->with('stadium')
            ->orderBy('event_date', 'asc')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total_users' => $totalUsers,
                'total_events' => $totalEvents,
                'total_stadiums' => $totalStadiums,
                'total_bookings' => $totalBookings,
                'tickets_sold' => $ticketsSold,
                'total_revenue' => $totalRevenue,
                'monthly_revenue' => $monthlyRevenue,
                'monthly_bookings' => $monthlyBookings,
                'recent_bookings' => $recentBookings,
                'upcoming_events' => $upcomingEvents,
            ]
        ]);
    }
}
