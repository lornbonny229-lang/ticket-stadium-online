<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Ticket;
use App\Mail\BookingConfirmation;
use App\Services\TelegramService;
use App\Services\BakongPaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function process(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'booking_id' => 'required|exists:bookings,id',
            'payment_method' => 'required|in:KHQR,ABA_PAY,WING,CREDIT_CARD',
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

            $booking = Booking::with(['event', 'bookingDetails.seat'])->findOrFail($request->booking_id);

            // Check if user owns this booking
            if ($booking->user_id !== $request->user()->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            // Check if already paid
            if ($booking->payment && $booking->payment->isCompleted()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking already paid'
                ], 422);
            }

            // Generate transaction code
            $transactionCode = 'TXN-' . strtoupper(uniqid());

            // Calculate fees
            $serviceFee = round($booking->total_amount * 0.05, 2);
            $taxAmount = round($booking->total_amount * 0.03, 2);
            $finalAmount = $booking->total_amount + $serviceFee + $taxAmount;

            // Create or update payment
            $payment = Payment::updateOrCreate(
                ['booking_id' => $booking->id],
                [
                    'payment_method' => $request->payment_method,
                    'transaction_code' => $transactionCode,
                    'amount' => $finalAmount,
                    'service_fee' => $serviceFee,
                    'tax_amount' => $taxAmount,
                    'payment_status' => 'completed',
                    'payment_date' => now(),
                ]
            );

            // Update booking status to confirmed
            $booking->update(['booking_status' => 'confirmed']);

            // Generate ticket
            $ticketCode = 'STD-' . str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
            
            $seatInfo = $booking->bookingDetails->map(function ($detail) {
                return $detail->seat->section . '-' . $detail->seat->seat_number;
            })->join(', ');

            $qrData = json_encode([
                'ticket_code' => $ticketCode,
                'event' => $booking->event->event_name,
                'seats' => $seatInfo,
                'date' => $booking->event->event_date->format('Y-m-d'),
                'time' => $booking->event->start_time,
                'booking_id' => $booking->id,
            ]);

            $ticket = Ticket::updateOrCreate(
                ['booking_id' => $booking->id],
                [
                    'qr_code' => $qrData,
                    'ticket_code' => $ticketCode,
                    'issued_date' => now(),
                ]
            );

            DB::commit();

            $booking->load(['payment', 'ticket', 'event.stadium', 'user', 'bookingDetails.seat']);

            // Send email notification
            try {
                Mail::to($booking->user->email)->send(new BookingConfirmation($booking));
            } catch (\Exception $e) {
                Log::error('Email notification failed: ' . $e->getMessage());
            }

            // Send Telegram notification
            try {
                $telegramService = new TelegramService();
                $sent = $telegramService->sendBookingConfirmation($booking);
                if (!$sent) {
                    Log::warning('Telegram notification returned false for booking ' . $booking->id);
                }
            } catch (\Exception $e) {
                Log::error('Telegram notification failed: ' . $e->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'Payment processed successfully',
                'data' => [
                    'booking' => $booking,
                    'payment' => $payment,
                    'ticket' => $ticket,
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Payment processing failed: ' . $e->getMessage()
            ], 500);
        }
    }

    public function checkStatus($id)
    {
        $payment = Payment::with('booking')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $payment
        ]);
    }

    public function generateQr(Request $request)
    {
        $request->validate([
            'booking_id' => 'required|exists:bookings,id',
        ]);

        $booking = Booking::with('event')->findOrFail($request->booking_id);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $service = new BakongPaymentService();

        $serviceFee  = round($booking->total_amount * 0.05, 2);
        $taxAmount   = round($booking->total_amount * 0.03, 2);
        $finalAmount = $booking->total_amount + $serviceFee + $taxAmount;

        $result = $service->generateIndividualQr($finalAmount);

        // Store md5 in cache for 12 minutes (QR expires in 10)
        \Illuminate\Support\Facades\Cache::put(
            'qr_md5_' . $booking->id,
            $result['md5'],
            now()->addMinutes(12)
        );

        return response()->json([
            'success' => true,
            'data' => [
                'qr_image'       => $result['qr_image'],
                'qr_string'      => $result['qr_string'],
                'md5'            => $result['md5'],
                'amount'         => $finalAmount,
                'merchant_name'  => $result['merchant_name'],
                'account_number' => $result['account_number'],
                'expires_at'     => now()->addMinutes(10)->toISOString(),
            ]
        ]);
    }

    public function checkQrStatus(Request $request, $bookingId)
    {
        $booking = Booking::with(['event', 'bookingDetails.seat', 'user'])->findOrFail($bookingId);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        // Check if already paid
        if ($booking->payment && $booking->payment->isCompleted()) {
            return response()->json([
                'success' => true,
                'data'    => ['paid' => true]
            ]);
        }

        $md5 = \Illuminate\Support\Facades\Cache::get('qr_md5_' . $bookingId);

        if (!$md5) {
            return response()->json([
                'success' => true,
                'data'    => ['paid' => false, 'reason' => 'No QR session found']
            ]);
        }

        $service  = new BakongPaymentService();
        $response = $service->checkTransactionByMD5($md5);

        // Bakong returns responseCode 0 and non-null data when paid
        $isPaid = isset($response['responseCode'])
            && $response['responseCode'] === 0
            && !empty($response['data']);

        if (!$isPaid) {
            return response()->json([
                'success' => true,
                'data'    => ['paid' => false]
            ]);
        }

        // Auto-complete the payment
        try {
            DB::beginTransaction();

            $transactionCode = 'TXN-BAKONG-' . strtoupper(uniqid());
            $serviceFee      = round($booking->total_amount * 0.05, 2);
            $taxAmount       = round($booking->total_amount * 0.03, 2);
            $finalAmount     = $booking->total_amount + $serviceFee + $taxAmount;

            $payment = Payment::updateOrCreate(
                ['booking_id' => $booking->id],
                [
                    'payment_method'   => 'KHQR',
                    'transaction_code' => $transactionCode,
                    'amount'           => $finalAmount,
                    'service_fee'      => $serviceFee,
                    'tax_amount'       => $taxAmount,
                    'payment_status'   => 'completed',
                    'payment_date'     => now(),
                ]
            );

            $booking->update(['booking_status' => 'confirmed']);

            $ticketCode = 'STD-' . str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
            $seatInfo   = $booking->bookingDetails->map(function ($detail) {
                return $detail->seat->section . '-' . $detail->seat->seat_number;
            })->join(', ');

            $qrData = json_encode([
                'ticket_code' => $ticketCode,
                'event'       => $booking->event->event_name,
                'seats'       => $seatInfo,
                'date'        => $booking->event->event_date->format('Y-m-d'),
                'time'        => $booking->event->start_time,
                'booking_id'  => $booking->id,
            ]);

            $ticket = Ticket::updateOrCreate(
                ['booking_id' => $booking->id],
                [
                    'qr_code'     => $qrData,
                    'ticket_code' => $ticketCode,
                    'issued_date' => now(),
                ]
            );

            DB::commit();

            $booking->load(['payment', 'ticket', 'event.stadium', 'user', 'bookingDetails.seat']);

            // Clear the cached md5
            \Illuminate\Support\Facades\Cache::forget('qr_md5_' . $bookingId);

            // Send notifications (best-effort)
            try {
                Mail::to($booking->user->email)->send(new \App\Mail\BookingConfirmation($booking));
            } catch (\Exception $e) {
                Log::error('Email notification failed: ' . $e->getMessage());
            }

            try {
                $telegramService = new \App\Services\TelegramService();
                $telegramService->sendBookingConfirmation($booking);
            } catch (\Exception $e) {
                Log::error('Telegram notification failed: ' . $e->getMessage());
            }

            return response()->json([
                'success' => true,
                'data'    => [
                    'paid'    => true,
                    'booking' => $booking,
                    'ticket'  => $ticket,
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Auto-complete payment failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to complete payment: ' . $e->getMessage()
            ], 500);
        }
    }
}
