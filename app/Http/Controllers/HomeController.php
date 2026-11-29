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

        return Inertia::render('Home', [
            'categories' => $categories,
            'trendingCampaigns' => $trendingCampaigns,
            'featuredCampaigns' => $featuredCampaigns,
            'recentCampaigns' => $recentCampaigns,
            'heroSlides' => $heroSlides,
            'stats' => [
                'totalSupporters' => $totalSupporters,
                'totalCampaigns' => $totalCampaigns,
            ],
        ]);
    }
}

