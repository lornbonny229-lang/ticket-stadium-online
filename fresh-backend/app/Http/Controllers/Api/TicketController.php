<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Ticket;
use Illuminate\Http\Request;
// Temporarily comment out DomPDF until installed
// use Barryvdh\DomPDF\Facade\Pdf;

class TicketController extends Controller
{
    /**
     * Get all tickets for authenticated user
     */
    public function index()
    {
        try {
            $bookings = Booking::with([
                'event.stadium',
                'user',
                'bookingDetails.seat',
                'payment',
                'ticket'
            ])
            ->where('user_id', auth()->id())
            ->where('booking_status', 'confirmed')
            ->orderBy('created_at', 'desc')
            ->get();

            return response()->json([
                'success' => true,
                'data' => $bookings
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve tickets',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download ticket as PDF
     * TEMPORARY: Returns HTML view until DomPDF is installed
     */
    public function downloadPdf(Request $request, $bookingId)
    {
        try {
            // Handle authentication from URL token (temporary workaround)
            $token = $request->query('token');
            if ($token && !auth()->check()) {
                $user = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                if ($user) {
                    auth()->setUser($user->tokenable);
                }
            }

            $booking = Booking::with([
                'event.stadium',
                'user',
                'bookingDetails.seat',
                'payment',
                'ticket'
            ])->findOrFail($bookingId);

            // Check if user owns this booking (allow admin and staff to view any)
            $user = auth()->user();
            if ($booking->user_id !== $user->id && $user->role !== 'admin' && $user->role !== 'staff') {
                return response()->json([
                    'success' => false,
                    'message' => 'This ticket does not belong to your account.'
                ], 403);
            }

            // Check if booking is confirmed
            if ($booking->booking_status !== 'confirmed') {
                return response()->json([
                    'message' => 'Tickets are only available for confirmed bookings'
                ], 400);
            }

            // TEMPORARY SOLUTION: Return HTML view
            // User can use browser's Print to PDF function
            return view('tickets.pdf', [
                'booking' => $booking
            ]);

            // ORIGINAL CODE (will work after DomPDF is installed):
            // $pdf = Pdf::loadView('tickets.pdf', [
            //     'booking' => $booking
            // ]);
            // $filename = 'ticket-' . $booking->booking_number . '.pdf';
            // return $pdf->download($filename);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate ticket PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * View ticket in browser
     */
    public function viewPdf($bookingId)
    {
        try {
            $booking = Booking::with([
                'event.stadium',
                'user',
                'bookingDetails.seat',
                'payment'
            ])->findOrFail($bookingId);

            // Check if user owns this booking (allow admin and staff to view any)
            $user = auth()->user();
            if ($booking->user_id !== $user->id && $user->role !== 'admin' && $user->role !== 'staff') {
                return response()->json([
                    'success' => false,
                    'message' => 'This ticket does not belong to your account.'
                ], 403);
            }

            // Check if booking is confirmed
            if ($booking->booking_status !== 'confirmed') {
                return response()->json([
                    'message' => 'Tickets are only available for confirmed bookings'
                ], 400);
            }

            // Generate PDF for viewing
            $pdf = Pdf::loadView('tickets.pdf', [
                'booking' => $booking
            ]);

            return $pdf->stream();

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate ticket PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get ticket details as JSON
     */
    public function show($bookingId)
    {
        try {
            $booking = Booking::with([
                'event.stadium',
                'user',
                'bookingDetails.seat',
                'payment',
                'ticket'
            ])->findOrFail($bookingId);

            // Check if user owns this booking (allow admin and staff to view any)
            $user = auth()->user();
            if ($booking->user_id !== $user->id && $user->role !== 'admin' && $user->role !== 'staff') {
                return response()->json([
                    'success' => false,
                    'message' => 'This ticket does not belong to your account.'
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $booking
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve ticket details',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify ticket by QR code
     */
    public function verify(Request $request)
    {
        try {
            $qrData = json_decode($request->qr_code, true);
            
            if (!$qrData || !isset($qrData['ticket_code'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid QR code'
                ], 400);
            }

            $ticket = Ticket::where('ticket_code', $qrData['ticket_code'])->first();
            
            if (!$ticket) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ticket not found'
                ], 404);
            }

            $booking = $ticket->booking()->with(['event.stadium', 'user', 'bookingDetails.seat'])->first();

            return response()->json([
                'success' => true,
                'message' => 'Ticket verified successfully',
                'data' => [
                    'ticket' => $ticket,
                    'booking' => $booking,
                    'is_valid' => $booking->booking_status === 'confirmed'
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Verification failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get ticket by ticket code
     */
    public function getByCode($ticketCode)
    {
        try {
            $ticket = Ticket::where('ticket_code', $ticketCode)->first();
            
            if (!$ticket) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ticket not found'
                ], 404);
            }

            $booking = $ticket->booking()->with(['event.stadium', 'user', 'bookingDetails.seat', 'payment'])->first();

            return response()->json([
                'success' => true,
                'data' => [
                    'ticket' => $ticket,
                    'booking' => $booking
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve ticket',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Resend ticket email
     */
    public function resendEmail($bookingId)
    {
        try {
            $booking = Booking::with([
                'event.stadium',
                'user',
                'bookingDetails.seat',
                'payment',
                'ticket'
            ])->findOrFail($bookingId);

            // Check if user owns this booking
            if ($booking->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized access to this booking'
                ], 403);
            }

            // Send email
            \Mail::to($booking->user->email)->send(new \App\Mail\BookingConfirmation($booking));

            return response()->json([
                'success' => true,
                'message' => 'Ticket email sent successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send email',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
