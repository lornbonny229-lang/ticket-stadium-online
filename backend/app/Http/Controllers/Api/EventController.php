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
}
