<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        // Production has no well-known password and no demo customers.
        $production = app()->environment('production');
        $password = env('ADMIN_PASSWORD') ?: ($production ? Str::random(32) : 'password');

        User::create([
            'name' => 'Admin User',
            'email' => 'admin@stadium.com',
            'phone' => '+855-12-345-678',
            'password' => Hash::make($password),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        User::create([
            'name' => 'Staff User',
            'email' => 'staff@stadium.com',
            'phone' => '+855-12-345-679',
            'password' => Hash::make($password),
            'role' => 'staff',
            'email_verified_at' => now(),
        ]);

        if ($production) {
            return;
        }

        User::create([
            'name' => 'Demo Customer',
            'email' => 'customer@stadium.com',
            'phone' => '+855-98-765-432',
            'password' => Hash::make($password),
            'role' => 'customer',
            'email_verified_at' => now(),
        ]);

        User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'phone' => '+855-11-111-111',
            'password' => Hash::make($password),
            'role' => 'customer',
            'email_verified_at' => now(),
        ]);
    }
}
