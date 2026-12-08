<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: application/json');

$results = [];

// 1. Check table exists
$results['table_exists'] = \Illuminate\Support\Facades\Schema::hasTable('contact_messages');

// 2. Create if missing
if (!$results['table_exists']) {
    try {
        \Illuminate\Support\Facades\DB::statement("CREATE TABLE contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            subject VARCHAR(255),
            message TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at DATETIME,
            updated_at DATETIME
        )");
        $results['created'] = true;
    } catch (\Exception $e) {
        $results['create_error'] = $e->getMessage();
    }
}

// 3. Test insert
try {
    \Illuminate\Support\Facades\DB::table('contact_messages')->insert([
        'name' => 'puny', 'email' => 'lornbonny229@gmail.com',
        'subject' => 'Booking Issue', 'message' => "i can't booking bro",
        'is_read' => 0, 'created_at' => now(), 'updated_at' => now(),
    ]);
    $results['insert_ok'] = true;
    $results['count'] = \Illuminate\Support\Facades\DB::table('contact_messages')->count();
} catch (\Exception $e) {
    $results['insert_error'] = $e->getMessage();
}

// 4. Check route exists
$routes = collect(\Illuminate\Support\Facades\Route::getRoutes())->map(fn($r) => $r->uri());
$results['contact_route_exists'] = $routes->contains('api/contact');

echo json_encode($results, JSON_PRETTY_PRINT);
