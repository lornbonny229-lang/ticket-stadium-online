<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('seats', function (Blueprint $table) {
            // Add price column if it doesn't exist
            if (!Schema::hasColumn('seats', 'price')) {
                $table->decimal('price', 8, 2)->default(20.00)->after('status');
            }
            // Add index on stadium_id for faster seat lookups
            if (!Schema::hasIndex('seats', 'seats_stadium_id_status_index')) {
                $table->index(['stadium_id', 'status'], 'seats_stadium_id_status_index');
            }
        });
    }

    public function down(): void
    {
        Schema::table('seats', function (Blueprint $table) {
            $table->dropColumn('price');
            $table->dropIndex('seats_stadium_id_status_index');
        });
    }
};
