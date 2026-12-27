<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingDetail;
use App\Models\Seat;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class BookingController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'event_id' => 'required|integer|exists:events,id',
            'seat_ids' => 'required|array|min:1|max:10',
            'seat_ids.*' => 'required|integer|exists:seats,id|distinct',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $booking = DB::transaction(function () use ($request) {

                $event = Event::findOrFail($request->event_id);

                $seatIds = collect($request->seat_ids)
                    ->map(fn ($id) => (int) $id)
                    ->sort()
                    ->values()
                    ->all();

                /*
                 * Lock the selected seat records.
                 *
                 * Requests selecting the same seats must wait
                 * for the existing transaction to finish.
                 */
                $seats = Seat::whereIn('id', $seatIds)
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                // Check all seats exist
                if ($seats->count() !== count($seatIds)) {
                    abort(422, 'One or more selected seats could not be found.');
                }

                // Check seats belong to the event's stadium
                foreach ($seats as $seat) {
                    if ((int) $seat->stadium_id !== (int) $event->stadium_id) {
                        abort(
                            422,
                            'Selected seats do not belong to this event stadium.'
                        );
                    }
                }

                /*
                 * Check whether seats are already booked
                 * for this particular event.
                 */
                $bookedSeatIds = BookingDetail::whereHas(
                    'booking',
                    function ($query) use ($event) {
                        $query->where('event_id', $event->id)
                            ->whereIn('booking_status', [
                                'pending',
                                'confirmed'
                            ]);
                    }
                )
                    ->whereIn('seat_id', $seatIds)
                    ->pluck('seat_id')
                    ->toArray();

                if (count($bookedSeatIds) > 0) {
                    abort(
                        422,
                        'Some seats are already booked for this event. Please select different seats.'
                    );
                }

                // Calculate total amount
                $totalAmount = 0;

                foreach ($seats as $seat) {
                    $seatPrice = isset($seat->price) && $seat->price > 0
                        ? $seat->price
                        : (
                            $seat->seat_type === 'VIP'
                                ? $event->ticket_price * 2
                                : $event->ticket_price
                        );

                    $totalAmount += $seatPrice;
                }

                /*
                 * Generate booking number BEFORE inserting.
                 *
                 * This fixes:
                 * Field 'booking_number' doesn't have a default value.
                 */
                $bookingNumber = 'BK-'
                    . now()->format('Ymd')
                    . '-'
                    . strtoupper(bin2hex(random_bytes(8)));

                // Create booking
                $booking = Booking::create([
                    'user_id' => $request->user()->id,
                    'event_id' => $event->id,
                    'booking_number' => $bookingNumber,
                    'booking_date' => now(),
                    'total_amount' => $totalAmount,
                    'booking_status' => 'pending',
                ]);

                // Create booking details
                foreach ($seats as $seat) {

                    $seatPrice = isset($seat->price) && $seat->price > 0
                        ? $seat->price
                        : (
                            $seat->seat_type === 'VIP'
                                ? $event->ticket_price * 2
                                : $event->ticket_price
                        );

                    BookingDetail::create([
                        'booking_id' => $booking->id,
                        'seat_id' => $seat->id,
                        'ticket_price' => $seatPrice,
                    ]);
                }

                return $booking;

            }, 3);

            $booking->load([
                'bookingDetails.seat',
                'event.stadium'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Booking created successfully',
                'data' => $booking
            ], 201);

        } catch (\Illuminate\Http\Exceptions\HttpResponseException $e) {
            throw $e;

        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], $e->getStatusCode());

        } catch (\Throwable $e) {

            Log::error('Booking creation failed', [
                'error' => $e->getMessage(),
                'event_id' => $request->event_id,
                'user_id' => $request->user()?->id,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Booking failed. Please try again.'
            ], 500);
        }
    }

    public function index(Request $request)
    {
        try {
            $bookings = Booking::where(
                'user_id',
                $request->user()->id
            )
                ->with([
                    'event.stadium',
                    'bookingDetails.seat',
                    'payment',
                    'ticket'
                ])
                ->orderBy('created_at', 'desc')
                ->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $bookings
            ]);

        } catch (\Throwable $e) {

            Log::error('Failed to load bookings', [
                'error' => $e->getMessage(),
                'user_id' => $request->user()?->id,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to load bookings.'
            ], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $booking = Booking::with([
            'event.stadium',
            'bookingDetails.seat',
            'payment',
            'ticket'
        ])->findOrFail($id);

        $user = $request->user();

        // Check authorization
        if (
            (int) $booking->user_id !== (int) $user->id
            && !$user->isAdmin()
            && $user->role !== 'staff'
        ) {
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
        $booking = Booking::with('payment')->findOrFail($id);

        $user = $request->user();

        // Check authorization
        if (
            (int) $booking->user_id !== (int) $user->id
            && !$user->isAdmin()
        ) {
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

        if (
            $booking->booking_status === 'confirmed'
            && $booking->payment
            && $booking->payment->isCompleted()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel confirmed booking with completed payment'
            ], 422);
        }

        $booking->update([
            'booking_status' => 'cancelled'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Booking cancelled successfully',
            'data' => $booking
        ]);
    }
}