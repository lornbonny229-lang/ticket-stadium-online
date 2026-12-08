<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Artisan;

Artisan::call('config:cache');
echo "✅ Config cached\n";

Artisan::call('route:cache');
echo "✅ Routes cached\n";

Artisan::call('view:cache');
echo "✅ Views cached\n";

echo "\n🚀 App optimized! All routes and config are now pre-compiled.";
echo "\n⏱ Bootstrap time: " . round((microtime(true) - LARAVEL_START) * 1000) . "ms";
