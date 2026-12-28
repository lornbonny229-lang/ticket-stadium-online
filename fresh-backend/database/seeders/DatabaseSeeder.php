<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Runs on every start of the deployed app, so only fill an empty database.
        if (User::query()->exists()) {
            return;
        }

        // All or nothing: a half-seeded database would never be completed.
        DB::transaction(function () {
            $this->call([
                AdminUserSeeder::class,
                StadiumSeeder::class,
                EventSeeder::class,
                SeatSeeder::class,
                HomepageContentSeeder::class,
            ]);
        });
    }
}
