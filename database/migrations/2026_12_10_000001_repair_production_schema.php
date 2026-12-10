<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Repair missing columns and tables detected in production MySQL schema.
     */
    public function up(): void
    {
        if (Schema::hasTable('campaign_supporters')) {
            Schema::table('campaign_supporters', function (Blueprint $table) {
                if (! Schema::hasColumn('campaign_supporters', 'supporter_name')) {
                    $table->string('supporter_name')->nullable()->after('user_id');
                }
                if (! Schema::hasColumn('campaign_supporters', 'photo_url')) {
                    $table->string('photo_url', 500)->nullable();
                }
                if (! Schema::hasColumn('campaign_supporters', 'status')) {
                    $table->string('status', 50)->default('published')->index();
                }
                if (! Schema::hasColumn('campaign_supporters', 'likes_count')) {
                    $table->integer('likes_count')->default(0);
                }
                if (! Schema::hasColumn('campaign_supporters', 'is_featured')) {
                    $table->boolean('is_featured')->default(false);
                }
            });
        }

        if (! Schema::hasTable('reports')) {
            Schema::create('reports', function (Blueprint $table) {
                $table->id();
                $table->foreignId('reporter_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('campaign_id')->constrained('campaigns')->onDelete('cascade');
                $table->string('reason');
                $table->text('description')->nullable();
                $table->string('status')->default('pending');
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('site_visits')) {
            Schema::create('site_visits', function (Blueprint $table) {
                $table->id();
                $table->string('visitor_hash', 64)->index();
                $table->date('visit_date')->index();
                $table->string('path', 255)->default('/');
                $table->string('device_type', 20)->default('desktop');
                $table->unsignedInteger('hits')->default(1);
                $table->timestamps();

                $table->unique(['visitor_hash', 'visit_date', 'path'], 'site_visits_unique_daily_path');
            });
        }

        if (! Schema::hasTable('comments')) {
            Schema::create('comments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('gallery_post_id')->constrained('gallery_posts')->onDelete('cascade');
                $table->text('content');
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('likes')) {
            Schema::create('likes', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('gallery_post_id')->constrained('gallery_posts')->onDelete('cascade');
                $table->timestamps();

                $table->unique(['user_id', 'gallery_post_id']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Intentionally non-destructive: this migration only repairs missing production schema.
    }
};
