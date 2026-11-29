<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CampaignSupporter extends Model
{
    use HasFactory;

    protected $fillable = [
        'campaign_id',
        'user_id',
        'supporter_name',
        'photo_url',
        'status',
        'likes_count',
        'is_featured',
    ];

    protected $casts = [
        'likes_count' => 'integer',
        'is_featured' => 'boolean',
    ];

    /**
     * Scope for published showcase photos
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    /**
     * Scope for pending moderation
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for supporters with photo
     */
    public function scopeWithPhoto($query)
    {
        return $query->whereNotNull('photo_url')->where('photo_url', '!=', '');
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

