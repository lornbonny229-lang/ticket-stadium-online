<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Barryvdh\LaravelDompdf\Facade\Pdf;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(Request $request, $bookingId)
    {
        $booking = Booking::with([
            'user',
            'event.stadium',
            'bookingDetails.seat',
            'payment',
            'ticket',
        ])->findOrFail($bookingId);

        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $serviceFee  = round($booking->total_amount * 0.05, 2);
        $tax         = round($booking->total_amount * 0.03, 2);
        $total       = $booking->total_amount + $serviceFee + $tax;

        $lineItems = $booking->bookingDetails->map(function ($detail) {
            return [
                'section'     => $detail->seat->section ?? 'N/A',
                'seat_number' => $detail->seat->seat_number ?? 'N/A',
                'price'       => $detail->seat->price ?? $detail->price ?? 0,
            ];
        })->values()->toArray();

        $invoiceNumber = 'INV-' . str_pad($booking->id, 6, '0', STR_PAD_LEFT);

        return response()->json([
            'success' => true,
            'data' => [
                'invoice_number' => $invoiceNumber,
                'booking'        => $booking,
                'event'          => $booking->event,
                'payment'        => $booking->payment,
                'line_items'     => $lineItems,
                'subtotal'       => $booking->total_amount,
                'service_fee'    => $serviceFee,
                'tax_amount'     => $tax,
                'total_amount'   => $total,
            ]
        ]);
    }

    public function downloadPdf(Request $request, $bookingId)
    {
        $booking = Booking::with([
            'user',
            'event.stadium',
            'bookingDetails.seat',
            'payment',
            'ticket',
        ])->findOrFail($bookingId);

        // Allow authenticated owner or token-based direct download
        $token = $request->query('token');
        $validToken = $token && $token === md5('invoice-' . $bookingId);

        if (!$validToken) {
            if (!$request->user() || $booking->user_id !== $request->user()->id) {
                return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
            }
        }

        $serviceFee    = round($booking->total_amount * 0.05, 2);
        $taxAmount     = round($booking->total_amount * 0.03, 2);
        $totalAmount   = $booking->total_amount + $serviceFee + $taxAmount;
        $invoiceNumber = 'INV-' . str_pad($booking->id, 6, '0', STR_PAD_LEFT);
        $event         = $booking->event;
        $payment       = $booking->payment;

        $lineItems = $booking->bookingDetails->map(function ($detail) {
            return [
                'section'     => $detail->seat->section ?? 'N/A',
                'seat_number' => $detail->seat->seat_number ?? 'N/A',
                'price'       => $detail->seat->price ?? $detail->price ?? 0,
            ];
        })->values()->toArray();

        $subtotal = $booking->total_amount;

        $pdf = Pdf::loadView('invoices.invoice', compact(
            'booking',
            'event',
            'payment',
            'lineItems',
            'subtotal',
            'serviceFee',
            'taxAmount',
            'totalAmount',
            'invoiceNumber'
        ));

        return $pdf->download('invoice-' . $bookingId . '.pdf');
    }
}
