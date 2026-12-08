<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
header('Content-Type: application/json');

$event = DB::table('events')->where('id', 20)->first();
$stadiumId = $event?->stadium_id;
$seatCount = DB::table('seats')->where('stadium_id', $stadiumId)->count();
$events = DB::table('events')->select('id','event_name','stadium_id')->get();
$stadiums = DB::table('stadiums')->select('id','stadium_name','capacity')->get();
$seatsPerStadium = DB::table('seats')->select('stadium_id', DB::raw('count(*) as total'))->groupBy('stadium_id')->get();

echo json_encode([
    'event_20' => $event,
    'stadium_id' => $stadiumId,
    'seats_for_stadium' => $seatCount,
    'all_events' => $events,
    'all_stadiums' => $stadiums,
    'seats_per_stadium' => $seatsPerStadium,
]);
