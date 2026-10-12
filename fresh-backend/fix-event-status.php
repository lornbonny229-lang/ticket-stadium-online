<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

try {
    // Update all events with old status values to new ones
    $updated = DB::table('events')
        ->where('status', 'active')
        ->update(['status' => 'upcoming']);
    
    echo "Updated {$updated} events from 'active' to 'upcoming'\n";
    
    $updated2 = DB::table('events')
        ->where('status', 'inactive')
        ->update(['status' => 'completed']);
    
    echo "Updated {$updated2} events from 'inactive' to 'completed'\n";
    
    // Show all events
    $events = DB::table('events')->get();
    echo "\nAll events:\n";
    echo "ID | Event Name | Status\n";
    echo "---|------------|--------\n";
    foreach ($events as $event) {
        echo "{$event->id} | {$event->event_name} | {$event->status}\n";
    }
    
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
