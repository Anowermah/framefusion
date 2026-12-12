<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ensure guest_ip exists and clean up duplicate supporter showcase entries.
     */
    public function up(): void
    {
        if (! Schema::hasTable('campaign_supporters')) {
            return;
        }

        if (! Schema::hasColumn('campaign_supporters', 'guest_ip')) {
            Schema::table('campaign_supporters', function (Blueprint $table) {
                $table->string('guest_ip', 45)->nullable()->after('user_id');
            });
        }

        $rows = DB::table('campaign_supporters')
            ->whereNotNull('photo_url')
            ->where('photo_url', '!=', '')
            ->orderByDesc('id')
            ->get();

        $seenUsers = [];
        $seenGuestIps = [];
        $seenFileHashes = [];
        $seenAnonymousBursts = [];
        $idsToDelete = [];
        $filesToRemove = [];

        foreach ($rows as $row) {
            $isDuplicate = false;
            $campaignId = (int) $row->campaign_id;
            $nameNorm = strtolower(trim((string) ($row->supporter_name ?? 'anonymous supporter')));
            if ($nameNorm === '') {
                $nameNorm = 'anonymous supporter';
            }

            // 1. Logged-in user: keep only the newest entry per campaign
            if (! empty($row->user_id)) {
                $userKey = $campaignId.':u:'.$row->user_id;
                if (isset($seenUsers[$userKey])) {
                    $isDuplicate = true;
                } else {
                    $seenUsers[$userKey] = true;
                }
            }

            // 2. Guest with IP: keep only the newest entry per (campaign, IP, name)
            if (! $isDuplicate && empty($row->user_id) && ! empty($row->guest_ip)) {
                $ipKey = $campaignId.':ip:'.$row->guest_ip.':'.$nameNorm;
                if (isset($seenGuestIps[$ipKey])) {
                    $isDuplicate = true;
                } else {
                    $seenGuestIps[$ipKey] = true;
                }
            }

            // 3. Exact file content hash deduplication per campaign (cleans legacy duplicates with NULL IP)
            $localFilename = null;
            if (! empty($row->photo_url) && str_starts_with((string) $row->photo_url, '/storage/supporters/')) {
                $localFilename = basename((string) $row->photo_url);
                $candidatePaths = [
                    storage_path('app/public/supporters/'.$localFilename),
                    public_path('storage/supporters/'.$localFilename),
                ];

                foreach ($candidatePaths as $path) {
                    if (is_file($path)) {
                        $hash = @md5_file($path);
                        if ($hash) {
                            $hashKey = $campaignId.':md5:'.$hash;
                            if (isset($seenFileHashes[$hashKey])) {
                                $isDuplicate = true;
                            } else {
                                $seenFileHashes[$hashKey] = true;
                            }
                        }
                        break;
                    }
                }
            }

            // 4. Legacy burst anonymous uploads (same campaign + Anonymous Supporter within 3 minutes)
            if (! $isDuplicate && empty($row->user_id) && empty($row->guest_ip) && $nameNorm === 'anonymous supporter') {
                $ts = $row->created_at ? strtotime((string) $row->created_at) : 0;
                $burstKey = $campaignId.':anon';
                if ($ts > 0 && isset($seenAnonymousBursts[$burstKey])) {
                    foreach ($seenAnonymousBursts[$burstKey] as $keptTs) {
                        if (abs($keptTs - $ts) <= 180) {
                            $isDuplicate = true;
                            break;
                        }
                    }
                }
                if (! $isDuplicate && $ts > 0) {
                    $seenAnonymousBursts[$burstKey][] = $ts;
                }
            }

            if ($isDuplicate) {
                $idsToDelete[] = $row->id;
                if ($localFilename) {
                    $filesToRemove[] = $localFilename;
                }
            }
        }

        if (! empty($idsToDelete)) {
            DB::table('campaign_supporters')->whereIn('id', $idsToDelete)->delete();

            foreach (array_unique($filesToRemove) as $filename) {
                @unlink(public_path('storage/supporters/'.$filename));
                @unlink(storage_path('app/public/supporters/'.$filename));
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Non-destructive cleanup migration
    }
};
