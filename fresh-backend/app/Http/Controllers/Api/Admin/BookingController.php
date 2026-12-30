<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $query = Booking::with(['user', 'event.stadium', 'payment', 'bookingDetails.seat']);

        if ($request->has('status')) {
            $query->where('booking_status', $request->status);
        }

        if ($request->has('event_id')) {
            $query->where('event_id', $request->event_id);
        }

        $bookings = $query->orderBy('created_at', 'desc')->paginate(20);

        // Transform the data to include direct fields for easier frontend consumption
        $bookings->getCollection()->transform(function($booking) {
            $booking->user_name = $booking->user->name ?? 'N/A';
            $booking->event_name = $booking->event->event_name ?? 'N/A';
            $booking->stadium_name = $booking->event->stadium->name ?? 'N/A';
            return $booking;
        });

        return response()->json([
            'success' => true,
            'data' => $bookings
        ]);
    }

    public function show($id)
    {
        $booking = Booking::with(['user', 'event.stadium', 'payment', 'ticket', 'bookingDetails.seat'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $booking
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $booking = Booking::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,confirmed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::transaction(function () use ($booking, $request) {
            $booking->update(['booking_status' => $request->status]);

            if ($request->status === 'confirmed') {
                $booking->markPaid();
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Booking status updated successfully',
            'data' => $booking
        ]);
    }

    public function refund(Request $request, $id)
    {
        $booking = Booking::with('payment')->findOrFail($id);

        if (!$booking->payment) {
            return response()->json([
                'success' => false,
                'message' => 'No payment found for this booking'
            ], 422);
        }

        if ($booking->payment->payment_status === 'refunded') {
            return response()->json([
                'success' => false,
                'message' => 'Payment already refunded'
            ], 422);
        }

        $booking->payment->update(['payment_status' => 'refunded']);
        $booking->update(['booking_status' => 'cancelled']);

        return response()->json([
            'success' => true,
            'message' => 'Payment refunded successfully',
            'data' => $booking->load('payment')
        ]);
    }
}
