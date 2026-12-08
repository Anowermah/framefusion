import React, { useState, useRef } from 'react';
import { Type, Sparkles, Check, Sliders } from 'lucide-react';

export interface TextFieldConfig {
    id: string;
    label: string;
    labelBn: string;
    enabled: boolean;
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    fontSize: number; // px on 1080px canvas
    color: string;
    align: 'left' | 'center' | 'right';
}

export interface LayoutConfig {
    enablePhoto: boolean;
    fields: TextFieldConfig[];
}

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
    enablePhoto: true,
    fields: [
        { id: 'name', label: 'Full Name', labelBn: 'আপনার নাম', enabled: false, x: 50, y: 80, fontSize: 44, color: '#FFFFFF', align: 'center' },
        { id: 'designation', label: 'Designation / Title', labelBn: 'পদবি / পরিচয়', enabled: false, x: 50, y: 87, fontSize: 28, color: '#FDE047', align: 'center' },
        { id: 'organization', label: 'Organization / Address', labelBn: 'প্রতিষ্ঠান / ঠিকানা', enabled: false, x: 50, y: 92, fontSize: 22, color: '#E2E8F0', align: 'center' },
        { id: 'slogan', label: 'Custom Slogan', labelBn: 'স্লোগান / বার্তা', enabled: false, x: 50, y: 12, fontSize: 30, color: '#FFFFFF', align: 'center' },
    ],
};

interface DynamicLayoutBuilderProps {
    campaignTypes?: Array<{ id: number; name: string; name_bn?: string; aspect_ratio: string; default_fields: string[] }>;
    selectedTypeId: number | string;
    onSelectTypeId: (id: number | string) => void;
    layoutConfig: LayoutConfig;
    onChangeLayout: (config: LayoutConfig) => void;
    previewImageUrl?: string | null;
}

