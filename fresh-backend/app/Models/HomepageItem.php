<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomepageItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'section_type',
        'title',
        'description',
        'image_path',
        'price',
        'category',
        'link_url',
        'link_text',
        'extra_data',
        'display_order',
        'is_active'
    ];

    protected $casts = [
        'extra_data' => 'array',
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

    public function scopeByType($query, $type)
    {
        return $query->where('section_type', $type);
    }

    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }
}
