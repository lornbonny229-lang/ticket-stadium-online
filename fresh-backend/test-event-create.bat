@echo off
echo ===================================
echo Testing Event Creation Fix
echo ===================================
echo.

cd /d "d:\ticket stadium online\fresh-backend"

echo Step 1: Checking database...
php artisan tinker --execute="echo 'Stadiums: ' . App\Models\Stadium::count() . PHP_EOL; echo 'Events: ' . App\Models\Event::count() . PHP_EOL;"

echo.
echo Step 2: Testing event creation via command...
php artisan tinker --execute="$event = App\Models\Event::create(['stadium_id' => 1, 'event_name' => 'Test Event CLI', 'description' => 'Test', 'event_date' => '2026-12-01', 'start_time' => '19:00', 'end_time' => '22:00', 'ticket_price' => 50, 'status' => 'upcoming']); echo 'Event created: ' . $event->id . PHP_EOL;"

echo.
echo Step 3: Listing all events...
php artisan tinker --execute="App\Models\Event::all()->each(function($e) { echo $e->id . ': ' . $e->event_name . ' - ' . $e->status . PHP_EOL; });"

echo.
echo ===================================
echo Test Complete!
echo ===================================
pause