export default function DynamicLayoutBuilder({
    campaignTypes = [],
    selectedTypeId,
    onSelectTypeId,
    layoutConfig,
    onChangeLayout,
    previewImageUrl,
}: DynamicLayoutBuilderProps) {
    const [activeFieldId, setActiveFieldId] = useState<string>('name');
    const [customFieldName, setCustomFieldName] = useState('');
    const [draggingFieldId, setDraggingFieldId] = useState<string | null>(null);
    const previewBoxRef = useRef<HTMLDivElement | null>(null);

    const handleTypeChange = (typeId: string) => {
        onSelectTypeId(typeId);
        const found = campaignTypes.find((t) => String(t.id) === typeId);
        if (found && found.default_fields) {
            const builtInIds = layoutConfig.fields.map((f) => f.id);
            const extraFields: TextFieldConfig[] = found.default_fields
                .filter((df) => df !== 'photo' && !builtInIds.includes(df))
                .map((df, idx) => ({
                    id: df,
                    label: df,
                    labelBn: df,
                    enabled: true,
                    x: 50,
                    y: Math.min(92, 65 + idx * 8),
                    fontSize: 28,
                    color: '#FFFFFF',
                    align: 'center',
                }));

            onChangeLayout({
                enablePhoto: found.default_fields.includes('photo'),
                fields: [
                    ...layoutConfig.fields.map((f) => ({
                        ...f,
                        enabled: found.default_fields.includes(f.id),
                    })),
                    ...extraFields,
                ],
            });
        }
    };

    const handleAddCustomField = () => {
        const trimmed = customFieldName.trim();
        if (!trimmed) return;
        if (layoutConfig.fields.some((f) => f.id === trimmed)) {
            setActiveFieldId(trimmed);
            setCustomFieldName('');
            return;
        }
        const newField: TextFieldConfig = {
            id: trimmed,
            label: trimmed,
            labelBn: trimmed,
            enabled: true,
            x: 50,
            y: 72,
            fontSize: 30,
            color: '#FFFFFF',
            align: 'center',
        };
        onChangeLayout({
            ...layoutConfig,
            fields: [...layoutConfig.fields, newField],
        });
        setActiveFieldId(trimmed);
        setCustomFieldName('');
    };

    const toggleField = (id: string) => {
        onChangeLayout({
            ...layoutConfig,
            fields: layoutConfig.fields.map((f) =>
                f.id === id ? { ...f, enabled: !f.enabled } : f
            ),
        });
        setActiveFieldId(id);
    };

    const updateField = (id: string, patch: Partial<TextFieldConfig>) => {
        onChangeLayout({
            ...layoutConfig,
            fields: layoutConfig.fields.map((f) =>
                f.id === id ? { ...f, ...patch } : f
            ),
        });
    };

    const activeField = layoutConfig.fields.find((f) => f.id === activeFieldId && f.enabled)
        || layoutConfig.fields.find((f) => f.enabled);

    return (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/40 border border-purple-200/80 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Canva-Style ডাইনামিক ডিজাইন সেটআপ</span>
                </h3>
                <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                    Dynamic Fields
                </span>
            </div>

            {/* Campaign Type Selector */}
            {campaignTypes.length > 0 && (
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">ক্যাম্পেইনের ধরণ (Campaign Type)</label>
                    <select
                        value={selectedTypeId}
                        onChange={(e) => handleTypeChange(e.target.value)}
                        className="w-full rounded-xl border-slate-200 text-xs font-semibold focus:ring-purple-500 focus:border-purple-500"
                    >
                        <option value="">সাধারণ ফ্রেম (Standard Frame)</option>
                        {campaignTypes.map((ct) => (
                            <option key={ct.id} value={ct.id}>
                                {ct.name_bn || ct.name} ({ct.aspect_ratio})
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Field Toggles */}
            <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">ব্যবহারকারী কী কী যুক্ত করতে পারবেন?</label>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => onChangeLayout({ ...layoutConfig, enablePhoto: !layoutConfig.enablePhoto })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                            layoutConfig.enablePhoto
                                ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        {layoutConfig.enablePhoto && <Check className="w-3.5 h-3.5" />}
                        <span>ছবি (Photo)</span>
                    </button>

                    {layoutConfig.fields.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => toggleField(f.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                                f.enabled
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            {f.enabled && <Check className="w-3.5 h-3.5" />}
                            <span>{f.labelBn}</span>
                        </button>
                    ))}
                </div>

                {/* Add Custom Field on the fly */}
                <div className="flex gap-2 pt-1">
                    <input
                        type="text"
                        value={customFieldName}
                        onChange={(e) => setCustomFieldName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomField();
                            }
                        }}
                        placeholder="ইচ্ছামতো নতুন ফিল্ড লিখুন (যেমন: মোবাইল, ওয়ার্ড নং)"
                        className="flex-1 rounded-xl border-slate-200 bg-white text-xs focus:ring-purple-500 focus:border-purple-500"
                    />
                    <button
                        type="button"
                        onClick={handleAddCustomField}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0"
                    >
                        + যোগ করুন
                    </button>
                </div>
            </div>

            {/* Live Preview + Position/Style Controls for Enabled Text Fields */}
            {layoutConfig.fields.some((f) => f.enabled) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-purple-200/60">
                    {/* Mini Live Preview (Canva-Style Direct Drag & Drop) */}
                    <div
                        ref={previewBoxRef}
                        onPointerMove={(e) => {
                            if (!draggingFieldId || !previewBoxRef.current) return;
                            const rect = previewBoxRef.current.getBoundingClientRect();
                            const nx = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
                            const ny = Math.max(5, Math.min(95, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
                            updateField(draggingFieldId, { x: nx, y: ny });
                        }}
                        onPointerUp={() => setDraggingFieldId(null)}
                        onPointerLeave={() => setDraggingFieldId(null)}
                        className="relative aspect-square bg-slate-900 rounded-xl overflow-hidden border border-slate-300 flex items-center justify-center touch-none select-none"
                    >
                        {previewImageUrl ? (
                            <img src={previewImageUrl} alt="Frame Preview" className="w-full h-full object-contain pointer-events-none select-none" />
                        ) : (
                            <span className="text-xs text-slate-400">ফ্রেম প্রিভিউ</span>
                        )}
                        {layoutConfig.fields.filter((f) => f.enabled).map((f) => (
                            <div
                                key={f.id}
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
                                    setActiveFieldId(f.id);
                                    setDraggingFieldId(f.id);
                                }}
                                className={`absolute cursor-move px-2 py-0.5 rounded border whitespace-nowrap select-none ${
                                    activeField?.id === f.id ? 'border-amber-400 bg-black/50 ring-1 ring-amber-400 z-10' : 'border-white/30 bg-black/25 hover:border-white/70'
                                }`}
                                style={{
                                    left: `${f.x}%`,
                                    top: `${f.y}%`,
                                    transform: f.align === 'center' ? 'translate(-50%, -50%)' : f.align === 'right' ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
                                    color: f.color,
                                    fontSize: `${Math.max(10, Math.round(f.fontSize * 0.35))}px`,
                                    fontWeight: 700,
                                }}
                            >
                                {f.labelBn}
                            </div>
                        ))}
                    </div>

                    {/* Active Field Styling */}
                    {activeField && (
                        <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-200">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <Sliders className="w-3.5 h-3.5 text-purple-600" />
                                    <span>{activeField.labelBn} সেটিংস</span>
                                </span>
                                <div className="flex gap-1">
                                    {layoutConfig.fields.filter((f) => f.enabled).map((f) => (
                                        <button
                                            key={f.id}
                                            type="button"
                                            onClick={() => setActiveFieldId(f.id)}
                                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                activeField.id === f.id ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {f.id}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500">X অবস্থান ({activeField.x}%)</label>
                                    <input
                                        type="range"
                                        min="5"
                                        max="95"
                                        value={activeField.x}
                                        onChange={(e) => updateField(activeField.id, { x: Number(e.target.value) })}
                                        className="w-full accent-purple-600 h-1.5"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500">Y অবস্থান ({activeField.y}%)</label>
                                    <input
                                        type="range"
                                        min="5"
                                        max="95"
                                        value={activeField.y}
                                        onChange={(e) => updateField(activeField.id, { y: Number(e.target.value) })}
                                        className="w-full accent-purple-600 h-1.5"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 items-center">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 block">সাইজ ({activeField.fontSize}px)</label>
                                    <input
                                        type="range"
                                        min="16"
                                        max="80"
                                        value={activeField.fontSize}
                                        onChange={(e) => updateField(activeField.id, { fontSize: Number(e.target.value) })}
                                        className="w-full accent-purple-600 h-1.5"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 block">রং</label>
                                    <input
                                        type="color"
                                        value={activeField.color}
                                        onChange={(e) => updateField(activeField.id, { color: e.target.value })}
                                        className="w-full h-7 rounded cursor-pointer border border-slate-200 p-0.5"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 block">অ্যালাইন</label>
                                    <select
                                        value={activeField.align}
                                        onChange={(e) => updateField(activeField.id, { align: e.target.value as any })}
                                        className="w-full rounded-lg border-slate-200 text-[11px] py-1"
                                    >
                                        <option value="left">Left</option>
                                        <option value="center">Center</option>
                                        <option value="right">Right</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
