<?php

namespace App\Http\Middleware;

use App\Models\SiteVisit;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class TrackSiteVisit
{
    /**
     * Handle an incoming request and record public page visits.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! $request->isMethod('GET') || $request->ajax() || $request->wantsJson()) {
            return $response;
        }

        if ($request->is('admin', 'admin/*', 'api/*', 'up', 'sitemap.xml', 'robots.txt', 'build/*', 'storage/*')) {
            return $response;
        }

        $userAgent = (string) $request->userAgent();
        if ($userAgent === '' || preg_match('/bot|crawl|spider|slurp|mediapartners|headless/i', $userAgent)) {
            return $response;
        }

        try {
            if (! Schema::hasTable('site_visits')) {
                return $response;
            }

            $ip = (string) ($request->ip() ?? '0.0.0.0');
            $visitorHash = hash('sha256', $ip.'|'.substr($userAgent, 0, 120));
            $visitDate = now()->toDateString();
            $path = '/'.ltrim($request->path(), '/');
            if (strlen($path) > 250) {
                $path = substr($path, 0, 250);
            }
            $deviceType = preg_match('/mobile|android|iphone|ipad|ipod/i', $userAgent) ? 'mobile' : 'desktop';

            $existing = SiteVisit::where('visitor_hash', $visitorHash)
                ->where('visit_date', $visitDate)
                ->where('path', $path)
                ->first();

            if ($existing) {
                $existing->increment('hits');
            } else {
                SiteVisit::create([
                    'visitor_hash' => $visitorHash,
                    'visit_date' => $visitDate,
                    'path' => $path,
                    'device_type' => $deviceType,
                    'hits' => 1,
                ]);
            }
        } catch (\Throwable $e) {
            // Never block user requests if analytics logging fails
        }

        return $response;
    }
}
