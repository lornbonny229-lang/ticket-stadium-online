<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\BookingDetail;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $query = Event::with('stadium');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('sport_type')) {
            $query->where('sport_type', $request->sport_type);
        }

        if ($request->has('search')) {
            $query->where('event_name', 'like', '%' . $request->search . '%');
        }

        if ($request->has('stadium_id')) {
            $query->where('stadium_id', $request->stadium_id);
        }

        $events = $query->orderBy('event_date', 'asc')->paginate(12);

        return response()->json([
            'success' => true,
            'data' => $events
        ]);
    }

    public function show($id)
    {
        $event = Event::with(['stadium', 'stadium.seats'])->findOrFail($id);

        // Calculate available seats
        $bookedSeatIds = BookingDetail::whereHas('booking', function ($query) use ($id) {
            $query->where('event_id', $id)
                  ->whereIn('booking_status', ['pending', 'confirmed']);
        })->pluck('seat_id');

        $availableSeatsCount = $event->stadium->seats()
            ->whereNotIn('id', $bookedSeatIds)
            ->count();

        $vipAvailableCount = $event->stadium->seats()
            ->whereNotIn('id', $bookedSeatIds)
            ->where('seat_type', 'VIP')
            ->count();

        $regularAvailableCount = $event->stadium->seats()
            ->whereNotIn('id', $bookedSeatIds)
            ->where('seat_type', 'Regular')
            ->count();

        $eventData = $event->toArray();
        $eventData['available_seats'] = $availableSeatsCount;
        $eventData['vip_available'] = $vipAvailableCount;
        $eventData['regular_available'] = $regularAvailableCount;

        return response()->json([
            'success' => true,
            'data' => $eventData
        ]);
    }

    public function getAvailableSeats($id)
    {
        try {
            $event = Event::with('stadium')->findOrFail($id);
            
            // Check if event has a stadium
            if (!$event->stadium) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'seats' => [],
                        'event' => $event
                    ]
                ]);
            }
            
            // Get all seats for this stadium
            $allSeats = $event->stadium->seats;

            // Include the booking state so pending holds and confirmed tickets are displayed distinctly.
            $seatBookings = BookingDetail::with('booking:id,booking_status')
                ->whereHas('booking', function ($query) use ($id) {
                $query->where('event_id', $id)
                      ->whereIn('booking_status', ['pending', 'confirmed']);
            })->get()->keyBy('seat_id');

            $seats = $allSeats->map(function ($seat) use ($seatBookings) {
                $seatArray = $seat->toArray();
                $bookingStatus = $seatBookings->get($seat->id)?->booking?->booking_status;
                $status = $bookingStatus === 'confirmed'
                    ? 'booked'
                    : ($bookingStatus === 'pending' ? 'reserved' : $seat->status);

                $seatArray['status'] = $status;
                $seatArray['booking_status'] = $bookingStatus;
                $seatArray['is_available'] = $status === 'available';
                return $seatArray;
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'seats' => $seats,
                    'event' => $event
                ]
            ]);
        } catch (\Exception $e) {
            \Log::error('Get available seats failed', ['error' => $e->getMessage(), 'event_id' => $id]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load available seats',
                'data' => [
                    'seats' => [],
                    'event' => null
                ]
            ], 200); // Return 200 instead of 500 for better frontend handling
        }
    }
}
