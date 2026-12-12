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
        'guest_ip',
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

    /**
     * Auto-create and auto-heal campaign_supporters table if missing or outdated in MySQL/Shared Hosting
     */
    public static function ensureTableExists(): void
    {
        try {
            if (!\Illuminate\Support\Facades\Schema::hasTable('campaign_supporters')) {
                \Illuminate\Support\Facades\Schema::create('campaign_supporters', function (\Illuminate\Database\Schema\Blueprint $table) {
                    $table->id();
                    $table->unsignedBigInteger('campaign_id')->index();
                    $table->unsignedBigInteger('user_id')->nullable()->index();
                    $table->string('guest_ip', 45)->nullable()->index();
                    $table->string('supporter_name')->nullable();
                    $table->string('photo_url', 500)->nullable();
                    $table->string('status', 50)->default('published')->index();
                    $table->integer('likes_count')->default(0);
                    $table->boolean('is_featured')->default(false);
                    $table->timestamps();

                    $table->index(['campaign_id', 'status']);
                });
            } else {
                \Illuminate\Support\Facades\Schema::table('campaign_supporters', function (\Illuminate\Database\Schema\Blueprint $table) {
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'guest_ip')) {
                        $table->string('guest_ip', 45)->nullable();
                    }
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'supporter_name')) {
                        $table->string('supporter_name')->nullable();
                    }
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'photo_url')) {
                        $table->string('photo_url', 500)->nullable();
                    }
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'status')) {
                        $table->string('status', 50)->default('published')->index();
                    }
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'likes_count')) {
                        $table->integer('likes_count')->default(0);
                    }
                    if (! \Illuminate\Support\Facades\Schema::hasColumn('campaign_supporters', 'is_featured')) {
                        $table->boolean('is_featured')->default(false);
                    }
                });
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('CampaignSupporter ensureTableExists warning: ' . $e->getMessage());
        }
    }
}

