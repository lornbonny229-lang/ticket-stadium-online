<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

try {
    // Check if staff user already exists
    $existing = User::where('email', 'staff@stadium.com')->first();
    
    if ($existing) {
        echo "Staff user already exists!\n";
        echo "Email: staff@stadium.com\n";
        echo "Password: password\n";
    } else {
        $staff = User::create([
            'name' => 'Staff User',
            'email' => 'staff@stadium.com',
            'phone' => '+855-12-345-679',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'email_verified_at' => now(),
        ]);
        
        echo "Staff user created successfully!\n";
        echo "Email: staff@stadium.com\n";
        echo "Password: password\n";
        echo "ID: " . $staff->id . "\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
