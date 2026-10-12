<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seat;
use App\Models\BookingDetail;
use Illuminate\Http\Request;

class SeatController extends Controller
{
    public function index(Request $request, $stadiumId)
    {
        $eventId = $request->input('event_id');
        $seats = Seat::where('stadium_id', $stadiumId)->get();

        if ($eventId) {
            // Get booked seat IDs for this event
            $bookedSeatIds = BookingDetail::whereHas('booking', function ($query) use ($eventId) {
                $query->where('event_id', $eventId)
                      ->whereIn('booking_status', ['pending', 'confirmed']);
            })->pluck('seat_id')->toArray();

            // Mark seats as booked if they're in the booked list
            $seats = $seats->map(function ($seat) use ($bookedSeatIds) {
                if (in_array($seat->id, $bookedSeatIds)) {
                    $seat->is_booked = true;
                    $seat->current_status = 'booked';
                } else {
                    $seat->is_booked = false;
                    $seat->current_status = 'available';
                }
                return $seat;
            });
        }

        return response()->json([
            'success' => true,
            'data' => $seats
        ]);
    }

    public function checkAvailability(Request $request)
    {
        $seatIds = $request->input('seat_ids', []);
        $eventId = $request->input('event_id');

        // Check if seats are already booked for this event
        $bookedSeatIds = BookingDetail::whereHas('booking', function ($query) use ($eventId) {
            $query->where('event_id', $eventId)
                  ->whereIn('booking_status', ['pending', 'confirmed']);
        })->whereIn('seat_id', $seatIds)->pluck('seat_id')->toArray();

        if (count($bookedSeatIds) > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Some seats are no longer available',
                'booked_seats' => $bookedSeatIds
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'All seats are available'
        ]);
    }
}
