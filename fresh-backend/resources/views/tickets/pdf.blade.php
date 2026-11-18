<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Ticket - {{ $booking->booking_number }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f5f5f5;
        }

        .print-button-container {
            text-align: center;
            margin-bottom: 20px;
            padding: 15px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .print-button {
            background: #667eea;
            color: white;
            border: none;
            padding: 12px 30px;
            font-size: 16px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
        }

        .print-button:hover {
            background: #5568d3;
        }

        .instruction-text {
            margin-top: 10px;
            color: #666;
            font-size: 14px;
        }

        @media print {
            .print-button-container {
                display: none;
            }
            body {
                background: white;
                padding: 0;
            }
        }
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f5f5f5;
        }

        .ticket-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .ticket-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }

        .ticket-header h1 {
            font-size: 32px;
            margin-bottom: 10px;
        }

        .ticket-header .booking-number {
            font-size: 18px;
            opacity: 0.9;
            letter-spacing: 2px;
        }

        .ticket-body {
            padding: 30px;
        }

        .section {
            margin-bottom: 25px;
            padding-bottom: 20px;
            border-bottom: 2px dashed #e0e0e0;
        }

        .section:last-child {
            border-bottom: none;
        }

        .section-title {
            font-size: 14px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
            font-weight: bold;
        }

        .section-content {
            font-size: 18px;
            color: #333;
            font-weight: 600;
        }

        .event-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
        }

        .event-title {
            font-size: 24px;
            color: #333;
            margin-bottom: 15px;
            font-weight: bold;
        }

        .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding: 8px 0;
        }

        .detail-label {
            color: #666;
            font-size: 14px;
        }

        .detail-value {
            color: #333;
            font-weight: 600;
            font-size: 14px;
        }

        .seats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }

        .seat-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }

        .seat-number {
            font-size: 18px;
            font-weight: bold;
            color: #333;
            margin-bottom: 5px;
        }

        .seat-type {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
        }

        .seat-code {
            font-size: 11px;
            color: #999;
            margin-top: 5px;
            font-family: monospace;
        }

        .price-summary {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
        }

        .price-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
        }

        .price-row.total {
            font-size: 18px;
            font-weight: bold;
            color: #333;
            padding-top: 10px;
            border-top: 2px solid #ddd;
            margin-top: 10px;
        }

        .qr-section {
            text-align: center;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            margin-top: 20px;
        }

        .qr-code {
            width: 200px;
            height: 200px;
            margin: 0 auto 15px;
            background: white;
            padding: 10px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: #999;
        }

        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #e0e0e0;
            margin-top: 20px;
        }

        .terms {
            font-size: 11px;
            color: #999;
            margin-top: 15px;
            line-height: 1.6;
        }

        .status-badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .status-confirmed {
            background: #d4edda;
            color: #155724;
        }

        .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            color: rgba(0, 0, 0, 0.03);
            z-index: 0;
            pointer-events: none;
        }
    </style>
