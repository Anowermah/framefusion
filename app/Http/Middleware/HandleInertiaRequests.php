<?php

namespace App\Http\Middleware;

use App\Models\Advertisement;
use App\Models\Campaign;
use App\Models\PlatformSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
                'impersonating' => $request->session()->has('impersonator_id'),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'platform_settings' => fn () => PlatformSetting::allKeyMap(),
            'active_ads' => function () use ($request) {
                try {
                    Advertisement::ensureTableExists();
                    if (! Schema::hasTable('advertisements')) {
                        return (object) [];
                    }
                    $user = $request->user();
                    $ads = Advertisement::active()
                        ->forAudience($user)
                        ->get();

                    return $ads->groupBy('slot');
                } catch (\Throwable $e) {
                    return (object) [];
                }
            },
            'active_campaigns_pool' => function () {
                try {
                    return Cache::remember(
                        'active_campaigns_pool',
                        300,
                        fn () => Campaign::where('status', 'published')
                            ->select('id', 'title', 'title_bn', 'slug', 'frame_url', 'thumbnail_url', 'category_id', 'supporters_count', 'tags')
                            ->with(['category:id,name,name_bn,slug'])
                            ->orderByDesc('supporters_count')
                            ->take(8)
                            ->get()
                    );
                } catch (\Throwable $e) {
                    return [];
                }
            },
        ];
    }
}
