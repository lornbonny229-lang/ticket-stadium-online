<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('booking_number', 50)->unique()->after('id');
        });

        // Generate booking numbers for existing records
        $bookings = DB::table('bookings')->orderBy('id')->get();
        foreach ($bookings as $booking) {
            $bookingNumber = 'BK-' . date('Y', strtotime($booking->created_at)) . '-' . str_pad($booking->id, 4, '0', STR_PAD_LEFT);
            DB::table('bookings')->where('id', $booking->id)->update(['booking_number' => $bookingNumber]);
        }
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('booking_number');
        });
    }
};
