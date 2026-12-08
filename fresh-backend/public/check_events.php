<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
header('Content-Type: application/json');

$events = DB::table('events')
    ->join('stadiums','events.stadium_id','=','stadiums.id')
    ->select('events.id','events.event_name','events.status','events.event_date','stadiums.id as stadium_id','stadiums.stadium_name')
    ->orderBy('events.id')
    ->get();

$seatCounts = DB::table('seats')
    ->select('stadium_id', DB::raw('count(*) as seats'))
    ->groupBy('stadium_id')
    ->pluck('seats','stadium_id');

foreach ($events as &$e) {
    $e->seat_count = $seatCounts[$e->stadium_id] ?? 0;
}

echo json_encode(['events' => $events, 'total' => count($events)], JSON_PRETTY_PRINT);
