<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stadiums', function (Blueprint $table) {
            $table->string('image', 500)->nullable()->after('description');
            $table->string('sport_type', 100)->nullable()->after('image');
            $table->string('facilities', 500)->nullable()->after('sport_type');
        });
    }

    public function down(): void
    {
        Schema::table('stadiums', function (Blueprint $table) {
            $table->dropColumn(['image', 'sport_type', 'facilities']);
        });
    }
};
