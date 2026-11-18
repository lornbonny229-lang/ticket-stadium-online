<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Stadium extends Model
{
    use HasFactory;

    protected $fillable = [
        'stadium_name',
        'location',
        'capacity',
        'description',
        'image',
        'sport_type',
        'facilities',
    ];

    protected $casts = [
        'capacity' => 'integer',
    ];

    public function events()
    {
        return $this->hasMany(Event::class);
    }

    public function seats()
    {
        return $this->hasMany(Seat::class);
    }
}
