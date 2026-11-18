<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            StadiumSeeder::class,
            EventSeeder::class,
            SeatSeeder::class,
            HomepageContentSeeder::class,
        ]);
    }
}
