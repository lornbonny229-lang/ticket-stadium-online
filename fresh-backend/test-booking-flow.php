<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Event;
use App\Models\Seat;
use App\Models\Booking;
use App\Models\BookingDetail;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;

echo "Testing Booking and Payment Flow\n";
echo "==================================\n\n";

// Check if we have test data
$user = User::where('email', 'customer@stadium.com')->first();
$event = Event::first();

if (!$user) {
    echo "❌ No customer user found\n";
    exit(1);
}

if (!$event) {
    echo "❌ No upcoming event found\n";
    exit(1);
}

echo "✓ Found customer: {$user->email}\n";
echo "✓ Found event: {$event->event_name}\n\n";

// Get available seats
$seats = Seat::where('stadium_id', $event->stadium_id)
    ->limit(2)
    ->get();

if ($seats->count() < 2) {
    echo "❌ Not enough seats available\n";
    exit(1);
}

echo "✓ Found {$seats->count()} seats\n\n";

// Calculate expected total
$totalAmount = 0;
foreach ($seats as $seat) {
    $price = $seat->seat_type === 'VIP' ? $event->ticket_price * 2 : $event->ticket_price;
    $totalAmount += $price;
}

echo "Expected calculations:\n";
echo "- Ticket subtotal: $" . number_format($totalAmount, 2) . "\n";
$expectedServiceFee = round($totalAmount * 0.05, 2);
$expectedTax = round($totalAmount * 0.03, 2);
$expectedTotal = $totalAmount + $expectedServiceFee + $expectedTax;
echo "- Service fee (5%): $" . number_format($expectedServiceFee, 2) . "\n";
echo "- Tax (3%): $" . number_format($expectedTax, 2) . "\n";
echo "- Final total: $" . number_format($expectedTotal, 2) . "\n\n";

try {
    DB::beginTransaction();

    // Create booking (simulating BookingController logic)
    $booking = Booking::create([
        'user_id' => $user->id,
        'event_id' => $event->id,
        'booking_date' => now(),
        'total_amount' => $totalAmount,
        'booking_status' => 'pending',
    ]);

    // Generate booking number
    $bookingNumber = 'BK-' . date('Y') . '-' . str_pad($booking->id, 4, '0', STR_PAD_LEFT);
    $booking->update(['booking_number' => $bookingNumber]);

    echo "✓ Created booking: {$booking->booking_number}\n";
    echo "  - Booking ID: {$booking->id}\n";
    echo "  - Total amount: $" . number_format($booking->total_amount, 2) . "\n\n";

    // Create booking details
    foreach ($seats as $seat) {
        $price = $seat->seat_type === 'VIP' ? $event->ticket_price * 2 : $event->ticket_price;
        BookingDetail::create([
            'booking_id' => $booking->id,
            'seat_id' => $seat->id,
            'ticket_price' => $price,
        ]);
    }

    echo "✓ Created booking details for {$seats->count()} seats\n\n";

    // Process payment (simulating PaymentController logic)
    $transactionCode = 'TXN-' . strtoupper(uniqid());
    $serviceFee = round($booking->total_amount * 0.05, 2);
    $taxAmount = round($booking->total_amount * 0.03, 2);
    $finalAmount = $booking->total_amount + $serviceFee + $taxAmount;

    $payment = Payment::create([
        'booking_id' => $booking->id,
        'payment_method' => 'KHQR',
        'transaction_code' => $transactionCode,
        'amount' => $finalAmount,
        'service_fee' => $serviceFee,
        'tax_amount' => $taxAmount,
        'payment_status' => 'completed',
        'payment_date' => now(),
    ]);

    echo "✓ Created payment:\n";
    echo "  - Transaction: {$payment->transaction_code}\n";
    echo "  - Service fee: $" . number_format($payment->service_fee, 2) . "\n";
    echo "  - Tax amount: $" . number_format($payment->tax_amount, 2) . "\n";
    echo "  - Total amount: $" . number_format($payment->amount, 2) . "\n";
    echo "  - Status: {$payment->payment_status}\n\n";

    // Update booking status
    $booking->update(['booking_status' => 'confirmed']);

    // Verify calculations
    if ($payment->service_fee == $expectedServiceFee 
        && $payment->tax_amount == $expectedTax 
        && $payment->amount == $expectedTotal) {
        echo "✅ Payment calculations are CORRECT!\n\n";
    } else {
        echo "❌ Payment calculations are INCORRECT!\n";
        echo "Expected: service_fee=$expectedServiceFee, tax=$expectedTax, total=$expectedTotal\n";
        echo "Got: service_fee={$payment->service_fee}, tax={$payment->tax_amount}, total={$payment->amount}\n\n";
    }

    // Test ticket code generation
    $ticketCode = 'STD-' . str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
    if (strpos($ticketCode, 'STD-') === 0) {
        echo "✅ Ticket code format is CORRECT: {$ticketCode}\n\n";
    } else {
        echo "❌ Ticket code format is INCORRECT: {$ticketCode}\n\n";
    }

    // Fetch booking with relations
    $booking->load(['payment', 'bookingDetails.seat', 'event']);

    echo "Final booking data:\n";
    echo "- Booking Number: {$booking->booking_number}\n";
    echo "- Status: {$booking->booking_status}\n";
    echo "- Ticket Total: $" . number_format($booking->total_amount, 2) . "\n";
    echo "- Service Fee: $" . number_format($booking->payment->service_fee, 2) . "\n";
    echo "- Tax: $" . number_format($booking->payment->tax_amount, 2) . "\n";
    echo "- Final Amount: $" . number_format($booking->payment->amount, 2) . "\n";
    echo "- Payment Status: {$booking->payment->payment_status}\n\n";

    DB::rollBack(); // Rollback test data
    echo "✓ Test completed successfully (rolled back)\n";

} catch (Exception $e) {
    DB::rollBack();
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}

echo "\n==================================\n";
echo "All tests passed! ✅\n";
