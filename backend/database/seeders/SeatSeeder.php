<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Seat;
use App\Models\Stadium;

class SeatSeeder extends Seeder
{
    public function run(): void
    {
        $stadiums = Stadium::all();

        foreach ($stadiums as $stadium) {
            // VIP Section A - 5 rows, 20 seats per row
            for ($row = 1; $row <= 5; $row++) {
                for ($seatNum = 1; $seatNum <= 20; $seatNum++) {
                    Seat::create([
                        'stadium_id' => $stadium->id,
                        'seat_number' => 'A-R' . $row . '-S' . $seatNum,
                        'section' => 'A',
                        'seat_type' => 'VIP',
                        'status' => 'available',
                    ]);
                }
            }

            // VIP Section B - 5 rows, 20 seats per row
            for ($row = 1; $row <= 5; $row++) {
                for ($seatNum = 1; $seatNum <= 20; $seatNum++) {
                    Seat::create([
                        'stadium_id' => $stadium->id,
                        'seat_number' => 'B-R' . $row . '-S' . $seatNum,
                        'section' => 'B',
                        'seat_type' => 'VIP',
                        'status' => 'available',
                    ]);
                }
            }

            // Regular Section C - 10 rows, 30 seats per row
            for ($row = 1; $row <= 10; $row++) {
                for ($seatNum = 1; $seatNum <= 30; $seatNum++) {
                    Seat::create([
                        'stadium_id' => $stadium->id,
                        'seat_number' => 'C-R' . $row . '-S' . $seatNum,
                        'section' => 'C',
                        'seat_type' => 'Regular',
                        'status' => 'available',
                    ]);
                }
            }

            // Regular Section D - 10 rows, 30 seats per row
            for ($row = 1; $row <= 10; $row++) {
                for ($seatNum = 1; $seatNum <= 30; $seatNum++) {
                    Seat::create([
                        'stadium_id' => $stadium->id,
                        'seat_number' => 'D-R' . $row . '-S' . $seatNum,
                        'section' => 'D',
                        'seat_type' => 'Regular',
                        'status' => 'available',
                    ]);
                }
            }

            // Regular Section E - 10 rows, 30 seats per row
            for ($row = 1; $row <= 10; $row++) {
                for ($seatNum = 1; $seatNum <= 30; $seatNum++) {
                    Seat::create([
                        'stadium_id' => $stadium->id,
                        'seat_number' => 'E-R' . $row . '-S' . $seatNum,
                        'section' => 'E',
                        'seat_type' => 'Regular',
                        'status' => 'available',
                    ]);
                }
            }
        }

        // Mark some random seats as booked for demo purposes
        $allSeats = Seat::all();
        $seatsToBook = $allSeats->random(min(100, $allSeats->count()));
        foreach ($seatsToBook as $seat) {
            $seat->update(['status' => 'booked']);
        }
    }
}
