<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class HeroSlide extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'title_bn',
        'subtitle',
        'subtitle_bn',
        'badge_text',
        'badge_text_bn',
        'image_url',
        'secondary_image_url',
        'cta_text',
        'cta_text_bn',
        'cta_link',
        'secondary_cta_text',
        'secondary_cta_text_bn',
        'secondary_cta_link',
        'theme_gradient',
        'order',
        'is_active',
        'start_date',
        'end_date',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'order' => 'integer',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
    ];

    /**
     * Scope for active slides within valid date range
     */
    public function scopeActive(Builder $query): Builder
    {
        $now = now();
        return $query->where('is_active', true)
            ->where(function ($q) use ($now) {
                $q->whereNull('start_date')
                  ->orWhere('start_date', '<=', $now);
            })
            ->where(function ($q) use ($now) {
                $q->whereNull('end_date')
                  ->orWhere('end_date', '>=', $now);
            })
            ->orderBy('order', 'asc')
            ->orderBy('id', 'asc');
    }
}
