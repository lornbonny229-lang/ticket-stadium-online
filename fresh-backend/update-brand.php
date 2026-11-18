<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\HomepageSection;

HomepageSection::where('section_key', 'about')->update([
    'title'       => 'About EasyTicket',
    'subtitle'    => "Cambodia's Premier Ticket Platform",
    'description' => "EasyTicket is Cambodia's premier online ticket booking system. Book seats for athletics, football, SEA Games and more — instant e-tickets, secure payment.",
]);

HomepageSection::where('section_key', 'hero')->update([
    'title'       => 'The Game Ticket became easy',
    'subtitle'    => 'EasyTicket – Online Ticket Booking System',
    'description' => "ទិញសំបុត្រកីឡានៅកម្ពុជា — Book tickets for athletics, football & more. Instant e-tickets, secure payment, seat selection.",
]);

echo "Brand updated to EasyTicket successfully!\n";
