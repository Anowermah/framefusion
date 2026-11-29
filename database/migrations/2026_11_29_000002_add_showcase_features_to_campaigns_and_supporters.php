<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. campaigns showcase configuration
        if (Schema::hasTable('campaigns')) {
            Schema::table('campaigns', function (Blueprint $table) {
                if (!Schema::hasColumn('campaigns', 'enable_showcase')) {
                    $table->boolean('enable_showcase')->default(true);
                }
                if (!Schema::hasColumn('campaigns', 'showcase_mode')) {
                    $table->string('showcase_mode')->default('instant'); // 'instant' or 'approval'
                }
            });
        }

        // 2. campaign_supporters photo showcase fields
        if (Schema::hasTable('campaign_supporters')) {
            Schema::table('campaign_supporters', function (Blueprint $table) {
                if (!Schema::hasColumn('campaign_supporters', 'photo_url')) {
                    $table->string('photo_url')->nullable()->after('supporter_name');
                }
                if (!Schema::hasColumn('campaign_supporters', 'status')) {
                    $table->string('status')->default('published')->after('photo_url'); // 'published', 'pending', 'hidden'
                }
                if (!Schema::hasColumn('campaign_supporters', 'likes_count')) {
                    $table->integer('likes_count')->default(0)->after('status');
                }
                if (!Schema::hasColumn('campaign_supporters', 'is_featured')) {
                    $table->boolean('is_featured')->default(false)->after('likes_count');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('campaigns')) {
            Schema::table('campaigns', function (Blueprint $table) {
                if (Schema::hasColumn('campaigns', 'enable_showcase')) {
                    $table->dropColumn('enable_showcase');
                }
                if (Schema::hasColumn('campaigns', 'showcase_mode')) {
                    $table->dropColumn('showcase_mode');
                }
            });
        }

        if (Schema::hasTable('campaign_supporters')) {
            Schema::table('campaign_supporters', function (Blueprint $table) {
                if (Schema::hasColumn('campaign_supporters', 'photo_url')) {
                    $table->dropColumn(['photo_url', 'status', 'likes_count', 'is_featured']);
                }
            });
        }
    }
};
