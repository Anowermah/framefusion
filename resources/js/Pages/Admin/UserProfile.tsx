import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import AdminNav from '@/Components/AdminNav';
import {
    ArrowLeft, UserCheck, Shield, Ban, CheckCircle2,
    Mail, Calendar, Layers, Users as UsersIcon, LogIn, Save, ExternalLink
} from 'lucide-react';

export default function AdminUserProfile({
    targetUser,
    campaigns = [],
    totalSupporters = 0,
}: {
    targetUser: any;
    campaigns: any[];
    totalSupporters: number;
}) {
    const { auth } = usePage().props as any;
    const isSuperAdmin = auth?.user?.role === 'super_admin';

    const [name, setName] = useState(targetUser.name || '');
    const [email, setEmail] = useState(targetUser.email || '');
    const [phone, setPhone] = useState(targetUser.phone || '');
    const [bio, setBio] = useState(targetUser.bio || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        router.put(
            `/admin/users/${targetUser.id}`,
            { name, email, phone: phone || null, bio },
            { onFinish: () => setIsSaving(false) }
        );
    };

    const handleTogglePhoneVerify = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-phone-verification`);
    };

    const handleImpersonate = () => {
        if (!confirm(`${targetUser.name}-এর অ্যাকাউন্টে প্রবেশ করতে চান?`)) return;
        router.post(`/admin/users/${targetUser.id}/impersonate`);
    };

    const handleToggleStatus = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-status`);
    };

    const handleToggleVerify = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-verification`);
    };

    return (
        <MainLayout>
            <Head title={`${targetUser.name} - User Profile`} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/admin/users"
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                {targetUser.name}
                            </h1>
                            <p className="text-xs text-slate-500">{targetUser.email}</p>
                        </div>
                    </div>

                    {isSuperAdmin && auth?.user?.id !== targetUser.id && (
                        <button
                            type="button"
                            onClick={handleImpersonate}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm active:scale-95 transition-all"
                        >
                            <LogIn className="w-4 h-4" />
                            <span>Login as User</span>
                        </button>
                    )}
                </div>

                <AdminNav />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Profile Summary & Quick Controls */}
                    <div className="lg:col-span-5 space-y-5">
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center overflow-hidden shrink-0">
                                    {targetUser.avatar_url ? (
                                        <img src={targetUser.avatar_url} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        targetUser.name?.charAt(0).toUpperCase()
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-sm font-extrabold text-slate-900 truncate">{targetUser.name}</span>
                                        {targetUser.is_verified && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                                <CheckCircle2 className="w-3 h-3" /> Verified
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 flex-wrap">
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold text-slate-700 uppercase">
                                            {targetUser.role}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-full font-bold ${
                                            targetUser.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                        }`}>
                                            {targetUser.is_active ? 'Active' : 'Suspended'}
                                        </span>
                                        {targetUser.phone && (
                                            <span className={`px-2 py-0.5 rounded-full font-bold ${
                                                targetUser.phone_verified_at ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'
                                            }`}>
                                                📱 {targetUser.phone} {targetUser.phone_verified_at ? '✓' : '(Unverified)'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Campaigns</div>
                                    <div className="text-xl font-black text-slate-900 mt-0.5">{targetUser.campaigns_count ?? campaigns.length}</div>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Total Supporters</div>
                                    <div className="text-xl font-black text-slate-900 mt-0.5">{totalSupporters}</div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleToggleVerify}
                                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5"
                                >
                                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>{targetUser.is_verified ? 'Remove Verify' : 'Verify User'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleTogglePhoneVerify}
                                    className="flex-1 py-2 px-3 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100 text-xs font-bold text-indigo-700 flex items-center justify-center gap-1.5"
                                >
                                    <span>📱 {targetUser.phone_verified_at ? 'Unverify Phone' : 'Verify Phone'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleToggleStatus}
                                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5"
                                >
                                    <Ban className="w-3.5 h-3.5 text-rose-600" />
                                    <span>{targetUser.is_active ? 'Suspend' : 'Activate'}</span>
                                </button>
                            </div>
                        </div>

                        {/* Edit Profile Form */}
                        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
                            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
                                <Shield className="w-4 h-4 text-purple-600" />
                                <span>Edit User Profile</span>
                            </h2>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs focus:ring-purple-500 focus:border-purple-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs focus:ring-purple-500 focus:border-purple-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (বাংলাদেশি ১১ ডিজিট)</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="017XXXXXXXX"
                                    className="w-full rounded-xl border-slate-200 text-xs focus:ring-purple-500 focus:border-purple-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Bio</label>
                                <textarea
                                    rows={3}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="User bio..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
                            </button>
                        </form>
                    </div>

                    {/* Right: User's Campaigns */}
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                <Layers className="w-4 h-4 text-indigo-600" />
                                <span>User&apos;s Campaigns ({campaigns.length})</span>
                            </h2>
                        </div>

                        {campaigns.length > 0 ? (
                            <div className="space-y-2.5">
                                {campaigns.map((c: any) => (
                                    <div key={c.id} className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="text-xs font-extrabold text-slate-900 truncate">{c.title}</div>
                                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                                                <span>{c.supporters_count || 0} supporters</span>
                                                <span>·</span>
                                                <span className="uppercase font-semibold">{c.status}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Link
                                                href={`/campaigns/${c.slug}`}
                                                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-purple-600 flex items-center gap-1"
                                            >
                                                <ExternalLink className="w-3 h-3" /> View
                                            </Link>
                                            <Link
                                                href={`/campaigns/${c.id}/edit`}
                                                className="px-2.5 py-1.5 rounded-lg bg-purple-50 border border-purple-200 text-xs font-bold text-purple-700 hover:bg-purple-100"
                                            >
                                                Edit
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 py-10 text-center">This user has not created any campaigns yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
