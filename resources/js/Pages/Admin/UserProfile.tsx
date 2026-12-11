import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    UserCheck,
    Shield,
    Ban,
    CheckCircle2,
    Layers,
    LogIn,
    Save,
    ExternalLink,
    Key,
    Trash2,
    Smartphone,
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
    const { auth, errors = {} } = usePage().props as any;
    const isSuperAdmin = auth?.user?.role === 'super_admin';
    const isSelf = auth?.user?.id === targetUser.id;
    const canModify = !(targetUser.role === 'super_admin' && !isSuperAdmin);
    const isActive = (targetUser.status || 'active') === 'active';

    const [name, setName] = useState(targetUser.name || '');
    const [email, setEmail] = useState(targetUser.email || '');
    const [phone, setPhone] = useState(targetUser.phone || '');
    const [bio, setBio] = useState(targetUser.bio || '');
    const [isSaving, setIsSaving] = useState(false);

    const [newPassword, setNewPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        router.put(
            `/admin/users/${targetUser.id}`,
            { name, email, phone: phone.trim() || null, bio },
            {
                preserveScroll: true,
                onFinish: () => setIsSaving(false),
            }
        );
    };

    const handleRoleChange = (newRole: string) => {
        router.post(`/admin/users/${targetUser.id}/role`, { role: newRole }, { preserveScroll: true });
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 8) return;
        setSavingPassword(true);
        router.post(
            `/admin/users/${targetUser.id}/reset-password`,
            { password: newPassword },
            {
                preserveScroll: true,
                onSuccess: () => setNewPassword(''),
                onFinish: () => setSavingPassword(false),
            }
        );
    };

    const handleTogglePhoneVerify = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-phone-verification`, {}, { preserveScroll: true });
    };

    const handleImpersonate = () => {
        if (!confirm(`${targetUser.name}-এর অ্যাকাউন্টে প্রবেশ করতে চান?`)) return;
        router.post(`/admin/users/${targetUser.id}/impersonate`);
    };

    const handleToggleStatus = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-status`, {}, { preserveScroll: true });
    };

    const handleToggleVerify = () => {
        router.post(`/admin/users/${targetUser.id}/toggle-verification`, {}, { preserveScroll: true });
    };

    const handleDeleteUser = () => {
        if (
            confirm(
                `আপনি কি নিশ্চিতভাবে "${targetUser.name}" (${targetUser.email}) অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?`
            )
        ) {
            router.delete(`/admin/users/${targetUser.id}`, {
                onSuccess: () => router.visit('/admin/users'),
            });
        }
    };

    return (
        <AdminLayout
            title={targetUser.name}
            subtitle={targetUser.email}
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/users"
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Users</span>
                    </Link>
                    {isSuperAdmin && !isSelf && (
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
            }
        >
            <Head title={`${targetUser.name} - User Profile`} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Profile Summary & Account Controls */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center overflow-hidden shrink-0">
                                {targetUser.avatar_url ? (
                                    <img src={targetUser.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    targetUser.name?.charAt(0)?.toUpperCase() || 'U'
                                )}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-extrabold text-slate-900 truncate">
                                        {targetUser.name}
                                    </span>
                                    {targetUser.is_verified && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                            <CheckCircle2 className="w-3 h-3" /> Verified
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500 flex-wrap">
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold text-slate-700 uppercase">
                                        {targetUser.role}
                                    </span>
                                    <span
                                        className={`px-2 py-0.5 rounded-full font-bold ${
                                            isActive
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                                        }`}
                                    >
                                        {isActive ? 'Active' : 'Suspended'}
                                    </span>
                                    {targetUser.phone && (
                                        <span
                                            className={`px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                                                targetUser.phone_verified_at
                                                    ? 'bg-indigo-50 text-indigo-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            <Smartphone className="w-3 h-3" />
                                            {targetUser.phone} {targetUser.phone_verified_at ? '✓' : '(Unverified)'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="text-[10px] font-bold uppercase text-slate-400">Campaigns</div>
                                <div className="text-xl font-black text-slate-900 mt-0.5">
                                    {targetUser.campaigns_count ?? campaigns.length}
                                </div>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="text-[10px] font-bold uppercase text-slate-400">Total Supporters</div>
                                <div className="text-xl font-black text-slate-900 mt-0.5">{totalSupporters}</div>
                            </div>
                        </div>

                        {/* Role Control */}
                        <div className="pt-2 border-t border-slate-100 space-y-1.5">
                            <label className="text-[11px] font-bold text-slate-600 block">
                                অ্যাকাউন্ট রোল (User Role)
                            </label>
                            <select
                                value={targetUser.role}
                                disabled={!canModify}
                                onChange={(e) => handleRoleChange(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-xs font-bold focus:border-brand-500 focus:ring-brand-500 disabled:opacity-60"
                            >
                                <option value="user">User</option>
                                <option value="creator">Creator</option>
                                <option value="admin">Admin</option>
                                {(isSuperAdmin || targetUser.role === 'super_admin') && (
                                    <option value="super_admin">👑 Super Admin</option>
                                )}
                            </select>
                        </div>

                        {/* Quick Action Buttons */}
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
                                disabled={!canModify}
                                onClick={handleTogglePhoneVerify}
                                className="flex-1 py-2 px-3 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100 text-xs font-bold text-indigo-700 flex items-center justify-center gap-1.5 disabled:opacity-60"
                            >
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>{targetUser.phone_verified_at ? 'Unverify Phone' : 'Verify Phone'}</span>
                            </button>
                            {!isSelf && canModify && (
                                <button
                                    type="button"
                                    onClick={handleToggleStatus}
                                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                                        isActive
                                            ? 'border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800'
                                            : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                                    }`}
                                >
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>{isActive ? 'Suspend' : 'Activate'}</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Edit Profile Form */}
                    <form
                        onSubmit={handleSaveProfile}
                        className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-3"
                    >
                        <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-brand-600" />
                            <span>Edit User Profile</span>
                        </h2>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-xs focus:ring-brand-500 focus:border-brand-500"
                                required
                            />
                            {errors?.name && <p className="text-[11px] text-rose-600 font-semibold mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-xs focus:ring-brand-500 focus:border-brand-500"
                                required
                            />
                            {errors?.email && <p className="text-[11px] text-rose-600 font-semibold mt-1">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                Mobile Number (বাংলাদেশি ১১ ডিজিট)
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="017XXXXXXXX"
                                className="w-full rounded-xl border-slate-200 text-xs focus:ring-brand-500 focus:border-brand-500"
                            />
                            {errors?.phone && <p className="text-[11px] text-rose-600 font-semibold mt-1">{errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Bio</label>
                            <textarea
                                rows={3}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-xs focus:ring-brand-500 focus:border-brand-500"
                                placeholder="User bio..."
                            />
                            {errors?.bio && <p className="text-[11px] text-rose-600 font-semibold mt-1">{errors.bio}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSaving || !canModify}
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-brand-600 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
                        </button>
                    </form>

                    {/* Password Reset & Danger Zone */}
                    {canModify && (
                        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                            <form onSubmit={handleResetPassword} className="space-y-2.5">
                                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                    <Key className="w-4 h-4 text-amber-600" />
                                    <span>পাসওয়ার্ড রিসেট করুন (Reset Password)</span>
                                </h2>
                                <input
                                    type="password"
                                    minLength={8}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="নতুন পাসওয়ার্ড লিখুন (কমপক্ষে ৮ অক্ষর)"
                                    className="w-full rounded-xl border-slate-200 text-xs focus:ring-brand-500 focus:border-brand-500"
                                />
                                {errors?.password && (
                                    <p className="text-[11px] text-rose-600 font-semibold">{errors.password}</p>
                                )}
                                <button
                                    type="submit"
                                    disabled={savingPassword || newPassword.length < 8}
                                    className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-extrabold transition-colors"
                                >
                                    {savingPassword ? 'Updating...' : 'Update Password'}
                                </button>
                            </form>

                            {!isSelf && (
                                <div className="pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={handleDeleteUser}
                                        className="w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Delete User Account Permanently</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right: User's Campaigns */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <Layers className="w-4 h-4 text-indigo-600" />
                            <span>User&apos;s Campaigns ({campaigns.length})</span>
                        </h2>
                    </div>

                    {campaigns.length > 0 ? (
                        <div className="space-y-2.5">
                            {campaigns.map((c: any) => (
                                <div
                                    key={c.id}
                                    className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3"
                                >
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
                                            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-brand-600 flex items-center gap-1"
                                        >
                                            <ExternalLink className="w-3 h-3" /> View
                                        </Link>
                                        <Link
                                            href={`/campaigns/${c.id}/edit`}
                                            className="px-2.5 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-xs font-bold text-brand-700 hover:bg-brand-100"
                                        >
                                            Edit
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400 py-10 text-center">
                            This user has not created any campaigns yet.
                        </p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
