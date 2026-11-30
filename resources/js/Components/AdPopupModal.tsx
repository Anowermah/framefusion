import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { X, ExternalLink } from 'lucide-react';
import { AdData } from './AdSlot';

export default function AdPopupModal() {
    const { active_ads, auth } = usePage().props as { active_ads?: Record<string, any[]>; auth?: { user?: any } };
    const [isVisible, setIsVisible] = useState(false);
    const [ad, setAd] = useState<any | null>(null);

    useEffect(() => {
        const popupAds = active_ads?.['popup_modal'] || [];
        if (popupAds.length === 0) return;

        const candidateAd = popupAds[0];
        const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
        const isPreview = typeof window !== 'undefined' && (window.location.search.includes('preview_ad') || window.location.search.includes('test_ad'));
        const isAdmin = auth?.user?.role === 'admin' || auth?.user?.role === 'super_admin';

        // Device check (bypass on admin preview)
        if (!isPreview) {
            if (candidateAd.device_target === 'desktop' && isMobile) return;
            if (candidateAd.device_target === 'mobile' && !isMobile) return;
        }

        // Frequency Cap check (bypass for admin or preview)
        const sessionKey = `ad_popup_shown_${candidateAd.id}`;
        const localKey = `ad_popup_24h_${candidateAd.id}`;

        if (!isPreview && !isAdmin) {
            if (candidateAd.popup_frequency === 'once_per_session') {
                if (sessionStorage.getItem(sessionKey)) return;
            } else if (candidateAd.popup_frequency === 'once_per_24h') {
                const lastShown = localStorage.getItem(localKey);
                if (lastShown) {
                    const diffHours = (Date.now() - parseInt(lastShown, 10)) / (1000 * 60 * 60);
                    if (diffHours < 24) return;
                }
            }
        }

        // Delay timer (immediate for preview, or fast 1s if delay is 0/1)
        const delaySeconds = isPreview ? 0.3 : (candidateAd.popup_delay_seconds !== undefined ? Math.max(0.5, candidateAd.popup_delay_seconds) : 1.5);
        const timer = setTimeout(() => {
            setAd(candidateAd);
            setIsVisible(true);

            // Track impression
            fetch(`/ads/${candidateAd.id}/impression`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
            }).catch(() => {});
        }, delaySeconds * 1000);

        return () => clearTimeout(timer);
    }, [active_ads, auth]);

    if (!isVisible || !ad) return null;

    const handleClose = () => {
        setIsVisible(false);
        if (ad) {
            sessionStorage.setItem(`ad_popup_shown_${ad.id}`, '1');
            localStorage.setItem(`ad_popup_24h_${ad.id}`, Date.now().toString());
        }
    };

    const handleClick = () => {
        try {
            fetch(`/ads/${ad.id}/click`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
            }).catch(() => {});
        } catch (_) {}
    };

    // Modal sizing by variant
    const getModalContainerClasses = () => {
        switch (ad.size_variant) {
            case 'popup_portrait':
                return 'max-w-[480px] aspect-[5/7] max-h-[85vh]';
            case 'popup_landscape':
                return 'max-w-[720px] aspect-[8/5] max-h-[80vh]';
            case 'popup_square':
            default:
                return 'max-w-[540px] aspect-square max-h-[85vh]';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-300">
            {/* Backdrop click to dismiss */}
            <div className="fixed inset-0" onClick={handleClose} />

            {/* Modal Box */}
            <div
                className={`relative z-10 w-full ${getModalContainerClasses()} bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 transform transition-all animate-in zoom-in-95 duration-300 flex flex-col`}
            >
                {/* Floating Close Button */}
                <button
                    type="button"
                    onClick={handleClose}
                    className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center bg-slate-900/80 hover:bg-slate-900 text-white rounded-full shadow-lg backdrop-blur-md transition-all active:scale-95"
                    aria-label="বিজ্ঞাপন বন্ধ করুন"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Ad Content */}
                {ad.type === 'image' && ad.image_url ? (
                    ad.target_url ? (
                        <a
                            href={ad.target_url}
                            target={ad.open_in_new_tab ? '_blank' : '_self'}
                            rel="noreferrer noopener"
                            onClick={handleClick}
                            className="w-full h-full block relative group cursor-pointer overflow-hidden"
                        >
                            <img
                                src={ad.image_url}
                                alt={ad.title}
                                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                            {/* Subtle Sponsor Indicator */}
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/60 text-white/90 text-[10px] font-semibold backdrop-blur-md">
                                Sponsored
                            </span>
                        </a>
                    ) : (
                        <div className="w-full h-full relative overflow-hidden">
                            <img
                                src={ad.image_url}
                                alt={ad.title}
                                className="w-full h-full object-cover object-center"
                            />
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/60 text-white/90 text-[10px] font-semibold backdrop-blur-md">
                                Sponsored
                            </span>
                        </div>
                    )
                ) : ad.type === 'code' && ad.code_snippet ? (
                    <div
                        className="w-full h-full p-4 overflow-auto flex items-center justify-center"
                        dangerouslySetInnerHTML={{ __html: ad.code_snippet }}
                    />
                ) : null}
            </div>
        </div>
    );
}
