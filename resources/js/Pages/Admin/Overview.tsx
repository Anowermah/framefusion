import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Users,
    Layers,
    Image as ImageIcon,
    ShieldAlert,
    Sparkles,
    ArrowRight,
    BarChart3,
    Settings,
    Wand2,
    TrendingUp,
    CheckCircle2,
    Megaphone,
    Grid,
    Layout,
    RefreshCw,
    Star,
    Flame,
    Edit,
    ExternalLink,
    Check,
    X,
    Sliders,
    Globe,
    ShieldCheck,
    AlertTriangle,
    Eye,
    Plus,
    Ban,
    Download,
    Smartphone,
    Lock,
    Activity,
} from 'lucide-react';

interface DailyVisitorPoint {
    date: string;
    visitors: number;
    views: number;
}

interface QuickSettings {
    maintenance_mode: boolean;
    allow_guest_downloads: boolean;
    require_campaign_approval: boolean;
    enable_sms_verification: boolean;
    ai_assistant_enabled: boolean;
    enable_ai_bg_removal: boolean;
    hero_slider_enabled: boolean;
    google_login_enabled: boolean;
    announcement_enabled: boolean;
    announcement_text: string;
}

interface SystemHealth {
    phpVersion: string;
    laravelVersion: string;
    appEnv: string;
    appDebug: boolean;
    missingTables: string[];
}

interface AdminOverviewProps {
    stats: {
        totalUsers: number;
        newUsersToday?: number;
        newUsersWeek?: number;
        verifiedUsers?: number;
        suspendedUsers?: number;
        totalCampaigns: number;
        publishedCampaigns?: number;
        pendingCampaigns?: number;
        draftCampaigns?: number;
        featuredCampaigns?: number;
        trendingCampaigns?: number;
        totalPhotos: number;
        pendingReports: number;
        totalSupporters: number;
        totalViews?: number;
        totalCategories?: number;
        totalCampaignTypes?: number;
        activeAds?: number;
        totalAdClicks?: number;
        activeHeroSlides?: number;
        todayVisitors?: number;
        last7DaysVisitors?: number;
        totalPageViews?: number;
    };
    dailyVisitors?: DailyVisitorPoint[];
    quickSettings?: QuickSettings;
    systemHealth?: SystemHealth;
    recentUsers: any[];
    recentCampaigns: any[];
    recentReports: any[];
}

