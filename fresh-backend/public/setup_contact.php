<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: text/plain');

$ok = [];
$errors = [];

// 1. Clear all caches
try {
    \Illuminate\Support\Facades\Artisan::call('config:clear');
    \Illuminate\Support\Facades\Artisan::call('route:clear');
    \Illuminate\Support\Facades\Artisan::call('cache:clear');
    $ok[] = "✅ Caches cleared";
} catch (\Exception $e) { $errors[] = "Cache clear: " . $e->getMessage(); }

// 2. Create contact_messages table
try {
    if (!\Illuminate\Support\Facades\Schema::hasTable('contact_messages')) {
        \Illuminate\Support\Facades\DB::statement("
            CREATE TABLE contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                subject VARCHAR(255),
                message TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at DATETIME,
                updated_at DATETIME
            )
        ");
        $ok[] = "✅ contact_messages table created";
    } else {
        $ok[] = "ℹ️ contact_messages table already exists";
    }
} catch (\Exception $e) { $errors[] = "Table create: " . $e->getMessage(); }

// 3. Test insert
try {
    \Illuminate\Support\Facades\DB::table('contact_messages')->insert([
        'name' => 'Test',
        'email' => 'test@test.com',
        'subject' => 'Test',
        'message' => 'Setup test message',
        'is_read' => 0,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    \Illuminate\Support\Facades\DB::table('contact_messages')->where('email','test@test.com')->delete();
    $ok[] = "✅ Insert + delete test passed";
} catch (\Exception $e) { $errors[] = "Insert test: " . $e->getMessage(); }

// 4. Add avatar to users if missing
try {
    if (!\Illuminate\Support\Facades\Schema::hasColumn('users', 'avatar')) {
        \Illuminate\Support\Facades\DB::statement("ALTER TABLE users ADD COLUMN avatar VARCHAR(255)");
        $ok[] = "✅ Added avatar column to users";
    }
} catch (\Exception $e) { /* already exists */ }

// 5. Add price to seats if missing
try {
    if (!\Illuminate\Support\Facades\Schema::hasColumn('seats', 'price')) {
        \Illuminate\Support\Facades\DB::statement("ALTER TABLE seats ADD COLUMN price DECIMAL(8,2) DEFAULT 20.00");
        $ok[] = "✅ Added price column to seats";
    }
} catch (\Exception $e) { /* already exists */ }

foreach ($ok as $msg) echo $msg . "\n";
if ($errors) { echo "\n"; foreach ($errors as $e) echo "❌ " . $e . "\n"; }
echo "\n⏱ Done in " . round((microtime(true) - LARAVEL_START) * 1000) . "ms";
