<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramService
{
    private $botToken;
    private $chatId;
    
    public function __construct()
    {
        $this->botToken = env('TELEGRAM_BOT_TOKEN');
        $this->chatId = env('TELEGRAM_CHAT_ID') ?: \App\Models\SiteSetting::get('telegram_chat_id');
    }
    
    /**
     * Send a message to Telegram
     */
    public function sendMessage($message, $parseMode = 'HTML')
    {
        if (!$this->botToken || !$this->chatId) {
            Log::warning('Telegram credentials not configured');
            return false;
        }
        
        try {
            $url = "https://api.telegram.org/bot{$this->botToken}/sendMessage";
            
            $response = Http::post($url, [
                'chat_id' => $this->chatId,
                'text' => $message,
                'parse_mode' => $parseMode
            ]);
            
            return $response->successful();
            
        } catch (\Exception $e) {
            Log::error('Telegram notification failed: ' . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Send booking confirmation notification
     */
    public function sendBookingConfirmation($booking)
    {
        try {
            $message = "🎉 <b>New Booking Confirmed!</b>\n\n";
            $message .= "📋 <b>Booking:</b> " . ($booking->booking_number ?? '#'.$booking->id) . "\n";
            $message .= "👤 <b>Customer:</b> " . ($booking->user->name ?? 'N/A') . "\n";
            $message .= "📧 <b>Email:</b> " . ($booking->user->email ?? 'N/A') . "\n\n";
            $message .= "🎫 <b>Event:</b> " . ($booking->event->event_name ?? 'N/A') . "\n";
            $message .= "🏟️ <b>Stadium:</b> " . ($booking->event->stadium->stadium_name ?? 'N/A') . "\n";
            $message .= "📅 <b>Date:</b> " . ($booking->event->event_date ? \Carbon\Carbon::parse($booking->event->event_date)->format('d M Y') : 'N/A') . "\n";
            $message .= "💺 <b>Seats:</b> " . ($booking->bookingDetails ? $booking->bookingDetails->count() : 'N/A') . "\n\n";
            $message .= "💰 <b>Amount:</b> $" . number_format($booking->total_amount ?? 0, 2) . "\n";

            // Safely get payment info
            $payment = $booking->payment ?? $booking->payments()->first() ?? null;
            if ($payment) {
                $message .= "💳 <b>Method:</b> " . strtoupper(str_replace('_', ' ', $payment->payment_method ?? 'N/A')) . "\n";
                $message .= "✅ <b>Status:</b> " . strtoupper($payment->payment_status ?? 'COMPLETED') . "\n";
            } else {
                $message .= "✅ <b>Status:</b> CONFIRMED\n";
            }

            $message .= "\n⏰ " . now()->format('d M Y H:i');

            return $this->sendMessage($message);
        } catch (\Exception $e) {
            Log::error('TelegramService::sendBookingConfirmation error: ' . $e->getMessage());
            // Try a simple fallback message
            return $this->sendMessage("🎉 New booking confirmed! Booking #" . ($booking->id ?? '?') . " — $" . number_format($booking->total_amount ?? 0, 2));
        }
    }
    
    /**
     * Send booking cancellation notification
     */
    public function sendBookingCancellation($booking)
    {
        $message = "❌ <b>Booking Cancelled</b>\n\n";
        $message .= "📋 <b>Booking Number:</b> {$booking->booking_number}\n";
        $message .= "👤 <b>Customer:</b> {$booking->user->name}\n";
        $message .= "🎫 <b>Event:</b> {$booking->event->event_name}\n";
        $message .= "💰 <b>Amount:</b> $" . number_format($booking->total_amount, 2) . "\n";
        $message .= "📋 <b>Status:</b> " . strtoupper($booking->booking_status) . "\n";
        $message .= "📅 <b>Cancelled At:</b> " . now()->format('F j, Y g:i A');
        
        return $this->sendMessage($message);
    }
    
    /**
     * Send daily summary
     */
    public function sendDailySummary($stats)
    {
        $message = "📊 <b>Daily Summary</b>\n";
        $message .= "📅 " . now()->format('F j, Y') . "\n\n";
        $message .= "🎫 <b>Bookings:</b> {$stats['bookings']}\n";
        $message .= "💰 <b>Revenue:</b> $" . number_format($stats['revenue'], 2) . "\n";
        $message .= "👥 <b>New Users:</b> {$stats['new_users']}\n";
        $message .= "🏟️ <b>Events:</b> {$stats['active_events']}\n";
        
        return $this->sendMessage($message);
    }
}
