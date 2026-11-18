<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Stadium;
use Illuminate\Support\Facades\Validator;

echo "=== TESTING EVENT CREATION ===\n\n";

// Get first stadium
$stadium = Stadium::first();

if (!$stadium) {
    echo "❌ No stadiums found! Create stadiums first.\n";
    exit(1);
}

echo "✓ Using stadium: {$stadium->stadium_name} (ID: {$stadium->id})\n\n";

// Simulate form data
$testData = [
    'stadium_id' => $stadium->id,
    'event_name' => 'Test Event',
    'description' => 'This is a test event',
    'event_date' => '2026-12-01',
    'start_time' => '18:00',
    'end_time' => '21:00',
    'ticket_price' => 50,
    'status' => 'upcoming',
    'event_image' => null
];

echo "Test data:\n";
print_r($testData);
echo "\n";

// Validate
$validator = Validator::make($testData, [
    'stadium_id' => 'required|exists:stadiums,id',
    'event_name' => 'required|string|max:255',
    'description' => 'nullable|string',
    'event_date' => 'required|date',
    'start_time' => 'required',
    'end_time' => 'required',
    'ticket_price' => 'required|numeric|min:0',
    'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
    'event_image' => 'nullable|string',
]);

if ($validator->fails()) {
    echo "❌ VALIDATION FAILED:\n";
    foreach ($validator->errors()->all() as $error) {
        echo "  - $error\n";
    }
    exit(1);
}

echo "✓ Validation passed!\n\n";

// Try to create
try {
    $event = \App\Models\Event::create($testData);
    echo "✓ Event created successfully!\n";
    echo "  ID: {$event->id}\n";
    echo "  Name: {$event->event_name}\n";
} catch (\Exception $e) {
    echo "❌ Failed to create event: " . $e->getMessage() . "\n";
}
