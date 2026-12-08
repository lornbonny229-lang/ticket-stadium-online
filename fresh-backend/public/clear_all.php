<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: text/plain');

\Illuminate\Support\Facades\Artisan::call('config:clear');
echo "✅ Config cleared\n";
\Illuminate\Support\Facades\Artisan::call('route:clear');
echo "✅ Routes cleared\n";
\Illuminate\Support\Facades\Artisan::call('cache:clear');
echo "✅ Cache cleared\n";

// Verify telegram env
echo "\nTELEGRAM_BOT_TOKEN: " . (env('TELEGRAM_BOT_TOKEN') ? '✅ SET' : '❌ MISSING') . "\n";
echo "TELEGRAM_CHAT_ID: "   . (env('TELEGRAM_CHAT_ID')   ? '✅ ' . env('TELEGRAM_CHAT_ID') : '❌ MISSING') . "\n";
echo "\n🚀 Done! Time: " . round((microtime(true) - LARAVEL_START)*1000) . "ms";
