<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Event;
use Carbon\Carbon;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        // ── FOOTBALL ─────────────────────────────────────────────────────

        Event::firstOrCreate(
            ['event_name' => 'AFF Championship Final 2024'],
            [
                'stadium_id'  => 1,
                'description' => 'The biggest football tournament in Southeast Asia. Watch national teams battle for the championship title at the Olympic National Stadium.',
                'event_date'  => Carbon::now()->addDays(30)->format('Y-m-d'),
                'start_time'  => '19:00:00',
                'end_time'    => '22:00:00',
                'ticket_price'=> 25.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'Cambodia Premier League Final'],
            [
                'stadium_id'  => 4,
                'description' => 'The grand finale of the Cambodia Premier League season. Two top clubs compete for national glory at the magnificent Morodok Techo National Stadium.',
                'event_date'  => Carbon::now()->addDays(22)->format('Y-m-d'),
                'start_time'  => '18:00:00',
                'end_time'    => '21:00:00',
                'ticket_price'=> 15.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
            ]
        );

        // ── ATHLETICS ─────────────────────────────────────────────────────

        Event::firstOrCreate(
            ['event_name' => 'Cambodia National Athletics Championship 2024'],
            [
                'stadium_id'  => 4,
                'description' => 'The premier athletics event in Cambodia. Watch elite sprinters, marathon runners, high jumpers and field athletes compete for national titles at Morodok Techo Stadium. Events include 100m, 200m, 400m, 800m, 4x100m relay, long jump, high jump, shot put and javelin.',
                'event_date'  => Carbon::now()->addDays(45)->format('Y-m-d'),
                'start_time'  => '08:00:00',
                'end_time'    => '18:00:00',
                'ticket_price'=> 10.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'SEA Games 2024 – Athletics Finals'],
            [
                'stadium_id'  => 1,
                'description' => 'Southeast Asia\'s greatest athletics showdown. World-class athletes from 11 nations compete in track and field finals at the Olympic National Stadium. Featuring 100m sprint finals, 4x400m relays, pole vault, triple jump and decathlon.',
                'event_date'  => Carbon::now()->addDays(60)->format('Y-m-d'),
                'start_time'  => '09:00:00',
                'end_time'    => '19:00:00',
                'ticket_price'=> 20.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'Battambang 100m Sprint Classic'],
            [
                'stadium_id'  => 6,
                'description' => 'Cambodia\'s fastest meet — the premier sprint competition at Battambang Athletics Arena. Featuring 100m, 200m and 400m sprint events. Top Cambodian and regional sprinters battle for podium glory.',
                'event_date'  => Carbon::now()->addDays(35)->format('Y-m-d'),
                'start_time'  => '07:30:00',
                'end_time'    => '17:00:00',
                'ticket_price'=> 8.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'International Track & Field Invitational'],
            [
                'stadium_id'  => 4,
                'description' => 'An elite international invitational bringing top track and field athletes from across Asia to Phnom Penh. Events include 110m hurdles, steeplechase, discus, hammer throw, long jump and high jump finals.',
                'event_date'  => Carbon::now()->addDays(75)->format('Y-m-d'),
                'start_time'  => '10:00:00',
                'end_time'    => '20:00:00',
                'ticket_price'=> 30.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'Angkor Marathon & Athletics Festival'],
            [
                'stadium_id'  => 5,
                'description' => 'Run through the ancient temples of Angkor in this iconic marathon event starting and finishing at Siem Reap International Stadium. Also features 5K, 10K, half marathon and junior athletics competitions.',
                'event_date'  => Carbon::now()->addDays(50)->format('Y-m-d'),
                'start_time'  => '05:30:00',
                'end_time'    => '14:00:00',
                'ticket_price'=> 35.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80',
            ]
        );

        // ── OTHER SPORTS ─────────────────────────────────────────────────

        Event::firstOrCreate(
            ['event_name' => 'SEA Games 2024 Opening Ceremony'],
            [
                'stadium_id'  => 4,
                'description' => 'Experience the grand opening ceremony of the Southeast Asian Games at Morodok Techo National Stadium with spectacular performances, cultural shows and the athletes\' parade.',
                'event_date'  => Carbon::now()->addDays(55)->format('Y-m-d'),
                'start_time'  => '18:00:00',
                'end_time'    => '22:00:00',
                'ticket_price'=> 50.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'K-Pop Festival Phnom Penh 2024'],
            [
                'stadium_id'  => 3,
                'description' => 'The ultimate K-Pop experience with top Korean artists performing live at the Phnom Penh Sports Complex. A night of music, dance and excitement.',
                'event_date'  => Carbon::now()->addDays(15)->format('Y-m-d'),
                'start_time'  => '19:00:00',
                'end_time'    => '23:00:00',
                'ticket_price'=> 75.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'Boxing Championship Night'],
            [
                'stadium_id'  => 3,
                'description' => 'Professional boxing championship featuring Cambodian and international fighters competing for regional belts across multiple weight classes.',
                'event_date'  => Carbon::now()->addDays(40)->format('Y-m-d'),
                'start_time'  => '20:00:00',
                'end_time'    => '23:30:00',
                'ticket_price'=> 30.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=800&q=80',
            ]
        );

        Event::firstOrCreate(
            ['event_name' => 'Volleyball Championship Final'],
            [
                'stadium_id'  => 3,
                'description' => 'High-energy indoor volleyball final at the Phnom Penh Sports Complex featuring top regional teams with courtside VIP seating and a full arena atmosphere.',
                'event_date'  => Carbon::now()->addDays(28)->format('Y-m-d'),
                'start_time'  => '18:30:00',
                'end_time'    => '21:30:00',
                'ticket_price'=> 20.00,
                'status'      => 'upcoming',
                'event_image' => 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80',
            ]
        );
    }
}
