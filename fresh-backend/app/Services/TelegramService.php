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
        $message = "🎉 <b>New Booking Confirmed!</b>\n\n";
        $message .= "📋 <b>Booking Number:</b> {$booking->booking_number}\n";
        $message .= "👤 <b>Customer:</b> {$booking->user->name}\n";
        $message .= "📧 <b>Email:</b> {$booking->user->email}\n\n";
        
        $message .= "🎫 <b>Event Details:</b>\n";
        $message .= "• Event: {$booking->event->event_name}\n";
        $message .= "• Stadium: {$booking->event->stadium->stadium_name}\n";
        $message .= "• Date: " . \Carbon\Carbon::parse($booking->event->event_date)->format('F j, Y g:i A') . "\n";
        $message .= "• Seats: {$booking->bookingDetails->count()}\n\n";
        
        $message .= "💰 <b>Payment:</b>\n";
        $message .= "• Amount: $" . number_format($booking->total_amount, 2) . "\n";
        $message .= "• Method: " . strtoupper(str_replace('_', ' ', $booking->payment->payment_method ?? 'N/A')) . "\n";
        $message .= "• Status: " . strtoupper($booking->payment->payment_status ?? $booking->booking_status) . "\n\n";
        
        $message .= "📅 Booking Time: " . $booking->created_at->format('F j, Y g:i A');
        
        return $this->sendMessage($message);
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
