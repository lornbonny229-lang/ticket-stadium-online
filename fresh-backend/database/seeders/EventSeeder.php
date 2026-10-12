<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Event;
use Carbon\Carbon;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        Event::create([
            'stadium_id' => 1,
            'event_name' => 'AFF Championship Final 2024',
            'description' => 'The biggest football tournament in Southeast Asia. Watch as national teams compete for glory.',
            'event_date' => Carbon::now()->addDays(30)->format('Y-m-d'),
            'start_time' => '19:00:00',
            'end_time' => '22:00:00',
            'ticket_price' => 25.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/3b82f6/ffffff?text=Football+Championship',
        ]);

        Event::create([
            'stadium_id' => 1,
            'event_name' => 'SEA Games 2024 Opening Ceremony',
            'description' => 'Experience the grand opening ceremony of the Southeast Asian Games with spectacular performances.',
            'event_date' => Carbon::now()->addDays(45)->format('Y-m-d'),
            'start_time' => '18:00:00',
            'end_time' => '21:00:00',
            'ticket_price' => 50.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/10b981/ffffff?text=SEA+Games',
        ]);

        Event::create([
            'stadium_id' => 2,
            'event_name' => 'Rock Concert Night',
            'description' => 'An electrifying rock concert featuring international and local artists.',
            'event_date' => Carbon::now()->addDays(20)->format('Y-m-d'),
            'start_time' => '20:00:00',
            'end_time' => '23:30:00',
            'ticket_price' => 35.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/8b5cf6/ffffff?text=Rock+Concert',
        ]);

        Event::create([
            'stadium_id' => 2,
            'event_name' => 'International Athletics Championship',
            'description' => 'Watch world-class athletes compete in track and field events.',
            'event_date' => Carbon::now()->addDays(60)->format('Y-m-d'),
            'start_time' => '14:00:00',
            'end_time' => '18:00:00',
            'ticket_price' => 20.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/ef4444/ffffff?text=Athletics',
        ]);

        Event::create([
            'stadium_id' => 3,
            'event_name' => 'K-Pop Festival 2024',
            'description' => 'The ultimate K-Pop experience with top Korean artists performing live.',
            'event_date' => Carbon::now()->addDays(15)->format('Y-m-d'),
            'start_time' => '19:00:00',
            'end_time' => '22:30:00',
            'ticket_price' => 75.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/ec4899/ffffff?text=K-Pop+Festival',
        ]);

        Event::create([
            'stadium_id' => 3,
            'event_name' => 'Boxing Championship Night',
            'description' => 'Professional boxing matches featuring championship bouts and rising stars.',
            'event_date' => Carbon::now()->addDays(40)->format('Y-m-d'),
            'start_time' => '20:00:00',
            'end_time' => '23:00:00',
            'ticket_price' => 30.00,
            'status' => 'upcoming',
            'event_image' => 'https://via.placeholder.com/800x400/f59e0b/ffffff?text=Boxing',
        ]);
    }
}
