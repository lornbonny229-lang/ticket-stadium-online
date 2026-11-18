<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Stadium;

class StadiumSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Olympic National Stadium ─────────────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Olympic National Stadium'],
            [
                'location'    => 'Phnom Penh, Cambodia',
                'capacity'    => 50000,
                'description' => 'Cambodia\'s largest and most iconic multi-purpose stadium, built in 1964 and designed by renowned Khmer architect Vann Molyvann. Hosts national football matches, athletics championships, and major ceremonies.',
                'image'       => 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=900&q=80',
                'sport_type'  => 'Football, Athletics, Ceremonies',
                'facilities'  => 'VIP Lounge, Press Box, Athletics Track, Floodlights',
            ]
        );

        // ── 2. Independence Stadium (Phnom Penh) ────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Independence Stadium'],
            [
                'location'    => 'Phnom Penh, Cambodia',
                'capacity'    => 35000,
                'description' => 'A modern multi-purpose stadium situated near Independence Monument in the heart of Phnom Penh. Hosts AFF Championship qualifiers, SEA Games events and large-scale concerts.',
                'image'       => 'https://images.unsplash.com/photo-1562077772-3bd90403f7f0?w=900&q=80',
                'sport_type'  => 'Football, Athletics, Concerts',
                'facilities'  => 'Corporate Boxes, Media Centre, Running Track, Parking',
            ]
        );

        // ── 3. Phnom Penh Sports Complex ────────────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Phnom Penh Sports Complex'],
            [
                'location'    => 'Phnom Penh, Cambodia',
                'capacity'    => 20000,
                'description' => 'A versatile indoor and outdoor sports complex in the capital. Perfect for basketball, volleyball, boxing, martial arts and smaller athletics meets.',
                'image'       => 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=900&q=80',
                'sport_type'  => 'Basketball, Volleyball, Boxing, Athletics',
                'facilities'  => 'Indoor Arena, Training Rooms, Medical Centre, Café',
            ]
        );

        // ── 4. Morodok Techo National Stadium ───────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Morodok Techo National Stadium'],
            [
                'location'    => 'Phnom Penh, Cambodia',
                'capacity'    => 60000,
                'description' => 'The crown jewel of Cambodian sport — a state-of-the-art stadium gifted by China and inaugurated for the 2023 SEA Games. Features a world-class athletics track, modern VIP suites and cutting-edge LED lighting.',
                'image'       => 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=900&q=80',
                'sport_type'  => 'Football, Athletics, SEA Games, Concerts',
                'facilities'  => 'VIP Suites, Athletics Track, Jumbo Screens, 5G WiFi, Air-conditioned Concourse',
            ]
        );

        // ── 5. Siem Reap International Stadium ──────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Siem Reap International Stadium'],
            [
                'location'    => 'Siem Reap, Cambodia',
                'capacity'    => 15000,
                'description' => 'A scenic regional stadium near the historic Angkor Wat temples. Hosts provincial football leagues, cultural festivals and international athletics meets set against Cambodia\'s most famous landmark.',
                'image'       => 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=900&q=80',
                'sport_type'  => 'Football, Athletics, Cultural Events',
                'facilities'  => 'Open-Air Terrace, VIP Section, Floodlights, Souvenir Shops',
            ]
        );

        // ── 6. Battambang Athletics Arena ───────────────────────────────
        Stadium::updateOrCreate(
            ['stadium_name' => 'Battambang Athletics Arena'],
            [
                'location'    => 'Battambang, Cambodia',
                'capacity'    => 12000,
                'description' => 'Cambodia\'s premier purpose-built athletics arena located in the country\'s second-largest city. Hosts national track and field championships, sprint events, marathons and regional athletics competitions.',
                'image'       => 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=900&q=80',
                'sport_type'  => 'Athletics, Track & Field, Marathon',
                'facilities'  => 'IAAF-Certified Track, High Jump Pit, Javelin Field, Changing Rooms',
            ]
        );
    }
}
