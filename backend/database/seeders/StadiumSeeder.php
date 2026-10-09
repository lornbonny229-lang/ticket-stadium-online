<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Stadium;

class StadiumSeeder extends Seeder
{
    public function run(): void
    {
        Stadium::create([
            'stadium_name' => 'Olympic National Stadium',
            'location' => 'Phnom Penh, Cambodia',
            'capacity' => 50000,
            'description' => 'The largest stadium in Cambodia, hosting major sporting events and concerts.',
        ]);

        Stadium::create([
            'stadium_name' => 'Independence Stadium',
            'location' => 'Sihanoukville, Cambodia',
            'capacity' => 35000,
            'description' => 'A modern multi-purpose stadium located in the coastal city of Sihanoukville.',
        ]);

        Stadium::create([
            'stadium_name' => 'Phnom Penh Sports Complex',
            'location' => 'Phnom Penh, Cambodia',
            'capacity' => 20000,
            'description' => 'A versatile sports complex perfect for various indoor and outdoor events.',
        ]);
    }
}
