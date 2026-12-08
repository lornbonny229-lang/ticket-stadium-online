<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: text/plain');

// Step 1: Run migrations
\Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
echo \Illuminate\Support\Facades\Artisan::output();

// Step 2: Generate seats for stadiums with none
$stadiums = DB::table('stadiums')->get();
$results = [];

foreach ($stadiums as $stadium) {
    $existing = DB::table('seats')->where('stadium_id', $stadium->id)->count();
    if ($existing > 0) {
        // Update price on existing seats if 0
        DB::table('seats')->where('stadium_id', $stadium->id)->where('price', 0)
            ->where('seat_type', 'VIP')->update(['price' => 50.00]);
        DB::table('seats')->where('stadium_id', $stadium->id)->where('price', 0)
            ->where('seat_type', 'Regular')->update(['price' => 20.00]);
        echo "✅ {$stadium->stadium_name}: already has {$existing} seats (prices updated)\n";
        continue;
    }

    $seats = [];
    $now = now();
    foreach (['A','B','C','D','E','F'] as $section) {
        $isVip = in_array($section, ['A','B']);
        for ($row = 1; $row <= 10; $row++) {
            for ($num = 1; $num <= 20; $num++) {
                $seats[] = [
                    'stadium_id'  => $stadium->id,
                    'seat_number' => $section . $row . '-' . str_pad($num, 2, '0', STR_PAD_LEFT),
                    'section'     => $section,
                    'seat_type'   => $isVip ? 'VIP' : 'Regular',
                    'status'      => 'available',
                    'price'       => $isVip ? 50.00 : 20.00,
                    'created_at'  => $now,
                    'updated_at'  => $now,
                ];
            }
        }
    }
    foreach (array_chunk($seats, 200) as $chunk) {
        DB::table('seats')->insert($chunk);
    }
    echo "✅ {$stadium->stadium_name}: generated " . count($seats) . " seats\n";
}

// Step 3: Summary
$total = DB::table('seats')->count();
$stadiumCount = DB::table('stadiums')->count();
echo "\n🎉 Done! Total: {$total} seats across {$stadiumCount} stadiums\n";
echo "⏱ Time: " . round((microtime(true) - LARAVEL_START) * 1000) . "ms\n";
