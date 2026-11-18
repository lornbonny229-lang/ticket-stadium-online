<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingDetail;
use App\Models\Seat;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class BookingController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'event_id' => 'required|exists:events,id',
            'seat_ids' => 'required|array|min:1|max:10',
            'seat_ids.*' => 'exists:seats,id|distinct',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $event = Event::findOrFail($request->event_id);
            $seatIds = $request->seat_ids;

            // Check if seats are already booked
            $bookedSeatIds = BookingDetail::whereHas('booking', function ($query) use ($request) {
                $query->where('event_id', $request->event_id)
                      ->whereIn('booking_status', ['pending', 'confirmed']);
            })->whereIn('seat_id', $seatIds)->pluck('seat_id')->toArray();

            $seats = Seat::whereIn('id', $seatIds)
                ->where('stadium_id', $event->stadium_id)
                ->get();
            $hasUnavailableSeat = $seats->count() !== count($seatIds)
                || $seats->contains(fn ($seat) => $seat->status !== 'available');

            if (count($bookedSeatIds) > 0 || $hasUnavailableSeat) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Some seats are no longer available'
                ], 422);
            }

            $totalAmount = 0;

            foreach ($seats as $seat) {
                $price = $seat->seat_type === 'VIP' ? $event->ticket_price * 2 : $event->ticket_price;
                $totalAmount += $price;
            }

            // Create booking
            $booking = Booking::create([
                'user_id' => $request->user()->id,
                'event_id' => $request->event_id,
                'booking_date' => now(),
                'total_amount' => $totalAmount,
                'booking_status' => 'pending',
            ]);

            // Generate booking number
            $bookingNumber = 'BK-' . date('Y') . '-' . str_pad($booking->id, 4, '0', STR_PAD_LEFT);
            $booking->update(['booking_number' => $bookingNumber]);

            // Create booking details
            foreach ($seats as $seat) {
                $price = $seat->seat_type === 'VIP' ? $event->ticket_price * 2 : $event->ticket_price;
                
                BookingDetail::create([
                    'booking_id' => $booking->id,
                    'seat_id' => $seat->id,
                    'ticket_price' => $price,
                ]);
            }

            DB::commit();

            $booking->load(['bookingDetails.seat', 'event.stadium']);

            return response()->json([
                'success' => true,
                'message' => 'Booking created successfully',
                'data' => $booking
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Booking failed: ' . $e->getMessage()
            ], 500);
        }
    }

    public function index(Request $request)
    {
        $bookings = Booking::where('user_id', $request->user()->id)
            ->with(['event.stadium', 'bookingDetails.seat', 'payment', 'ticket'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $bookings
        ]);
    }

    public function show(Request $request, $id)
    {
        $booking = Booking::with(['event.stadium', 'bookingDetails.seat', 'payment', 'ticket'])
            ->findOrFail($id);

        // Check if user owns this booking or is admin
        if ($booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $booking
        ]);
    }

    public function cancel(Request $request, $id)
    {
        $booking = Booking::findOrFail($id);

        // Check if user owns this booking
        if ($booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        if ($booking->booking_status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Booking is already cancelled'
            ], 422);
        }

        if ($booking->booking_status === 'confirmed' && $booking->payment && $booking->payment->isCompleted()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel confirmed booking with completed payment'
            ], 422);
        }

        $booking->update(['booking_status' => 'cancelled']);

        return response()->json([
            'success' => true,
            'message' => 'Booking cancelled successfully',
            'data' => $booking
        ]);
    }
}
