<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
header('Content-Type: application/json');
$promos = DB::table('promotional_offers')->get();
echo json_encode(['count' => count($promos), 'data' => $promos]);
