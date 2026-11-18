<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\Schema;

echo "Checking if hero_banners table exists: ";
echo Schema::hasTable('hero_banners') ? "YES\n" : "NO\n";

echo "Checking if promotional_offers table exists: ";
echo Schema::hasTable('promotional_offers') ? "YES\n" : "NO\n";

if (Schema::hasTable('hero_banners')) {
    $count = DB::table('hero_banners')->count();
    echo "Hero banners count: $count\n";
}

if (Schema::hasTable('promotional_offers')) {
    $count = DB::table('promotional_offers')->count();
    echo "Promotional offers count: $count\n";
}
