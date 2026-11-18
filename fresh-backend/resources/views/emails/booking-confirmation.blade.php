<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Booking Confirmation</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
        }
        .content {
            padding: 30px;
        }
        .booking-number {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
            margin: 20px 0;
        }
        .detail-box {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e0e0e0;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .detail-label {
            color: #666;
            font-weight: 500;
        }
        .detail-value {
            color: #333;
            font-weight: 600;
        }
        .seats-list {
            margin: 15px 0;
        }
        .seat-item {
            background-color: #fff;
            padding: 10px;
            margin: 5px 0;
            border-left: 3px solid #667eea;
            border-radius: 3px;
        }
        .total-amount {
            font-size: 24px;
            color: #667eea;
            font-weight: bold;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #667eea;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            text-align: center;
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #666;
        }
        .success-icon {
            font-size: 48px;
            text-align: center;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎫 Booking Confirmed!</h1>
        </div>
        
        <div class="content">
            <div class="success-icon">✅</div>
            
            <p>Dear {{ $booking->user->name }},</p>
            
            <p>Thank you for your booking! Your tickets have been confirmed.</p>
            
            <div class="booking-number">
                {{ $booking->booking_number }}
            </div>
            
            <h2 style="color: #667eea;">Event Details</h2>
            <div class="detail-box">
                <div class="detail-row">
                    <span class="detail-label">Event:</span>
                    <span class="detail-value">{{ $booking->event->title }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Stadium:</span>
                    <span class="detail-value">{{ $booking->event->stadium->name }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Date:</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($booking->event->event_date)->format('F j, Y') }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Time:</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($booking->event->event_date)->format('g:i A') }}</span>
                </div>
            </div>
            
            <h2 style="color: #667eea;">Your Seats ({{ $booking->tickets->count() }})</h2>
            <div class="seats-list">
                @foreach($booking->tickets as $ticket)
                <div class="seat-item">
                    <strong>{{ $ticket->seat->section }} - Row {{ $ticket->seat->row }}, Seat {{ $ticket->seat->number }}</strong>
                    @if($ticket->seat->type === 'vip')
                        <span style="color: #FFD700;">⭐ VIP</span>
                    @endif
                    <br>
                    <small style="color: #666;">Ticket Code: {{ $ticket->ticket_code }}</small>
                </div>
                @endforeach
            </div>
            
            <h2 style="color: #667eea;">Payment Summary</h2>
            <div class="detail-box">
                <div class="detail-row">
                    <span class="detail-label">Subtotal:</span>
                    <span class="detail-value">${{ number_format($booking->total_amount - ($booking->payment->service_fee ?? 0) - ($booking->payment->tax ?? 0), 2) }}</span>
                </div>
                @if($booking->payment && $booking->payment->service_fee)
                <div class="detail-row">
                    <span class="detail-label">Service Fee:</span>
                    <span class="detail-value">${{ number_format($booking->payment->service_fee, 2) }}</span>
                </div>
                @endif
                @if($booking->payment && $booking->payment->tax)
                <div class="detail-row">
                    <span class="detail-label">Tax:</span>
                    <span class="detail-value">${{ number_format($booking->payment->tax, 2) }}</span>
                </div>
                @endif
                <div class="detail-row">
                    <span class="detail-label">Total Paid:</span>
                    <span class="total-amount">${{ number_format($booking->total_amount, 2) }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Payment Method:</span>
                    <span class="detail-value">{{ strtoupper(str_replace('_', ' ', $booking->payment->payment_method ?? 'N/A')) }}</span>
                </div>
            </div>
            
            <div style="text-align: center;">
                <a href="{{ config('app.frontend_url') }}/my-bookings/{{ $booking->id }}" class="button">
                    View Booking Details
                </a>
            </div>
            
            <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <strong>⚠️ Important Reminders:</strong>
                <ul style="margin: 10px 0;">
                    <li>Please arrive at least 30 minutes before the event</li>
                    <li>Bring a valid ID for entry verification</li>
                    <li>Present your ticket QR code at the entrance</li>
                    <li>This ticket is non-refundable and non-transferable</li>
                </ul>
            </div>
            
            <p>If you have any questions, please contact our support team.</p>
            
            <p>Thank you for choosing EasyTicket!</p>
        </div>
        
        <div class="footer">
            <p>© {{ date('Y') }} EasyTicket – Online Ticket Booking System. All rights reserved.</p>
            <p>This is an automated email, please do not reply.</p>
        </div>
    </div>
</body>
</html>
