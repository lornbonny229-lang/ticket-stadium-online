<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

\Illuminate\Support\Facades\Artisan::call('config:clear');
echo "Config cleared\n";
\Illuminate\Support\Facades\Artisan::call('cache:clear');
echo "Cache cleared\n";
\Illuminate\Support\Facades\Artisan::call('route:list', ['--path' => 'payments']);
echo \Illuminate\Support\Facades\Artisan::output();

// Verify SDK installed
echo "\nSDK check: ";
echo class_exists('KHQR\BakongKHQR') ? "fidele007/bakong-khqr-php FOUND ✅" : "SDK NOT FOUND ❌";

// Verify token in env
echo "\nBAKONG_API_TOKEN: ";
$token = env('BAKONG_API_TOKEN');
echo $token ? substr($token, 0, 30) . '... ✅' : 'NOT SET ❌';
