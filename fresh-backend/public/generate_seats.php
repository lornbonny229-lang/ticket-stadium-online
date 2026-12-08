<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
header('Content-Type: application/json');

$results = [];

// Get all stadiums with no seats
$stadiums = DB::table('stadiums')->get();

foreach ($stadiums as $stadium) {
    $existing = DB::table('seats')->where('stadium_id', $stadium->id)->count();
    if ($existing > 0) {
        $results[] = ['stadium' => $stadium->stadium_name, 'skipped' => true, 'existing' => $existing];
        continue;
    }

    // Generate seats: sections A-F, rows 1-10, seats 1-20
    // VIP = sections A & B, Regular = C-F
    $seats = [];
    $sections = ['A','B','C','D','E','F'];
    $now = now();

    foreach ($sections as $section) {
        $isVip = in_array($section, ['A','B']);
        $price = $isVip ? 50 : 20;
        for ($row = 1; $row <= 10; $row++) {
            for ($seatNum = 1; $seatNum <= 20; $seatNum++) {
                $seats[] = [
                    'stadium_id'  => $stadium->id,
                    'seat_number' => $section . $row . '-' . str_pad($seatNum, 2, '0', STR_PAD_LEFT),
                    'section'     => $section,
                    'seat_type'   => $isVip ? 'VIP' : 'Regular',
                    'status'      => 'available',
                    'price'       => $price,
                    'created_at'  => $now,
                    'updated_at'  => $now,
                ];
            }
        }
    }

    // Insert in chunks
    foreach (array_chunk($seats, 100) as $chunk) {
        DB::table('seats')->insert($chunk);
    }

    $results[] = [
        'stadium' => $stadium->stadium_name,
        'generated' => count($seats),
        'vip' => count(array_filter($seats, fn($s) => $s['seat_type'] === 'VIP')),
        'regular' => count(array_filter($seats, fn($s) => $s['seat_type'] === 'Regular')),
    ];
}

echo json_encode(['success' => true, 'results' => $results]);
