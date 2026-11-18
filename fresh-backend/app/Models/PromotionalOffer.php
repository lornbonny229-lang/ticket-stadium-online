<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class PromotionalOffer extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'discount_text',
        'badge_text',
        'badge_color',
        'image',
        'code',
        'valid_from',
        'valid_until',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'display_order' => 'integer',
        'valid_from' => 'date',
        'valid_until' => 'date',
    ];

    /**
     * Scope to get only active offers
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to get only valid offers (within date range)
     */
    public function scopeValid($query)
    {
        $today = Carbon::today();
        return $query->where(function ($q) use ($today) {
            $q->where(function ($subQ) use ($today) {
                $subQ->whereNull('valid_from')
                     ->orWhereDate('valid_from', '<=', $today);
            })
            ->where(function ($subQ) use ($today) {
                $subQ->whereNull('valid_until')
                     ->orWhereDate('valid_until', '>=', $today);
            });
        });
    }

    /**
     * Scope to order by display order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('display_order', 'asc')->orderBy('id', 'asc');
    }

    /**
     * Get the full image URL
     */
    public function getImageUrlAttribute()
    {
        if ($this->image) {
            return url('uploads/offers/' . $this->image);
        }
        return null;
    }

    /**
     * Check if offer is currently valid
     */
    public function getIsValidAttribute()
    {
        $today = Carbon::today();
        
        $fromValid = !$this->valid_from || $this->valid_from <= $today;
        $untilValid = !$this->valid_until || $this->valid_until >= $today;
        
        return $fromValid && $untilValid;
    }
}
