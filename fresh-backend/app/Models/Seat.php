<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Seat extends Model
{
    use HasFactory;

    protected $fillable = [
        'stadium_id',
        'seat_number',
        'section',
        'seat_type',
        'status',
        'price',
    ];

    public function stadium()
    {
        return $this->belongsTo(Stadium::class);
    }

    public function bookingDetails()
    {
        return $this->hasMany(BookingDetail::class);
    }

    public function isAvailable()
    {
        return $this->status === 'available';
    }

    public function isVIP()
    {
        return $this->seat_type === 'VIP';
    }
}
