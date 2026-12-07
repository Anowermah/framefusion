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
        Schema::table('campaigns', function (Blueprint $table) {
            $table->foreignId('campaign_type_id')->nullable()->after('category_id')->constrained('campaign_types')->nullOnDelete();
            $table->json('layout_config')->nullable()->after('slots_config');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropConstrainedForeignId('campaign_type_id');
            $table->dropColumn('layout_config');
        });
    }
};
