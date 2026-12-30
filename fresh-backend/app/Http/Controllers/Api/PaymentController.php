<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\BakongPaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    /**
     * The customer says they have paid and gives the bank's reference.
     * Nothing is confirmed here: staff check the money arrived, then approve.
     */
    public function process(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'booking_id' => 'required|exists:bookings,id',
            'payment_method' => 'required|in:KHQR,ABA_PAY,WING',
            'reference' => 'required|string|min:4|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $booking = Booking::with('payment')->findOrFail($request->booking_id);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        if ($booking->booking_status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'This booking is not waiting for payment.'
            ], 422);
        }

        $reference = trim($request->reference);

        // One bank transfer pays for one booking.
        if (Payment::where('transaction_code', $reference)->where('booking_id', '!=', $booking->id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'This reference number was already used.'
            ], 422);
        }

        $payment = Payment::updateOrCreate(
            ['booking_id' => $booking->id],
            [
                'payment_method' => $request->payment_method,
                'transaction_code' => $reference,
                'amount' => $booking->total_amount,
                'service_fee' => 0,
                'tax_amount' => 0,
                'payment_status' => 'pending',
                'payment_date' => null,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Payment sent for checking.',
            'data' => ['payment' => $payment]
        ]);
    }

    public function checkStatus($id)
    {
        $payment = Payment::with('booking')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $payment
        ]);
    }

    /** A dollar KHQR for this booking's total, paying the admin's Bakong account. */
    public function generateQr(Request $request)
    {
        $request->validate(['booking_id' => 'required|exists:bookings,id']);

        $booking = Booking::findOrFail($request->booking_id);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $service = new BakongPaymentService();

        if ($booking->booking_status !== 'pending' || $service->accountId() === '') {
            return response()->json(['success' => true, 'data' => null]);
        }

        try {
            $result = $service->generateIndividualQr((float) $booking->total_amount, 'BOOKING-' . $booking->id);
        } catch (\Throwable $e) {
            Log::error('KHQR generation failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Could not make the Bakong QR. Check the Bakong account in Payment Settings.'
            ], 422);
        }

        // Remember the last two, so a payment to the previous QR is still found.
        $key = 'qr_md5_' . $booking->id;
        Cache::put($key, array_slice([$result['md5'], ...Cache::get($key, [])], 0, 2), now()->addDay());

        return response()->json([
            'success' => true,
            'data' => [
                'qr_image'       => $result['qr_image'],
                'amount'         => (float) $booking->total_amount,
                'merchant_name'  => $result['merchant_name'],
                'account_number' => $result['account_number'],
                'auto_check'     => (bool) config('services.bakong.token'),
            ]
        ]);
    }

    /** Confirms the booking by itself once Bakong reports the money arrived. */
    public function checkQrStatus(Request $request, $bookingId)
    {
        $booking = Booking::findOrFail($bookingId);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $service = new BakongPaymentService();

        if ($booking->booking_status === 'pending') {
            foreach (Cache::get('qr_md5_' . $booking->id, []) as $md5) {
                if (!$service->isPaid($md5, (float) $booking->total_amount)) {
                    continue;
                }

                DB::transaction(function () use ($booking, $md5) {
                    $locked = Booking::lockForUpdate()->findOrFail($booking->id);
                    if ($locked->booking_status !== 'pending') {
                        return;
                    }
                    Payment::updateOrCreate(
                        ['booking_id' => $locked->id],
                        [
                            'payment_method' => 'KHQR',
                            'transaction_code' => 'BAKONG-' . $md5,
                            'amount' => $locked->total_amount,
                            'service_fee' => 0,
                            'tax_amount' => 0,
                        ]
                    );
                    $locked->update(['booking_status' => 'confirmed']);
                    $locked->markPaid();
                });
                break;
            }
        }

        return response()->json([
            'success' => true,
            'data' => ['paid' => $booking->refresh()->booking_status === 'confirmed']
        ]);
    }
}
