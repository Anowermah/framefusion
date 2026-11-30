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
        if (Schema::hasTable('advertisements')) {
            Schema::table('advertisements', function (Blueprint $table) {
                if (!Schema::hasColumn('advertisements', 'audience_target')) {
                    $table->string('audience_target')->default('all')->after('device_target'); // all, guests_only, users_only, creators_only
                }
                if (!Schema::hasColumn('advertisements', 'can_skip')) {
                    $table->boolean('can_skip')->default(true)->after('popup_frequency');
                }
                if (!Schema::hasColumn('advertisements', 'skip_timer_seconds')) {
                    $table->integer('skip_timer_seconds')->default(5)->after('can_skip');
                }
                if (!Schema::hasColumn('advertisements', 'image_fit')) {
                    $table->string('image_fit')->default('contain')->after('image_url'); // contain, cover
                }
                if (!Schema::hasColumn('advertisements', 'custom_width')) {
                    $table->integer('custom_width')->nullable()->after('size_variant');
                }
                if (!Schema::hasColumn('advertisements', 'custom_height')) {
                    $table->integer('custom_height')->nullable()->after('custom_width');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('advertisements')) {
            Schema::table('advertisements', function (Blueprint $table) {
                $columns = ['audience_target', 'can_skip', 'skip_timer_seconds', 'image_fit', 'custom_width', 'custom_height'];
                foreach ($columns as $column) {
                    if (Schema::hasColumn('advertisements', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }
    }
};
