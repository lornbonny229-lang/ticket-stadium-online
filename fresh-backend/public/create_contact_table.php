<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: text/plain');

try {
    // Create table if not exists
    if (!\Illuminate\Support\Facades\Schema::hasTable('contact_messages')) {
        \Illuminate\Support\Facades\Schema::create('contact_messages', function ($table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('subject')->nullable();
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
        echo "✅ contact_messages table created!\n";
    } else {
        echo "ℹ️ contact_messages table already exists.\n";
    }

    // Add price column to seats if missing
    if (\Illuminate\Support\Facades\Schema::hasTable('seats') && !\Illuminate\Support\Facades\Schema::hasColumn('seats', 'price')) {
        \Illuminate\Support\Facades\Schema::table('seats', function ($table) {
            $table->decimal('price', 8, 2)->default(20.00)->after('status');
        });
        echo "✅ Added price column to seats table.\n";
    }

    // Add avatar column to users if missing
    if (\Illuminate\Support\Facades\Schema::hasTable('users') && !\Illuminate\Support\Facades\Schema::hasColumn('users', 'avatar')) {
        \Illuminate\Support\Facades\Schema::table('users', function ($table) {
            $table->string('avatar')->nullable()->after('phone');
        });
        echo "✅ Added avatar column to users table.\n";
    }

    echo "\n✅ All done! Time: " . round((microtime(true) - LARAVEL_START) * 1000) . "ms";
} catch (\Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
