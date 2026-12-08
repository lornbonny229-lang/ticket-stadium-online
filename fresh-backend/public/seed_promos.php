<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
header('Content-Type: application/json');

// Clear existing
DB::table('promotional_offers')->delete();

$now = now();
$promos = [
    [
        'title' => 'Early Bird Special',
        'description' => 'Book your tickets at least 7 days in advance and save big on all events.',
        'discount_text' => '20% OFF',
        'badge_text' => 'EARLY BIRD',
        'badge_color' => '#fbbf24',
        'code' => 'EARLY20',
        'valid_from' => $now->copy()->subDay()->format('Y-m-d'),
        'valid_until' => $now->copy()->addMonths(3)->format('Y-m-d'),
        'is_active' => 1,
        'display_order' => 1,
        'created_at' => $now,
        'updated_at' => $now,
    ],
    [
        'title' => 'VIP Upgrade Deal',
        'description' => 'Upgrade any Regular seat to VIP for a special discounted price. Limited seats available.',
        'discount_text' => '15% OFF VIP',
        'badge_text' => 'VIP DEAL',
        'badge_color' => '#8b5cf6',
        'code' => 'VIP15',
        'valid_from' => $now->copy()->subDay()->format('Y-m-d'),
        'valid_until' => $now->copy()->addMonths(2)->format('Y-m-d'),
        'is_active' => 1,
        'display_order' => 2,
        'created_at' => $now,
        'updated_at' => $now,
    ],
    [
        'title' => 'Group Booking Discount',
        'description' => 'Book 5 or more tickets together and enjoy a group discount on all events.',
        'discount_text' => '10% OFF',
        'badge_text' => 'GROUP',
        'badge_color' => '#10b981',
        'code' => 'GROUP10',
        'valid_from' => $now->copy()->subDay()->format('Y-m-d'),
        'valid_until' => $now->copy()->addMonths(4)->format('Y-m-d'),
        'is_active' => 1,
        'display_order' => 3,
        'created_at' => $now,
        'updated_at' => $now,
    ],
];

DB::table('promotional_offers')->insert($promos);
echo json_encode(['success' => true, 'inserted' => count($promos), 'data' => DB::table('promotional_offers')->get()]);
