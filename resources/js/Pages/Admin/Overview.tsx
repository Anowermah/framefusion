import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Users, Layers, Image as ImageIcon, ShieldAlert, Sparkles,
    ArrowRight, BarChart3, Settings, Wand2, TrendingUp, CheckCircle2
} from 'lucide-react';

interface AdminOverviewProps {
    stats: {
        totalUsers: number;
        totalCampaigns: number;
        totalPhotos: number;
        pendingReports: number;
        totalSupporters: number;
    };
    recentUsers: any[];
    recentCampaigns: any[];
    recentReports: any[];
}

export default function Overview({ stats, recentUsers = [], recentCampaigns = [] }: AdminOverviewProps) {
    const { auth } = usePage().props as any;
    const isSuperAdmin = auth?.user?.role === 'super_admin';

    const statCards = [
        {
            label: 'Total Users',
            value: stats.totalUsers,
            sub: 'Registered accounts',
            href: '/admin/users',
            icon: Users,
            gradient: 'from-blue-500 to-indigo-600',
            bgSoft: 'bg-blue-50/80 border-blue-200/60',
        },
        {
            label: 'Active Campaigns',
            value: stats.totalCampaigns,
            sub: `${stats.totalSupporters || 0} total supporters`,
            href: '/admin/campaigns',
            icon: Layers,
            gradient: 'from-purple-500 to-indigo-600',
            bgSoft: 'bg-purple-50/80 border-purple-200/60',
        },
        {
            label: 'Photos Generated',
            value: stats.totalPhotos,
            sub: 'High-res downloads',
            href: '/admin/analytics',
            icon: ImageIcon,
            gradient: 'from-emerald-500 to-teal-600',
            bgSoft: 'bg-emerald-50/80 border-emerald-200/60',
        },
        {
            label: 'Pending Reports',
            value: stats.pendingReports,
            sub: stats.pendingReports > 0 ? 'Needs review' : 'All clear',
            href: '/admin/reports',
            icon: ShieldAlert,
            gradient: 'from-rose-500 to-orange-600',
            bgSoft: 'bg-rose-50/80 border-rose-200/60',
        },
    ];

    return (
        <AdminLayout
            title="System Overview"
            subtitle="Monitor platform growth, manage users, campaigns, and system settings"
        >
            <Head title="Admin Overview - FrameFusion" />

            <div className="space-y-6">
                {/* Modern Hero Console Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white shadow-xl">
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-amber-300 border border-white/15 backdrop-blur-md uppercase tracking-wider">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{isSuperAdmin ? '👑 Super Admin Console' : 'Admin Console'}</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                                Welcome back, {auth?.user?.name?.split(' ')[0] || 'Admin'}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                                Monitor platform growth, manage users &amp; campaigns, customize dynamic campaign types, and control SMS &amp; AI settings from one place.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/admin/campaign-types"
                                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                            >
                                <Wand2 className="w-3.5 h-3.5 text-purple-600" />
                                <span>Campaign Types</span>
                            </Link>
                            <Link
                                href="/admin/analytics"
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition-all"
                            >
                                <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
                                <span>Visitor Analytics</span>
                            </Link>
                            <Link
                                href="/admin/settings"
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition-all"
                            >
                                <Settings className="w-3.5 h-3.5 text-amber-300" />
                                <span>Settings</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                    {statCards.map((sc, i) => {
                        const Icon = sc.icon;
                        return (
                            <Link
                                key={i}
                                href={sc.href}
                                className="group p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between gap-3"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                        {sc.label}
                                    </span>
                                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${sc.gradient} text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform`}>
                                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </div>
                                </div>
                                <div>
                                    <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                        {sc.value}
                                    </div>
                                    <span className="text-[11px] font-medium text-slate-500 mt-0.5 block">
                                        {sc.sub}
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Grid of Recent Data */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                    {/* Recent Campaigns */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-purple-600" />
                                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Recent Campaigns</h2>
                            </div>
                            <Link href="/admin/campaigns" className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1">
                                <span>View all</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {recentCampaigns.length > 0 ? (
                                recentCampaigns.map((c) => (
                                    <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <Link href={`/campaigns/${c.slug}`} className="flex items-center gap-3 min-w-0 group">
                                            <img
                                                src={c.frame_url}
                                                alt=""
                                                className="w-10 h-10 rounded-xl object-contain bg-slate-50 border border-slate-200/70 p-0.5 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <span className="font-bold text-slate-900 group-hover:text-purple-600 transition-colors block truncate max-w-[180px] sm:max-w-xs">
                                                    {c.title}
                                                </span>
                                                <span className="text-[11px] text-slate-400 truncate block">
                                                    By {c.creator?.name || 'Creator'}
                                                </span>
                                            </div>
                                        </Link>
                                        <span className="text-[11px] font-bold text-indigo-700 shrink-0 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100">
                                            {c.supporters_count || 0} supporters
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 py-8 text-center">No campaigns created yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Recent Users */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-blue-600" />
                                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Recent Users</h2>
                            </div>
                            <Link href="/admin/users" className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1">
                                <span>Manage users</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {recentUsers.length > 0 ? (
                                recentUsers.map((u) => (
                                    <div key={u.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                                        <Link href={`/admin/users/${u.id}`} className="flex items-center gap-3 min-w-0 group">
                                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold flex items-center justify-center shrink-0">
                                                {u.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-bold text-slate-900 group-hover:text-purple-600 transition-colors truncate">
                                                        {u.name}
                                                    </span>
                                                    {u.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                                                </div>
                                                <span className="text-[11px] text-slate-400 truncate block">{u.email}</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href={`/admin/users/${u.id}`}
                                            className="text-[11px] font-bold text-slate-600 hover:text-purple-700 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-purple-50 transition-colors shrink-0"
                                        >
                                            Profile
                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 py-8 text-center">No users registered yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
