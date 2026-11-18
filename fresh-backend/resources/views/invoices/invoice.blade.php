<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Invoice {{ $invoiceNumber }}</title>
<style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 12px; color: #333; background: #fff; }
    .container { width: 100%; padding: 30px; }
    .header-table { width: 100%; margin-bottom: 30px; }
    .header-table td { vertical-align: top; }
    .company-name { font-size: 24px; font-weight: bold; color: #1a73e8; }
    .company-sub { font-size: 11px; color: #666; margin-top: 4px; }
    .invoice-title { font-size: 20px; font-weight: bold; color: #333; text-align: right; }
    .invoice-meta { text-align: right; margin-top: 6px; font-size: 11px; color: #666; }
    .divider { border: none; border-top: 2px solid #1a73e8; margin: 20px 0; }
    .section-title { font-size: 11px; font-weight: bold; color: #1a73e8; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 1px; }
    .info-table { width: 100%; margin-bottom: 20px; }
    .info-table td { padding: 3px 6px 3px 0; font-size: 12px; }
    .info-label { color: #888; width: 130px; }
    .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .items-table th { background: #1a73e8; color: #fff; padding: 8px 10px; text-align: left; font-size: 11px; }
    .items-table td { padding: 8px 10px; border-bottom: 1px solid #eee; font-size: 12px; }
    .items-table tr:nth-child(even) td { background: #f9f9f9; }
    .text-right { text-align: right; }
    .totals-table { width: 50%; margin-left: 50%; border-collapse: collapse; margin-bottom: 24px; }
    .totals-table td { padding: 5px 10px; font-size: 12px; }
    .totals-table .label { color: #666; }
    .totals-table .total-row td { font-weight: bold; font-size: 14px; border-top: 2px solid #1a73e8; padding-top: 8px; color: #1a73e8; }
    .payment-box { background: #f4f9ff; border: 1px solid #c8e0ff; padding: 14px 18px; margin-bottom: 24px; }
    .badge-paid { display: inline-block; background: #28a745; color: #fff; padding: 3px 10px; font-size: 11px; font-weight: bold; border-radius: 3px; }
    .footer { text-align: center; color: #888; font-size: 11px; margin-top: 30px; padding-top: 14px; border-top: 1px solid #eee; }
</style>
</head>
<body>
<div class="container">

    <!-- Header -->
    <table class="header-table">
        <tr>
            <td style="width:60%">
                <div class="company-name">EasyTicket</div>
                <div class="company-sub">Online Ticket Booking Platform</div>
            </td>
            <td style="width:40%">
                <div class="invoice-title">TAX INVOICE</div>
                <div class="invoice-meta">
                    <div><strong>Invoice #:</strong> {{ $invoiceNumber }}</div>
                    <div><strong>Date:</strong> {{ now()->format('F j, Y') }}</div>
                </div>
            </td>
        </tr>
    </table>

    <hr class="divider">

    <!-- Bill To + Event Info -->
    <table style="width:100%; margin-bottom:20px;">
        <tr>
            <td style="width:50%; vertical-align:top; padding-right:20px;">
                <div class="section-title">Bill To</div>
                <table class="info-table">
                    <tr>
                        <td class="info-label">Customer Name:</td>
                        <td>{{ $booking->user->name ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="info-label">Email:</td>
                        <td>{{ $booking->user->email ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="info-label">Booking #:</td>
                        <td>{{ $booking->booking_number ?? $booking->id }}</td>
                    </tr>
                </table>
            </td>
            <td style="width:50%; vertical-align:top;">
                <div class="section-title">Event Details</div>
                <table class="info-table">
                    <tr>
                        <td class="info-label">Event:</td>
                        <td>{{ $event->event_name ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="info-label">Stadium:</td>
                        <td>{{ $event->stadium->stadium_name ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="info-label">Date:</td>
                        <td>
                            @if($event && $event->event_date)
                                {{ \Carbon\Carbon::parse($event->event_date)->format('F j, Y') }}
                            @else
                                N/A
                            @endif
                        </td>
                    </tr>
                    <tr>
                        <td class="info-label">Time:</td>
                        <td>{{ $event->start_time ?? 'N/A' }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Line Items -->
    <div class="section-title">Ticket Details</div>
    <table class="items-table">
        <thead>
            <tr>
                <th>Section</th>
                <th>Seat Number</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @forelse($lineItems as $item)
            <tr>
                <td>{{ $item['section'] }}</td>
                <td>{{ $item['seat_number'] }}</td>
                <td class="text-right">${{ number_format($item['price'], 2) }}</td>
                <td class="text-right">1</td>
                <td class="text-right">${{ number_format($item['price'], 2) }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="5" style="text-align:center; color:#888;">No seat details available</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Totals -->
    <table class="totals-table">
        <tr>
            <td class="label">Subtotal:</td>
            <td class="text-right">${{ number_format($subtotal, 2) }}</td>
        </tr>
        <tr>
            <td class="label">Service Fee (5%):</td>
            <td class="text-right">${{ number_format($serviceFee, 2) }}</td>
        </tr>
        <tr>
            <td class="label">Tax (3%):</td>
            <td class="text-right">${{ number_format($taxAmount, 2) }}</td>
        </tr>
        <tr class="total-row">
            <td>TOTAL:</td>
            <td class="text-right">${{ number_format($totalAmount, 2) }}</td>
        </tr>
    </table>

    <!-- Payment Info -->
    <div class="payment-box">
        <div class="section-title" style="margin-bottom:10px;">Payment Information</div>
        <table style="width:100%">
            <tr>
                <td style="width:50%; vertical-align:top;">
                    <table class="info-table">
                        <tr>
                            <td class="info-label">Payment Method:</td>
                            <td>{{ strtoupper(str_replace('_', ' ', $payment->payment_method ?? 'N/A')) }}</td>
                        </tr>
                        <tr>
                            <td class="info-label">Transaction Code:</td>
                            <td>{{ $payment->transaction_code ?? 'N/A' }}</td>
                        </tr>
                    </table>
                </td>
                <td style="width:50%; vertical-align:top;">
                    <table class="info-table">
                        <tr>
                            <td class="info-label">Payment Date:</td>
                            <td>
                                @if($payment && $payment->payment_date)
                                    {{ \Carbon\Carbon::parse($payment->payment_date)->format('F j, Y g:i A') }}
                                @else
                                    N/A
                                @endif
                            </td>
                        </tr>
                        <tr>
                            <td class="info-label">Status:</td>
                            <td><span class="badge-paid">PAID</span></td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </div>

    <!-- Footer -->
    <div class="footer">
        <p>Thank you for your purchase. Present your ticket QR code at the venue entrance.</p>
        <p style="margin-top:4px;">EasyTicket &mdash; support@easyticket.com</p>
    </div>

</div>
</body>
</html>
