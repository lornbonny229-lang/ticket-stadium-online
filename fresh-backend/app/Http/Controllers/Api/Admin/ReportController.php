<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function daily(Request $request)
    {
        $from = $request->input('from', now()->subDays(7)->format('Y-m-d'));
        $to = $request->input('to', now()->format('Y-m-d'));

        // Get daily data grouped by date
        $dailyData = Booking::whereBetween('booking_date', [$from . ' 00:00:00', $to . ' 23:59:59'])
            ->join('payments', 'bookings.id', '=', 'payments.booking_id')
            ->where('payments.payment_status', 'completed')
            ->select(
                DB::raw("DATE(bookings.booking_date) as date"),
                DB::raw("COUNT(DISTINCT bookings.id) as bookings"),
                DB::raw("SUM(payments.amount) as revenue")
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Calculate summary
        $totalRevenue = $dailyData->sum('revenue');
        $totalBookings = $dailyData->sum('bookings');

        return response()->json([
            'success' => true,
            'data' => [
                'data' => $dailyData,
                'summary' => [
                    'total_revenue' => round($totalRevenue, 2),
                    'total_bookings' => $totalBookings,
                ]
            ]
        ]);
    }

    public function monthly(Request $request)
    {
        $from = $request->input('from', now()->subMonths(6)->format('Y-m-d'));
        $to = $request->input('to', now()->format('Y-m-d'));

        // strftime is SQLite only; MySQL spells it DATE_FORMAT.
        $month = DB::getDriverName() === 'sqlite'
            ? "strftime('%Y-%m', bookings.booking_date)"
            : "DATE_FORMAT(bookings.booking_date, '%Y-%m')";

        // Get monthly data grouped by month
        $monthlyData = Booking::whereBetween('booking_date', [$from . ' 00:00:00', $to . ' 23:59:59'])
            ->join('payments', 'bookings.id', '=', 'payments.booking_id')
            ->where('payments.payment_status', 'completed')
            ->select(
                DB::raw("$month as month"),
                DB::raw("COUNT(DISTINCT bookings.id) as bookings"),
                DB::raw("SUM(payments.amount) as revenue")
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Calculate summary
        $totalRevenue = $monthlyData->sum('revenue');
        $totalBookings = $monthlyData->sum('bookings');

        return response()->json([
            'success' => true,
            'data' => [
                'data' => $monthlyData,
                'summary' => [
                    'total_revenue' => round($totalRevenue, 2),
                    'total_bookings' => $totalBookings,
                ]
            ]
        ]);
    }

    public function eventPerformance(Request $request)
    {
        $from = $request->input('from');
        $to = $request->input('to');

        // Build query with optional date filter
        $query = Event::with('stadium');
        
        if ($from && $to) {
            $query->whereBetween('event_date', [$from, $to]);
        }

        $events = $query->get();

        $eventData = $events->map(function ($event) {
            // Get bookings count
            $bookingsCount = Booking::where('event_id', $event->id)
                ->where('booking_status', 'confirmed')
                ->count();

            // Get total revenue for this event
            $revenue = Payment::whereHas('booking', function ($query) use ($event) {
                $query->where('event_id', $event->id)
                      ->where('booking_status', 'confirmed');
            })
            ->where('payment_status', 'completed')
            ->sum('amount');

            return [
                'event_id' => $event->id,
                'event_name' => $event->event_name,
                'stadium_name' => $event->stadium->stadium_name ?? 'N/A',
                'event_date' => $event->event_date,
                'total_bookings' => $bookingsCount,
                'total_revenue' => round($revenue, 2),
            ];
        });

        // Calculate summary
        $totalRevenue = $eventData->sum('total_revenue');
        $totalBookings = $eventData->sum('total_bookings');

        return response()->json([
            'success' => true,
            'data' => [
                'data' => $eventData->values()->all(),
                'summary' => [
                    'total_revenue' => round($totalRevenue, 2),
                    'total_bookings' => $totalBookings,
                ]
            ]
        ]);
    }

    public function export(Request $request)
    {
        $type = $request->input('type', 'monthly');
        
        // Return data formatted for export
        if ($type === 'monthly') {
            return $this->monthly($request);
        } elseif ($type === 'daily') {
            return $this->daily($request);
        } else {
            return $this->eventPerformance($request);
        }
    }
}
