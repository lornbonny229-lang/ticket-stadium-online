<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stadium_id')->constrained('stadiums')->onDelete('cascade');
            $table->string('seat_number', 20);
            $table->string('section', 50);
            $table->enum('seat_type', ['VIP', 'Regular'])->default('Regular');
            $table->enum('status', ['available', 'reserved', 'booked'])->default('available');
            $table->timestamps();
            $table->unique(['stadium_id', 'seat_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seats');
    }
};
