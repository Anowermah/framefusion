<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Category;
use App\Models\CampaignSupporter;
use App\Models\HeroSlide;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('campaigns')
            ->orderBy('order')
            ->get();

        $trendingCampaigns = Campaign::with(['creator', 'category'])
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->where('is_trending', true)
            ->orderByDesc('supporters_count')
            ->take(6)
            ->get();

        $featuredCampaigns = Campaign::with(['creator', 'category'])
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->where('is_featured', true)
            ->orderByDesc('supporters_count')
            ->take(6)
            ->get();

        $recentCampaigns = Campaign::with(['creator', 'category'])
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->latest()
            ->take(6)
            ->get();

        $totalSupporters = CampaignSupporter::count() + 54000;
        $totalCampaigns = Campaign::where('status', 'published')->count();

        // Safe defensive loading for hero slides
        try {
            HeroSlide::ensureTableExists();
            $heroSlides = \Illuminate\Support\Facades\Schema::hasTable('hero_slides')
                ? HeroSlide::active()->get()
                : collect([]);
        } catch (\Throwable $e) {
            $heroSlides = collect([]);
        }

        // Community Showcase Supporters for Homepage Live Feed (deduplicated per supporter per campaign)
        $communitySupporters = [];
        if (\Illuminate\Support\Facades\Schema::hasTable('campaign_supporters')) {
            try {
                $seenKeys = [];
                $communitySupporters = CampaignSupporter::where('status', 'published')
                    ->whereNotNull('photo_url')
                    ->where('photo_url', '!=', '')
                    ->with(['campaign:id,title,title_bn,slug,thumbnail_url,frame_url'])
                    ->whereHas('campaign', function ($q) {
                        $q->where('status', 'published');
                    })
                    ->latest('updated_at')
                    ->latest('id')
                    ->take(48)
                    ->get()
                    ->filter(function ($s) use (&$seenKeys) {
                        if ($s->user_id) {
                            $key = $s->campaign_id.':u:'.$s->user_id;
                        } elseif (! empty($s->guest_ip)) {
                            $nameKey = strtolower(trim((string) ($s->supporter_name ?: 'anonymous')));
                            $key = $s->campaign_id.':ip:'.$s->guest_ip.':'.$nameKey;
                        } else {
                            return true;
                        }

                        if (isset($seenKeys[$key])) {
                            return false;
                        }
                        $seenKeys[$key] = true;

                        return true;
                    })
                    ->take(12)
                    ->values()
                    ->map(function ($s) {
                        return [
                            'id' => $s->id,
                            'supporter_name' => $s->supporter_name ?: 'Anonymous Supporter',
                            'photo_url' => $s->photo_url,
                            'likes_count' => (int) ($s->likes_count ?? 0),
                            'campaign_title' => $s->campaign ? ($s->campaign->title_bn ?: $s->campaign->title) : 'Campaign',
                            'campaign_slug' => $s->campaign ? $s->campaign->slug : '',
                            'time_ago' => $s->updated_at ? $s->updated_at->diffForHumans() : ($s->created_at ? $s->created_at->diffForHumans() : 'Recently'),
                        ];
                    });
            } catch (\Throwable $e) {
                $communitySupporters = [];
            }
        }

        return Inertia::render('Home', [
            'categories' => $categories,
            'trendingCampaigns' => $trendingCampaigns,
            'featuredCampaigns' => $featuredCampaigns,
            'recentCampaigns' => $recentCampaigns,
            'heroSlides' => $heroSlides,
            'communitySupporters' => $communitySupporters,
            'stats' => [
                'totalSupporters' => $totalSupporters,
                'totalCampaigns' => $totalCampaigns,
            ],
        ]);
    }
}

