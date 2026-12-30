<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'event_id',
        'booking_number',
        'booking_date',
        'total_amount',
        'booking_status',
    ];

    protected $casts = [
        'booking_date' => 'datetime',
        'total_amount' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function bookingDetails()
    {
        return $this->hasMany(BookingDetail::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function ticket()
    {
        return $this->hasOne(Ticket::class);
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function isPending()
    {
        return $this->booking_status === 'pending';
    }

    public function isConfirmed()
    {
        return $this->booking_status === 'confirmed';
    }

    public function isCancelled()
    {
        return $this->booking_status === 'cancelled';
    }

    /** Mark the payment as received and issue the ticket. */
    public function markPaid(): void
    {
        $this->load(['event', 'bookingDetails.seat', 'payment']);

        if ($this->payment) {
            $this->payment->update(['payment_status' => 'completed', 'payment_date' => now()]);
        } else {
            // Paid at the counter: no reference was sent online.
            Payment::create([
                'booking_id' => $this->id,
                'payment_method' => 'KHQR',
                'transaction_code' => 'COUNTER-' . $this->id . '-' . Str::upper(Str::random(8)),
                'amount' => $this->total_amount,
                'payment_status' => 'completed',
                'payment_date' => now(),
            ]);
        }

        if (Ticket::where('booking_id', $this->id)->exists()) {
            return;
        }

        $code = 'STD-' . Str::upper(Str::random(10));

        Ticket::create([
            'booking_id' => $this->id,
            'ticket_code' => $code,
            'issued_date' => now(),
            'qr_code' => json_encode([
                'ticket_code' => $code,
                'event' => $this->event->event_name,
                'seats' => $this->bookingDetails
                    ->map(fn ($d) => $d->seat->section . '-' . $d->seat->seat_number)
                    ->join(', '),
                'date' => $this->event->event_date->format('Y-m-d'),
                'time' => $this->event->start_time,
                'booking_id' => $this->id,
            ]),
        ]);
    }
}
