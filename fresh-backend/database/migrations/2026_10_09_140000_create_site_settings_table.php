<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('setting_key')->unique();
            $table->text('setting_value')->nullable();
            $table->string('setting_type')->default('text'); // text, number, color, json
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default settings
        DB::table('site_settings')->insert([
            [
                'setting_key' => 'font_family',
                'setting_value' => 'Inter, system-ui, sans-serif',
                'setting_type' => 'text',
                'description' => 'Website font family',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'setting_key' => 'base_font_size',
                'setting_value' => '16',
                'setting_type' => 'number',
                'description' => 'Base font size in pixels',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'setting_key' => 'heading_font_multiplier',
                'setting_value' => '1.5',
                'setting_type' => 'number',
                'description' => 'Heading font size multiplier',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'setting_key' => 'primary_color',
                'setting_value' => '#3B82F6',
                'setting_type' => 'color',
                'description' => 'Primary brand color',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'setting_key' => 'secondary_color',
                'setting_value' => '#8B5CF6',
                'setting_type' => 'color',
                'description' => 'Secondary brand color',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
