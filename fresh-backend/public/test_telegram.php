<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: application/json');

$results = [];

// Check env values
$results['TELEGRAM_BOT_TOKEN'] = substr(env('TELEGRAM_BOT_TOKEN',''), 0, 20) . '...';
$results['TELEGRAM_CHAT_ID']   = env('TELEGRAM_CHAT_ID', 'NOT SET');

// Check site setting
$results['site_setting_chat_id'] = \App\Models\SiteSetting::get('telegram_chat_id', 'NOT SET');

// Try sending via TelegramService
$service = new \App\Services\TelegramService();
$results['send_result'] = $service->sendMessage("🧪 <b>Test from EasyTicket</b>\n\nTelegram payment alerts are working!\n📅 " . now()->format('Y-m-d H:i:s'));

// Check last payment
$lastPayment = \Illuminate\Support\Facades\DB::table('payments')
    ->join('bookings','payments.booking_id','=','bookings.id')
    ->join('users','bookings.user_id','=','users.id')
    ->select('payments.*','bookings.booking_number','users.name','users.email')
    ->orderBy('payments.created_at','desc')
    ->first();

$results['last_payment'] = $lastPayment ? [
    'booking' => $lastPayment->booking_number,
    'amount'  => $lastPayment->amount,
    'status'  => $lastPayment->payment_status,
    'date'    => $lastPayment->created_at,
] : 'No payments found';

echo json_encode($results, JSON_PRETTY_PRINT);
