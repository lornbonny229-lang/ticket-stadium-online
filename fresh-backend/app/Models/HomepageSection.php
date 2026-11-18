<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomepageSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'section_key',
        'title',
        'subtitle',
        'description',
        'image_path',
        'content',
        'buttons',
        'images',
        'display_order',
        'is_active'
    ];

    protected $casts = [
        'content' => 'array',
        'buttons' => 'array',
        'images' => 'array',
        'is_active' => 'boolean'
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('display_order', 'asc');
    }

    public function scopeByKey($query, $key)
    {
        return $query->where('section_key', $key);
    }
}