export default function Overview({
    stats,
    dailyVisitors = [],
    quickSettings,
    systemHealth,
    recentUsers = [],
    recentCampaigns = [],
    recentReports = [],
}: AdminOverviewProps) {
    const { auth } = usePage().props as any;
    const isSuperAdmin = auth?.user?.role === 'super_admin';

    const [togglingKey, setTogglingKey] = useState<string | null>(null);
    const [busyAction, setBusyAction] = useState<string | null>(null);
    const [clearingCache, setClearingCache] = useState(false);

    const [announcementEnabled, setAnnouncementEnabled] = useState<boolean>(
        Boolean(quickSettings?.announcement_enabled)
    );
    const [announcementText, setAnnouncementText] = useState<string>(
        quickSettings?.announcement_text || ''
    );
    const [savingAnnouncement, setSavingAnnouncement] = useState(false);

    useEffect(() => {
        if (quickSettings) {
            setAnnouncementEnabled(Boolean(quickSettings.announcement_enabled));
            setAnnouncementText(quickSettings.announcement_text || '');
        }
    }, [quickSettings?.announcement_enabled, quickSettings?.announcement_text]);

    const handleQuickToggle = (key: keyof QuickSettings) => {
        const currentValue = Boolean(quickSettings?.[key]);
        setTogglingKey(key);
        router.post(
            '/admin/quick-toggle',
            { key, value: !currentValue },
            {
                preserveScroll: true,
                onFinish: () => setTogglingKey(null),
            }
        );
    };

    const handleSaveAnnouncement = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingAnnouncement(true);
        router.post(
            '/admin/announcement',
            {
                announcement_enabled: announcementEnabled,
                announcement_text: announcementText,
            },
            {
                preserveScroll: true,
                onFinish: () => setSavingAnnouncement(false),
            }
        );
    };

    const handleClearCache = () => {
        setClearingCache(true);
        router.post(
            '/admin/clear-cache',
            {},
            {
                preserveScroll: true,
                onFinish: () => setClearingCache(false),
            }
        );
    };

    const runInlinePost = (actionId: string, endpoint: string, data: Record<string, any> = {}) => {
        setBusyAction(actionId);
        router.post(endpoint, data, {
            preserveScroll: true,
            onFinish: () => setBusyAction(null),
        });
    };

    const formatNumber = (n?: number): string => {
        return Number(n || 0).toLocaleString();
    };

    const statCards = [
        {
            label: 'মোট ইউজার',
            labelEn: 'Users',
            value: formatNumber(stats.totalUsers),
            sub: `+${stats.newUsersWeek || 0} এই সপ্তাহে · ${stats.verifiedUsers || 0} ভেরিফাইড`,
            href: '/admin/users',
            icon: Users,
            gradient: 'from-blue-500 to-indigo-600',
            ring: 'hover:border-blue-300',
        },
        {
            label: 'ক্যাম্পেইন',
            labelEn: 'Campaigns',
            value: formatNumber(stats.totalCampaigns),
            sub: `${stats.publishedCampaigns ?? stats.totalCampaigns} চালু · ${stats.pendingCampaigns || 0} পেন্ডিং`,
            href: '/admin/campaigns',
            icon: Layers,
            gradient: 'from-violet-500 to-purple-600',
            ring: 'hover:border-violet-300',
        },
        {
            label: 'সাপোর্টার',
            labelEn: 'Supporters',
            value: formatNumber(stats.totalSupporters),
            sub: `${formatNumber(stats.totalPhotos)} ফটো ডাউনলোড`,
            href: '/admin/analytics',
            icon: ImageIcon,
            gradient: 'from-emerald-500 to-teal-600',
            ring: 'hover:border-emerald-300',
        },
        {
            label: 'আজকের ভিজিটর',
            labelEn: 'Visitors',
            value: formatNumber(stats.todayVisitors),
            sub: `৭ দিনে ${formatNumber(stats.last7DaysVisitors)} ইউনিক`,
            href: '/admin/analytics',
            icon: Activity,
            gradient: 'from-cyan-500 to-blue-600',
            ring: 'hover:border-cyan-300',
        },
        {
            label: 'সক্রিয় বিজ্ঞাপন',
            labelEn: 'Active Ads',
            value: formatNumber(stats.activeAds),
            sub: `${formatNumber(stats.totalAdClicks)} মোট ক্লিক`,
            href: '/admin/advertisements',
            icon: Megaphone,
            gradient: 'from-amber-500 to-orange-600',
            ring: 'hover:border-amber-300',
        },
        {
            label: 'পেন্ডিং রিপোর্ট',
            labelEn: 'Reports',
            value: formatNumber(stats.pendingReports),
            sub: stats.pendingReports > 0 ? 'দ্রুত রিভিউ প্রয়োজন' : 'সবকিছু নিরাপদ ✓',
            href: '/admin/reports',
            icon: ShieldAlert,
            gradient: stats.pendingReports > 0 ? 'from-rose-500 to-red-600' : 'from-slate-500 to-slate-700',
            ring: stats.pendingReports > 0 ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300' : 'hover:border-slate-300',
        },
    ];

    const masterControls: {
        key: keyof QuickSettings;
        title: string;
        subtitle: string;
        icon: React.ComponentType<{ className?: string }>;
        dangerWhenOn?: boolean;
    }[] = [
        {
            key: 'maintenance_mode',
            title: 'মেইনটেন্যান্স মোড',
            subtitle: 'ভিজিটরদের মেইনটেন্যান্স নোটিশ দেখান',
            icon: Lock,
            dangerWhenOn: true,
        },
        {
            key: 'allow_guest_downloads',
            title: 'গেস্ট ফটো ডাউনলোড',
            subtitle: 'লগইন ছাড়াই ফ্রেম ডাউনলোডের অনুমতি',
            icon: Download,
        },
        {
            key: 'require_campaign_approval',
            title: 'ক্যাম্পেইন অ্যাপ্রুভাল',
            subtitle: 'নতুন ক্যাম্পেইন অ্যাডমিন অনুমোদনে যাবে',
            icon: ShieldCheck,
        },
        {
            key: 'enable_sms_verification',
            title: 'মোবাইল SMS OTP',
            subtitle: 'বাংলাদেশি নম্বর ভেরিফিকেশন চালু/বন্ধ',
            icon: Smartphone,
        },
        {
            key: 'ai_assistant_enabled',
            title: 'AI স্টুডিও ও চ্যাটবট',
            subtitle: 'এআই ফ্রেম সার্চ ও অ্যাসিস্ট্যান্ট',
            icon: Sparkles,
        },
        {
            key: 'enable_ai_bg_removal',
            title: 'AI ব্যাকগ্রাউন্ড রিমুভার',
            subtitle: 'অটো ব্যাকগ্রাউন্ড রিমুভ টুল',
            icon: Wand2,
        },
        {
            key: 'hero_slider_enabled',
            title: 'হোমপেজ হিরো স্লাইডার',
            subtitle: 'ইভেন্ট স্লাইডার ব্যানার প্রদর্শন',
            icon: Layout,
        },
        {
            key: 'google_login_enabled',
            title: 'Google লগইন',
            subtitle: '১-ক্লিকে গুগল সাইন-ইন অপশন',
            icon: Globe,
        },
    ];

    const managementTiles = [
        {
            title: 'ইউজার ও রোল',
            subtitle: `${formatNumber(stats.totalUsers)} জন ইউজার`,
            href: '/admin/users',
            icon: Users,
            color: 'text-blue-600 bg-blue-50 border-blue-100',
        },
        {
            title: 'ক্যাম্পেইন ম্যানেজার',
            subtitle: `${formatNumber(stats.totalCampaigns)} টি ক্যাম্পেইন`,
            href: '/admin/campaigns',
            icon: Layers,
            color: 'text-violet-600 bg-violet-50 border-violet-100',
        },
        {
            title: 'ক্যাটাগরি',
            subtitle: `${formatNumber(stats.totalCategories)} টি ক্যাটাগরি`,
            href: '/admin/categories',
            icon: Grid,
            color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
        },
        {
            title: 'ক্যাম্পেইন টাইপ',
            subtitle: `${formatNumber(stats.totalCampaignTypes)} টি লেআউট টাইপ`,
            href: '/admin/campaign-types',
            icon: Wand2,
            color: 'text-fuchsia-600 bg-fuchsia-50 border-fuchsia-100',
        },
        {
            title: 'বিজ্ঞাপন (Ads)',
            subtitle: `${formatNumber(stats.activeAds)} টি চালু বিজ্ঞাপন`,
            href: '/admin/advertisements',
            icon: Megaphone,
            color: 'text-amber-600 bg-amber-50 border-amber-100',
        },
        {
            title: 'হিরো স্লাইডার',
            subtitle: `${formatNumber(stats.activeHeroSlides)} টি অ্যাক্টিভ স্লাইড`,
            href: '/admin/settings?tab=hero',
            icon: Layout,
            color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        },
        {
            title: 'ভিজিটর অ্যানালিটিক্স',
            subtitle: `${formatNumber(stats.totalPageViews)} মোট ভিউ`,
            href: '/admin/analytics',
            icon: BarChart3,
            color: 'text-cyan-600 bg-cyan-50 border-cyan-100',
        },
        {
            title: 'সেটিংস, SEO ও SMS',
            subtitle: 'ব্র্যান্ডিং ও কনফিগারেশন',
            href: '/admin/settings',
            icon: Settings,
            color: 'text-slate-700 bg-slate-100 border-slate-200',
        },
    ];

    const maxVisitors = Math.max(1, ...dailyVisitors.map((d) => d.visitors));
    const isProductionEnv = systemHealth?.appEnv === 'production' && !systemHealth?.appDebug;

    return (
        <AdminLayout
            title="Super Admin Command Center"
            subtitle="এক জায়গা থেকেই পুরো প্ল্যাটফর্ম, ইউজার, ক্যাম্পেইন, বিজ্ঞাপন ও সিস্টেম কন্ট্রোল করুন"
        >
            <Head title="Super Admin Command Center - FrameFusion" />

            <div className="space-y-6">
                {/* Hero Command Console */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F1221] via-[#1B1F3B] to-[#2B1B54] p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/15">
                    {/* Ambient Glow */}
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-500/25 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="space-y-3 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/10 text-amber-300 border border-white/15 backdrop-blur-md">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>{isSuperAdmin ? 'Super Admin Console' : 'Admin Console'}</span>
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                                        quickSettings?.maintenance_mode
                                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                                            : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                                    }`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            quickSettings?.maintenance_mode ? 'bg-amber-300 animate-pulse' : 'bg-emerald-400'
                                        }`}
                                    />
                                    <span>{quickSettings?.maintenance_mode ? 'মেইনটেন্যান্স চালু' : 'সাইট লাইভ আছে'}</span>
                                </span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                                স্বাগতম, {auth?.user?.name || 'Super Admin'}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                নিচের ১-ক্লিক সুইচ ও কুইক প্যানেল থেকে পুরো সাইটের ফিচার চালু/বন্ধ, ক্যাম্পেইন অ্যাপ্রুভ, ইউজার ভেরিফাই, বিজ্ঞাপন ও অ্যানাউন্সমেন্ট তাৎক্ষণিক কন্ট্রোল করুন।
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                                href="/campaigns/create"
                                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                            >
                                <Plus className="w-4 h-4 text-brand-600" />
                                <span>নতুন ক্যাম্পেইন</span>
                            </Link>
                            <Link
                                href="/admin/advertisements"
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md transition-all"
                            >
                                <Megaphone className="w-3.5 h-3.5 text-amber-300" />
                                <span>বিজ্ঞাপন</span>
                            </Link>
                            <Link
                                href="/admin/settings?tab=ai"
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md transition-all"
                            >
                                <Sliders className="w-3.5 h-3.5 text-emerald-300" />
                                <span>SMS ও AI</span>
                            </Link>
                            <button
                                type="button"
                                onClick={handleClearCache}
                                disabled={clearingCache}
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md transition-all disabled:opacity-60"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 text-cyan-300 ${clearingCache ? 'animate-spin' : ''}`} />
                                <span>ক্যাশ ক্লিয়ার</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 6 KPI Metric Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
                    {statCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <Link
                                key={card.labelEn}
                                href={card.href}
                                className={`group bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3 ${card.ring}`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold text-slate-500 truncate">
                                        {card.label}
                                    </span>
                                    <div
                                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0`}
                                    >
                                        <Icon className="w-4 h-4" />
                                    </div>
                                </div>
                                <div>
                                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                                        {card.value}
                                    </div>
                                    <div className="text-[11px] font-medium text-slate-500 mt-1 truncate">
                                        {card.sub}
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Master 1-Click Control Center + Announcement & System Health */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    {/* Left 8 Columns: 8 Instant Master Feature Switches */}
                    <div className="xl:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                                    <Sliders className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900">
                                        ১-ক্লিক মাস্টার কন্ট্রোল (Quick Feature Switches)
                                    </h3>
                                    <p className="text-[11px] text-slate-500">
                                        কোনো সেটিংস পেজে না গিয়েই এখান থেকে সাথে সাথে ফিচার চালু বা বন্ধ করুন
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/settings"
                                className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                            >
                                <span>সব সেটিংস</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {masterControls.map((ctrl) => {
                                const Icon = ctrl.icon;
                                const isOn = Boolean(quickSettings?.[ctrl.key]);
                                const isBusy = togglingKey === ctrl.key;
                                const highlightDanger = ctrl.dangerWhenOn && isOn;

                                return (
                                    <button
                                        key={ctrl.key}
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleQuickToggle(ctrl.key)}
                                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 active:scale-[0.99] disabled:opacity-60 ${
                                            highlightDanger
                                                ? 'bg-rose-50/80 border-rose-200 hover:border-rose-300'
                                                : isOn
                                                ? 'bg-emerald-50/40 border-emerald-200/70 hover:border-emerald-300'
                                                : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    highlightDanger
                                                        ? 'bg-rose-100 text-rose-600'
                                                        : isOn
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-white text-slate-500 border border-slate-200'
                                                }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-extrabold text-slate-900 truncate">
                                                    {ctrl.title}
                                                </div>
                                                <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                                    {ctrl.subtitle}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Toggle Pill */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span
                                                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                                                    highlightDanger
                                                        ? 'bg-rose-200 text-rose-800'
                                                        : isOn
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-slate-200 text-slate-600'
                                                }`}
                                            >
                                                {isBusy ? '...' : isOn ? 'ON' : 'OFF'}
                                            </span>
                                            <div
                                                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                                                    highlightDanger
                                                        ? 'bg-rose-500 justify-end'
                                                        : isOn
                                                        ? 'bg-emerald-500 justify-end'
                                                        : 'bg-slate-300 justify-start'
                                                }`}
                                            >
                                                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right 4 Columns: Quick Announcement + System Health */}
                    <div className="xl:col-span-4 space-y-5">
                        {/* Quick Announcement Bar Control */}
                        <form
                            onSubmit={handleSaveAnnouncement}
                            className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-3.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                        <Megaphone className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-xs sm:text-sm font-black text-slate-900">
                                            টপ অ্যানাউন্সমেন্ট ব্যানার
                                        </h3>
                                        <p className="text-[10px] text-slate-500">পুরো সাইটের একদম উপরে নোটিশ দিন</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAnnouncementEnabled((prev) => !prev)}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-colors ${
                                        announcementEnabled
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {announcementEnabled ? 'চালু (ON)' : 'বন্ধ (OFF)'}
                                </button>
                            </div>

                            <textarea
                                rows={2}
                                value={announcementText}
                                onChange={(e) => setAnnouncementText(e.target.value)}
                                placeholder="যেমন: 🎉 নতুন বিজয় দিবস ফ্রেম যুক্ত হয়েছে! এখনই তৈরি করুন..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-brand-500 focus:ring-brand-500 text-xs p-2.5"
                            />

                            <button
                                type="submit"
                                disabled={savingAnnouncement}
                                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-extrabold transition-colors disabled:opacity-60"
                            >
                                {savingAnnouncement ? 'সংরক্ষণ হচ্ছে...' : 'অ্যানাউন্সমেন্ট সেভ করুন'}
                            </button>
                        </form>

                        {/* System Health & Quick Maintenance */}
                        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-3.5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-xs sm:text-sm font-black text-slate-900">
                                        সিস্টেম হেলথ (System Status)
                                    </h3>
                                </div>
                                <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                        (systemHealth?.missingTables?.length || 0) === 0
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}
                                >
                                    {(systemHealth?.missingTables?.length || 0) === 0 ? 'Healthy' : 'Check DB'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-slate-400 font-semibold">PHP / Laravel</div>
                                    <div className="font-extrabold text-slate-800 mt-0.5 truncate">
                                        {systemHealth?.phpVersion?.split('-')[0] || '8.x'} / v{systemHealth?.laravelVersion || '13'}
                                    </div>
                                </div>
                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-slate-400 font-semibold">Environment</div>
                                    <div
                                        className={`font-extrabold mt-0.5 uppercase ${
                                            isProductionEnv ? 'text-emerald-600' : 'text-amber-600'
                                        }`}
                                    >
                                        {systemHealth?.appEnv || 'production'}
                                        {systemHealth?.appDebug ? ' (DEBUG)' : ''}
                                    </div>
                                </div>
                            </div>

                            {systemHealth && systemHealth.missingTables.length > 0 && (
                                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                                    <span>
                                        মিসিং টেবিল: <strong>{systemHealth.missingTables.join(', ')}</strong> — সার্ভারে{' '}
                                        <code className="font-mono">php artisan migrate --force</code> চালান।
                                    </span>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleClearCache}
                                disabled={clearingCache}
                                className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${clearingCache ? 'animate-spin' : ''}`} />
                                <span>{clearingCache ? 'ক্লিয়ার হচ্ছে...' : 'সব সিস্টেম ও ভিউ ক্যাশ ক্লিয়ার করুন'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Management Modules Grid */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-slate-900">
                            সব ম্যানেজমেন্ট সেকশন (Quick Navigation Hub)
                        </h3>
                        <span className="text-[11px] text-slate-500">যেকোনো সেকশনে সরাসরি যান</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {managementTiles.map((tile) => {
                            const Icon = tile.icon;
                            return (
                                <Link
                                    key={tile.href}
                                    href={tile.href}
                                    className="group bg-white rounded-2xl border border-slate-200/80 hover:border-brand-300 p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3.5"
                                >
                                    <div
                                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${tile.color}`}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
                                            {tile.title}
                                        </div>
                                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                            {tile.subtitle}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* 7-Day Visitor Sparkline + Pending Reports Moderation */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* 7-Day Traffic Chart */}
                    <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-brand-600" />
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    গত ৭ দিনের ভিজিটর ট্রেন্ড
                                </h3>
                            </div>
                            <Link
                                href="/admin/analytics"
                                className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                            >
                                <span>বিস্তারিত অ্যানালিটিক্স</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        {dailyVisitors.length > 0 ? (
                            <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4">
                                {dailyVisitors.map((day) => {
                                    const pct = Math.max(8, Math.round((day.visitors / maxVisitors) * 100));
                                    return (
                                        <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                                            <span className="text-[10px] font-extrabold text-slate-700">
                                                {day.visitors}
                                            </span>
                                            <div className="w-full max-w-[38px] bg-slate-100 rounded-xl h-28 flex items-end overflow-hidden p-0.5">
                                                <div
                                                    style={{ height: `${pct}%` }}
                                                    className="w-full rounded-lg bg-gradient-to-t from-brand-600 via-indigo-500 to-violet-400 group-hover:from-brand-500 group-hover:to-fuchsia-400 transition-all"
                                                    title={`${day.date}: ${day.visitors} visitors, ${day.views} views`}
                                                />
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
                                                {day.date}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-44 flex flex-col items-center justify-center text-center text-xs text-slate-400 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                                <BarChart3 className="w-7 h-7 text-slate-300 mb-2" />
                                <p className="font-semibold text-slate-500">ভিজিটর ডেটা এখনো রেকর্ড হয়নি</p>
                                <p className="text-[11px] mt-0.5">ভিজিটর এলে এখানে ৭ দিনের গ্রাফ দেখা যাবে</p>
                            </div>
                        )}
                    </div>

                    {/* Recent Reports with 1-Click Resolve / Dismiss */}
                    <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-rose-500" />
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    সাম্প্রতিক রিপোর্ট
                                </h3>
                                {stats.pendingReports > 0 && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-700">
                                        {stats.pendingReports} পেন্ডিং
                                    </span>
                                )}
                            </div>
                            <Link
                                href="/admin/reports"
                                className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                            >
                                <span>সব দেখুন</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {recentReports.length > 0 ? (
                                recentReports.slice(0, 5).map((r) => (
                                    <div key={r.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                                        <div className="min-w-0">
                                            <div className="font-bold text-slate-900 truncate">
                                                {r.campaign?.title || `Campaign #${r.campaign_id}`}
                                            </div>
                                            <div className="text-[11px] text-slate-500 truncate">
                                                {r.reason} ·{' '}
                                                <span
                                                    className={`font-bold ${
                                                        r.status === 'pending'
                                                            ? 'text-rose-600'
                                                            : r.status === 'resolved'
                                                            ? 'text-emerald-600'
                                                            : 'text-slate-400'
                                                    }`}
                                                >
                                                    {r.status}
                                                </span>
                                            </div>
                                        </div>
                                        {r.status === 'pending' && (
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                    type="button"
                                                    disabled={busyAction === `rep-res-${r.id}`}
                                                    onClick={() =>
                                                        runInlinePost(`rep-res-${r.id}`, `/admin/reports/${r.id}/status`, {
                                                            status: 'resolved',
                                                        })
                                                    }
                                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                                                    title="Resolve Report"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyAction === `rep-dis-${r.id}`}
                                                    onClick={() =>
                                                        runInlinePost(`rep-dis-${r.id}`, `/admin/reports/${r.id}/status`, {
                                                            status: 'dismissed',
                                                        })
                                                    }
                                                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                                                    title="Dismiss Report"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="py-10 text-center">
                                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                                    <p className="text-xs font-bold text-slate-600">কোনো পেন্ডিং রিপোর্ট নেই</p>
                                    <p className="text-[11px] text-slate-400 mt-0.5">কমিউনিটি বর্তমানে নিরাপদ রয়েছে</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actionable Recent Campaigns & Recent Users */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Campaigns with 1-Click Inline Controls */}
                    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-violet-600" />
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    সাম্প্রতিক ক্যাম্পেইন (কুইক কন্ট্রোল)
                                </h3>
                            </div>
                            <Link
                                href="/admin/campaigns"
                                className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                            >
                                <span>সব ক্যাম্পেইন</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {recentCampaigns.length > 0 ? (
                                recentCampaigns.map((c) => (
                                    <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <img
                                                src={c.frame_url}
                                                alt=""
                                                className="w-11 h-11 rounded-xl object-contain bg-slate-50 border border-slate-200/70 p-0.5 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <Link
                                                        href={`/campaigns/${c.slug}`}
                                                        className="font-bold text-slate-900 hover:text-brand-600 transition-colors truncate max-w-[160px] sm:max-w-[220px]"
                                                    >
                                                        {c.title}
                                                    </Link>
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                                                            c.status === 'published'
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : c.status === 'pending'
                                                                ? 'bg-amber-100 text-amber-800'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {c.status}
                                                    </span>
                                                </div>
                                                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                                    {c.creator?.name || 'Creator'} · {formatNumber(c.supporters_count)} supporters
                                                </div>
                                            </div>
                                        </div>

                                        {/* 1-Click Actions */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            {c.status !== 'published' && (
                                                <button
                                                    type="button"
                                                    disabled={busyAction === `pub-${c.id}`}
                                                    onClick={() =>
                                                        runInlinePost(`pub-${c.id}`, `/admin/campaigns/${c.id}/status`, {
                                                            status: 'published',
                                                        })
                                                    }
                                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                                                    title="Approve / Publish"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                disabled={busyAction === `feat-${c.id}`}
                                                onClick={() => runInlinePost(`feat-${c.id}`, `/admin/campaigns/${c.id}/feature`)}
                                                className={`p-1.5 rounded-lg transition-colors ${
                                                    c.is_featured
                                                        ? 'bg-amber-100 text-amber-700'
                                                        : 'bg-slate-100 hover:bg-amber-50 text-slate-400 hover:text-amber-600'
                                                }`}
                                                title={c.is_featured ? 'Remove Featured' : 'Mark Featured'}
                                            >
                                                <Star className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyAction === `trend-${c.id}`}
                                                onClick={() => runInlinePost(`trend-${c.id}`, `/admin/campaigns/${c.id}/trending`)}
                                                className={`p-1.5 rounded-lg transition-colors ${
                                                    c.is_trending
                                                        ? 'bg-orange-100 text-orange-600'
                                                        : 'bg-slate-100 hover:bg-orange-50 text-slate-400 hover:text-orange-600'
                                                }`}
                                                title={c.is_trending ? 'Remove Trending' : 'Mark Trending'}
                                            >
                                                <Flame className="w-3.5 h-3.5" />
                                            </button>
                                            <Link
                                                href={`/campaigns/${c.id}/edit`}
                                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-500 hover:text-indigo-700 transition-colors"
                                                title="Edit Campaign"
                                            >
                                                <Edit className="w-3.5 h-3.5" />
                                            </Link>
                                            <a
                                                href={`/campaigns/${c.slug}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
                                                title="Open Campaign"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 py-8 text-center">কোনো ক্যাম্পেইন তৈরি হয়নি।</p>
                            )}
                        </div>
                    </div>

                    {/* Recent Users with 1-Click Inline Controls */}
                    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-blue-600" />
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    সাম্প্রতিক ইউজার (কুইক কন্ট্রোল)
                                </h3>
                            </div>
                            <Link
                                href="/admin/users"
                                className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                            >
                                <span>সব ইউজার</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {recentUsers.length > 0 ? (
                                recentUsers.map((u) => (
                                    <div key={u.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <Link href={`/admin/users/${u.id}`} className="flex items-center gap-3 min-w-0 group">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold flex items-center justify-center shrink-0">
                                                {u.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
                                                        {u.name}
                                                    </span>
                                                    {u.is_verified && (
                                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    )}
                                                    {u.status === 'suspended' && (
                                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-100 text-rose-700">
                                                            SUSPENDED
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[11px] text-slate-400 truncate block">
                                                    {u.email} · {u.campaigns_count || 0} campaigns
                                                </span>
                                            </div>
                                        </Link>

                                        {/* 1-Click User Controls */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                disabled={busyAction === `ver-${u.id}`}
                                                onClick={() =>
                                                    runInlinePost(`ver-${u.id}`, `/admin/users/${u.id}/toggle-verification`)
                                                }
                                                className={`p-1.5 rounded-lg transition-colors ${
                                                    u.is_verified
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600'
                                                }`}
                                                title={u.is_verified ? 'Unverify Creator' : 'Verify as Official Creator'}
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                            </button>
                                            {u.role !== 'super_admin' && (
                                                <button
                                                    type="button"
                                                    disabled={busyAction === `sus-${u.id}`}
                                                    onClick={() =>
                                                        runInlinePost(`sus-${u.id}`, `/admin/users/${u.id}/toggle-status`)
                                                    }
                                                    className={`p-1.5 rounded-lg transition-colors ${
                                                        u.status === 'suspended'
                                                            ? 'bg-rose-100 text-rose-700'
                                                            : 'bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600'
                                                    }`}
                                                    title={u.status === 'suspended' ? 'Reactivate User' : 'Suspend User'}
                                                >
                                                    <Ban className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            <Link
                                                href={`/admin/users/${u.id}`}
                                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                                            >
                                                <Eye className="w-3 h-3" />
                                                <span>প্রোফাইল</span>
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 py-8 text-center">কোনো ইউজার নেই।</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
