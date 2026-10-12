<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $tickets = Ticket::whereHas('booking', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id)
                  ->where('booking_status', 'confirmed');
        })->with(['booking.event.stadium', 'booking.bookingDetails.seat'])
          ->orderBy('issued_date', 'desc')
          ->get();

        return response()->json([
            'success' => true,
            'data' => $tickets
        ]);
    }

    public function show(Request $request, $bookingId)
    {
        $ticket = Ticket::where('booking_id', $bookingId)
            ->with(['booking.event.stadium', 'booking.bookingDetails.seat'])
            ->firstOrFail();

        // Check if user owns this ticket
        if ($ticket->booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $ticket
        ]);
    }

    public function download(Request $request, $bookingId)
    {
        $ticket = Ticket::where('booking_id', $bookingId)
            ->with(['booking.event.stadium', 'booking.bookingDetails.seat', 'booking.user'])
            ->firstOrFail();

        // Check if user owns this ticket
        if ($ticket->booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $ticket
        ]);
    }
}
