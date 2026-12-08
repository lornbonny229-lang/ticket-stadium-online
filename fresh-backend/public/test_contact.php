<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: application/json');

// Check table exists
$tableExists = \Illuminate\Support\Facades\Schema::hasTable('contact_messages');

// Try inserting a test message
$inserted = false;
$error = null;
try {
    \Illuminate\Support\Facades\DB::table('contact_messages')->insert([
        'name' => 'Test User',
        'email' => 'test@test.com',
        'subject' => 'Test',
        'message' => 'Test message',
        'is_read' => false,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $inserted = true;
} catch (\Exception $e) {
    $error = $e->getMessage();
}

$count = \Illuminate\Support\Facades\DB::table('contact_messages')->count();

echo json_encode([
    'table_exists' => $tableExists,
    'insert_ok' => $inserted,
    'error' => $error,
    'total_messages' => $count,
]);
