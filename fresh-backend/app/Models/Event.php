<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'stadium_id',
        'event_name',
        'sport_type',
        'description',
        'event_date',
        'start_time',
        'end_time',
        'ticket_price',
        'status',
        'event_image',
    ];

    protected $casts = [
        'event_date' => 'date',
        'ticket_price' => 'decimal:2',
    ];

    public function stadium()
    {
        return $this->belongsTo(Stadium::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function getAvailableSeatsCountAttribute()
    {
        $bookedSeatIds = BookingDetail::whereHas('booking', function ($query) {
            $query->where('event_id', $this->id)
                  ->whereIn('booking_status', ['pending', 'confirmed']);
        })->pluck('seat_id');

        return $this->stadium->seats()
            ->whereNotIn('id', $bookedSeatIds)
            ->where('status', 'available')
            ->count();
    }
}
