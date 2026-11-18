<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== CHECKING EVENTS ===\n\n";

$events = App\Models\Event::with('stadium')->get();

echo "Total events in database: " . $events->count() . "\n\n";

if ($events->count() === 0) {
    echo "❌ NO EVENTS FOUND!\n";
    echo "You need to create events in the admin panel.\n";
} else {
    foreach ($events as $event) {
        echo "Event ID: " . $event->id . "\n";
        echo "Name: " . $event->event_name . "\n";
        echo "Status: " . $event->status . "\n";
        echo "Date: " . $event->event_date . "\n";
        echo "Stadium: " . ($event->stadium ? $event->stadium->stadium_name : 'N/A') . "\n";
        echo "Stadium ID: " . $event->stadium_id . "\n";
        echo str_repeat("-", 50) . "\n";
    }
}

echo "\n=== CHECKING STATUS VALUES ===\n\n";
$statusCounts = App\Models\Event::selectRaw('status, COUNT(*) as count')
    ->groupBy('status')
    ->get();

foreach ($statusCounts as $stat) {
    echo "Status '{$stat->status}': {$stat->count} events\n";
}

echo "\n=== TESTING API RESPONSE ===\n\n";
echo "Events with status='upcoming': " . App\Models\Event::where('status', 'upcoming')->count() . "\n";
echo "All events (no filter): " . App\Models\Event::count() . "\n";

echo "\n=== STADIUMS ===\n\n";
$stadiums = App\Models\Stadium::all();
echo "Total stadiums: " . $stadiums->count() . "\n";
foreach ($stadiums as $stadium) {
    echo "- ID: {$stadium->id}, Name: {$stadium->stadium_name}\n";
}

?>
