import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    LayoutDashboard, Users, Layers, Grid, ShieldAlert,
    Settings, BarChart3, Megaphone, Wand2, ExternalLink,
    Menu, X, Sparkles
} from 'lucide-react';

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}

export default function AdminLayout({ title, subtitle, actions, children }: AdminLayoutProps) {
    const { url, props } = usePage();
    const auth = (props as any)?.auth;
    const isSuperAdmin = auth?.user?.role === 'super_admin';
    const [mobileOpen, setMobileOpen] = useState(false);

    const navGroups = [
        {
            heading: 'Core',
            items: [
                { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
                { href: '/admin/analytics', label: 'Visitor Analytics', icon: BarChart3 },
            ],
        },
        {
            heading: 'Management',
            items: [
                { href: '/admin/users', label: 'Users', icon: Users },
                { href: '/admin/campaigns', label: 'Campaigns', icon: Layers },
                { href: '/admin/categories', label: 'Categories', icon: Grid },
                { href: '/admin/campaign-types', label: 'Campaign Types', icon: Wand2 },
            ],
        },
        {
            heading: 'Monetization & Safety',
            items: [
                { href: '/admin/advertisements', label: 'বিজ্ঞাপন (Ads)', icon: Megaphone },
                { href: '/admin/reports', label: 'Reports', icon: ShieldAlert },
            ],
        },
        {
            heading: 'System',
            items: [
                { href: '/admin/settings', label: 'Settings & SMS', icon: Settings },
            ],
        },
    ];

    const renderNav = () => (
        <div className="space-y-5">
            {navGroups.map((group) => (
                <div key={group.heading} className="space-y-1">
                    <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {group.heading}
                    </div>
                    {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.exact ? url === item.href : url.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                                    isActive
                                        ? 'bg-slate-900 text-white shadow-xs font-bold'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                            >
                                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
                                <span className="truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            ))}

            <div className="pt-3 border-t border-slate-200/80">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>User Dashboard</span>
                </Link>
            </div>
        </div>
    );

    return (
        <MainLayout>
            <div className="min-h-screen bg-slate-50/70">
                <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
                    <div className="flex flex-col lg:flex-row gap-6 items-start">
                        {/* Desktop Sidebar */}
                        <aside className="hidden lg:block w-60 shrink-0 sticky top-20 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-5">
                            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-black text-slate-900 truncate">
                                        {isSuperAdmin ? 'Super Admin' : 'Admin Panel'}
                                    </div>
                                    <div className="text-[10px] text-slate-400 truncate">{auth?.user?.email}</div>
                                </div>
                            </div>
                            {renderNav()}
                        </aside>

                        {/* Main Content Area */}
                        <main className="flex-1 min-w-0 w-full space-y-6">
                            {/* Unified Page Header */}
                            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => setMobileOpen(!mobileOpen)}
                                        className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        aria-label="Toggle Admin Menu"
                                    >
                                        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                                    </button>
                                    <div className="min-w-0">
                                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
                                            {title}
                                        </h1>
                                        {subtitle && (
                                            <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
                                        )}
                                    </div>
                                </div>
                                {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
                            </div>

                            {/* Mobile Sidebar Drawer */}
                            {mobileOpen && (
                                <div className="lg:hidden bg-white rounded-2xl border border-slate-200/80 shadow-md p-4">
                                    {renderNav()}
                                </div>
                            )}

                            {/* Page Body */}
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