</head>
<body>
    <!-- Print Button (hidden when printing) -->
    <div class="print-button-container">
        <button onclick="window.print()" class="print-button">
            🖨️ Print / Save as PDF
        </button>
        <div class="instruction-text">
            Click the button above to print this ticket or save it as PDF using your browser's print dialog
        </div>
    </div>

    <div class="watermark">TICKET</div>
    
    <div class="ticket-container">
        <!-- Header -->
        <div class="ticket-header">
            <h1>🎫 Stadium Ticket</h1>
            <div class="booking-number">{{ $booking->booking_number }}</div>
            @if($booking->ticket)
            <div style="margin-top: 10px; font-size: 14px; opacity: 0.9;">
                Ticket Code: {{ $booking->ticket->ticket_code }}
            </div>
            @endif
        </div>

        <!-- Body -->
        <div class="ticket-body">
            <!-- Event Details -->
            <div class="event-details">
                <div class="event-title">{{ $booking->event->event_name }}</div>
                
                <div class="detail-row">
                    <span class="detail-label">📍 Stadium</span>
                    <span class="detail-value">{{ $booking->event->stadium->name }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">📅 Date</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($booking->event->event_date)->format('F j, Y') }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">🕐 Time</span>
                    <span class="detail-value">{{ $booking->event->start_time ?? \Carbon\Carbon::parse($booking->event->event_date)->format('g:i A') }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">📌 Status</span>
                    <span class="detail-value">
                        <span class="status-badge status-confirmed">{{ strtoupper($booking->booking_status) }}</span>
                    </span>
                </div>
            </div>

            <!-- Customer Information -->
            <div class="section">
                <div class="section-title">Customer Information</div>
                <div class="detail-row">
                    <span class="detail-label">Name</span>
                    <span class="detail-value">{{ $booking->user->name }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Email</span>
                    <span class="detail-value">{{ $booking->user->email }}</span>
                </div>
            </div>

            <!-- Seat Information -->
            <div class="section">
                <div class="section-title">Seat Details ({{ $booking->bookingDetails->count() }} Tickets)</div>
                <div class="seats-grid">
                    @foreach($booking->bookingDetails as $detail)
                    <div class="seat-card">
                        <div class="seat-number">
                            {{ $detail->seat->section }} - Row {{ $detail->seat->row }}, Seat {{ $detail->seat->seat_number }}
                        </div>
                        <div class="seat-type">
                            {{ $detail->seat->seat_type === 'vip' ? '⭐ VIP' : 'Regular' }}
                        </div>
                        <div class="seat-code">Seat ID: {{ $detail->seat->id }}</div>
                    </div>
                    @endforeach
                </div>
            </div>

            <!-- Payment Summary -->
            <div class="price-summary">
                <div class="section-title">Payment Summary</div>
                <div class="price-row">
                    <span>Subtotal</span>
                    <span>${{ number_format($booking->total_amount - ($booking->payment->service_fee ?? 0) - ($booking->payment->tax ?? 0), 2) }}</span>
                </div>
                @if($booking->payment && $booking->payment->service_fee)
                <div class="price-row">
                    <span>Service Fee</span>
                    <span>${{ number_format($booking->payment->service_fee, 2) }}</span>
                </div>
                @endif
                @if($booking->payment && $booking->payment->tax)
                <div class="price-row">
                    <span>Tax</span>
                    <span>${{ number_format($booking->payment->tax, 2) }}</span>
                </div>
                @endif
                <div class="price-row total">
                    <span>Total Paid</span>
                    <span>${{ number_format($booking->total_amount, 2) }}</span>
                </div>
                <div class="detail-row" style="margin-top: 10px;">
                    <span class="detail-label">Payment Method</span>
                    <span class="detail-value">{{ strtoupper(str_replace('_', ' ', $booking->payment->payment_method ?? 'N/A')) }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Payment Date</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($booking->payment->created_at)->format('F j, Y g:i A') }}</span>
                </div>
            </div>

            <!-- QR Code Section -->
            <div class="qr-section">
                <div class="section-title">Scan QR Code at Entry</div>
                <div class="qr-code">
                    [QR Code: {{ $booking->booking_number }}]
                </div>
                <div style="font-size: 12px; color: #666;">
                    Present this QR code at the stadium entrance
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div>EasyTicket – Online Ticket Booking System</div>
            <div style="margin-top: 5px;">Booking Date: {{ \Carbon\Carbon::parse($booking->created_at)->format('F j, Y g:i A') }}</div>
            
            <div class="terms">
                <strong>Terms & Conditions:</strong> This ticket is non-refundable and non-transferable. 
                Please arrive at least 30 minutes before the event starts. 
                Valid ID must be presented at the entrance. 
                Management reserves the right to refuse entry.
            </div>
        </div>
    </div>
</body>
</html>
