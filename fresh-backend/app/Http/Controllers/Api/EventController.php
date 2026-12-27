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
        try {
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

            $limit = min((int)$request->get('limit', 12), 100);
            $events = $query->orderBy('event_date', 'asc')->paginate($limit);

            return response()->json([
                'success' => true,
                'data' => $events
            ])->header('Cache-Control', 'public, max-age=30');

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch events: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $event = Event::with(['stadium', 'stadium.seats'])->findOrFail($id);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Event not found'
            ], 404);
        }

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

            if (!$event->stadium) {
                return response()->json([
                    'success' => true,
                    'data' => ['seats' => [], 'event' => $event]
                ]);
            }

            // Single optimised query — one JOIN instead of N sub-queries
            $bookedSeatIds = BookingDetail::whereHas('booking', function ($q) use ($id) {
                $q->where('event_id', $id)
                  ->whereIn('booking_status', ['pending', 'confirmed']);
            })->pluck('seat_id', 'seat_id');

            $bookingStatusMap = BookingDetail::with('booking:id,booking_status')
                ->whereHas('booking', function ($q) use ($id) {
                    $q->where('event_id', $id)
                      ->whereIn('booking_status', ['pending', 'confirmed']);
                })
                ->get()
                ->keyBy('seat_id')
                ->map(fn($d) => $d->booking?->booking_status);

            $seats = $event->stadium->seats()
                ->select('id','stadium_id','seat_number','section','seat_type','status','price')
                ->get()
                ->map(function ($seat) use ($bookingStatusMap) {
                    $bookingStatus = $bookingStatusMap[$seat->id] ?? null;
                    $status = match($bookingStatus) {
                        'confirmed' => 'booked',
                        'pending'   => 'reserved',
                        default     => $seat->status,
                    };
                    return [
                        'id'             => $seat->id,
                        'stadium_id'     => $seat->stadium_id,
                        'seat_number'    => $seat->seat_number,
                        'section'        => $seat->section,
                        'seat_type'      => $seat->seat_type,
                        'status'         => $status,
                        'price'          => $seat->price,
                        'booking_status' => $bookingStatus,
                        'is_available'   => $status === 'available',
                    ];
                });

            return response()->json([
                'success' => true,
                'data'    => ['seats' => $seats, 'event' => $event]
            ])->header('Cache-Control', 'no-store');

        } catch (\Exception $e) {
            \Log::error('Get available seats failed', ['error' => $e->getMessage(), 'event_id' => $id]);
            return response()->json([
                'success' => true,
                'data'    => ['seats' => [], 'event' => null]
            ]);
        }
    }
}
