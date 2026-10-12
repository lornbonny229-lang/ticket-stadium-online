<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Event;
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
        $totalBookings = Booking::count();
        $totalRevenue = Payment::where('payment_status', 'completed')->sum('amount');

        // Monthly revenue (last 6 months)
        $monthlyRevenue = Payment::where('payment_status', 'completed')
            ->where('payment_date', '>=', now()->subMonths(6))
            ->select(
                DB::raw("CAST(strftime('%m', payment_date) as INTEGER) as month"),
                DB::raw("CAST(strftime('%Y', payment_date) as INTEGER) as year"),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('year', 'month')
            ->orderBy('year', 'asc')
            ->orderBy('month', 'asc')
            ->get();

        // Monthly bookings count
        $monthlyBookings = Booking::where('created_at', '>=', now()->subMonths(6))
            ->select(
                DB::raw("CAST(strftime('%m', created_at) as INTEGER) as month"),
                DB::raw("CAST(strftime('%Y', created_at) as INTEGER) as year"),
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
            ->get();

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
                'total_bookings' => $totalBookings,
                'total_revenue' => $totalRevenue,
                'monthly_revenue' => $monthlyRevenue,
                'monthly_bookings' => $monthlyBookings,
                'recent_bookings' => $recentBookings,
                'upcoming_events' => $upcomingEvents,
            ]
        ]);
    }
}
