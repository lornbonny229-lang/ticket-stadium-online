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
        $date = $request->input('date', now()->format('Y-m-d'));

        $bookings = Booking::whereDate('booking_date', $date)
            ->with(['event', 'user', 'payment'])
            ->get();

        $revenue = Payment::whereDate('payment_date', $date)
            ->where('payment_status', 'completed')
            ->sum('amount');

        return response()->json([
            'success' => true,
            'data' => [
                'date' => $date,
                'bookings' => $bookings,
                'total_bookings' => $bookings->count(),
                'total_revenue' => $revenue,
            ]
        ]);
    }

    public function monthly(Request $request)
    {
        $month = $request->input('month', now()->month);
        $year = $request->input('year', now()->year);

        $bookings = Booking::whereMonth('booking_date', $month)
            ->whereYear('booking_date', $year)
            ->with(['event', 'user', 'payment'])
            ->get();

        $revenue = Payment::whereMonth('payment_date', $month)
            ->whereYear('payment_date', $year)
            ->where('payment_status', 'completed')
            ->sum('amount');

        $dailyRevenue = Payment::whereMonth('payment_date', $month)
            ->whereYear('payment_date', $year)
            ->where('payment_status', 'completed')
            ->select(
                DB::raw('DAY(payment_date) as day'),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'month' => $month,
                'year' => $year,
                'bookings' => $bookings,
                'total_bookings' => $bookings->count(),
                'total_revenue' => $revenue,
                'daily_revenue' => $dailyRevenue,
            ]
        ]);
    }

    public function eventPerformance(Request $request)
    {
        $events = Event::with('stadium')
            ->withCount('bookings')
            ->get();

        $eventData = $events->map(function ($event) {
            $revenue = Payment::whereHas('booking', function ($query) use ($event) {
                $query->where('event_id', $event->id);
            })->where('payment_status', 'completed')->sum('amount');

            $totalSeats = $event->stadium->seats()->count();
            $bookedSeats = $event->bookings()->where('booking_status', 'confirmed')->count();
            $occupancy = $totalSeats > 0 ? ($bookedSeats / $totalSeats) * 100 : 0;

            return [
                'event_id' => $event->id,
                'event_name' => $event->event_name,
                'stadium_name' => $event->stadium->stadium_name,
                'event_date' => $event->event_date,
                'bookings_count' => $event->bookings_count,
                'revenue' => $revenue,
                'occupancy' => round($occupancy, 2),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $eventData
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
