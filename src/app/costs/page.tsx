"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type CostType = "FUEL" | "TOLL" | "LABOR" | "MAINTENANCE" | "OTHER";

type Cost = {
    id: string;
    type: CostType;
    amount: number;
    currency: string;
    description: string | null;
    createdAt: string;
    shipment: { id: string; shipmentNumber: string } | null;
};

type Shipment = { id: string; shipmentNumber: string };

const typeConfig: Record<CostType, { label: string; className: string }> = {
    FUEL: { label: "ค่าน้ำมัน", className: "bg-orange-50 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:ring-orange-800" },
    TOLL: { label: "ค่าทางด่วน", className: "bg-violet-50 text-violet-700 ring-1 ring-violet-200 dark:bg-violet-900/20 dark:text-violet-400 dark:ring-violet-800" },
    LABOR: { label: "ค่าแรง", className: "bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-800" },
    MAINTENANCE: { label: "ค่าซ่อมบำรุง", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:ring-amber-800" },
    OTHER: { label: "อื่นๆ", className: "bg-gray-100 text-gray-500 ring-1 ring-gray-200 dark:bg-slate-700 dark:text-slate-400 dark:ring-slate-600" },
};

async function fetchCosts(): Promise<Cost[]> {
    const res = await fetch("/api/cost");
    if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    return res.json();
}

async function fetchShipments(): Promise<Shipment[]> {
    const res = await fetch("/api/shipment");
    if (!res.ok) return [];
    return res.json();
}

async function createCost(data: unknown) {
    const res = await fetch("/api/cost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? "สร้างไม่สำเร็จ");
    }
    return res.json();
}

const inputCls =
    "w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400 dark:placeholder-slate-500";

export default function CostsPage() {
    const qc = useQueryClient();
    const { data: costs = [], isLoading } = useQuery({ queryKey: ["costs"], queryFn: fetchCosts });
    const { data: shipments = [] } = useQuery({ queryKey: ["shipments-select"], queryFn: fetchShipments });
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ type: "FUEL" as CostType, amount: "", currency: "THB", description: "", shipmentId: "" });
    const [formError, setFormError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: createCost,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["costs"] });
            setShowForm(false);
            setForm({ type: "FUEL", amount: "", currency: "THB", description: "", shipmentId: "" });
            setFormError(null);
        },
        onError: (e: Error) => setFormError(e.message),
    });

    const totalThb = costs.filter(c => c.currency === "THB").reduce((s, c) => s + c.amount, 0);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!form.shipmentId) { setFormError("กรุณาเลือกงานขนส่ง"); return; }
        mutation.mutate({
            type: form.type,
            amount: parseFloat(form.amount),
            currency: form.currency,
            description: form.description || null,
            shipmentId: form.shipmentId,
        });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">ค่าใช้จ่าย</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{costs.length} รายการ {costs.length > 0 && `· รวม ${totalThb.toLocaleString()} THB`}</p>
                </div>
                <button onClick={() => { setShowForm(true); setFormError(null); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    เพิ่มค่าใช้จ่าย
                </button>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">เพิ่มค่าใช้จ่ายใหม่</h2>
                    {formError && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{formError}</p>}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">งานขนส่ง <span className="text-red-500">*</span></label>
                            <select required value={form.shipmentId} onChange={e => setForm(f => ({ ...f, shipmentId: e.target.value }))} className={inputCls + " cursor-pointer"}>
                                <option value="">— เลือกงานขนส่ง —</option>
                                {shipments.map(s => <option key={s.id} value={s.id}>{s.shipmentNumber}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ประเภท <span className="text-red-500">*</span></label>
                            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as CostType }))} className={inputCls + " cursor-pointer"}>
                                {(Object.entries(typeConfig) as [CostType, { label: string }][]).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">จำนวนเงิน <span className="text-red-500">*</span></label>
                            <input required type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className={inputCls} placeholder="500" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">สกุลเงิน</label>
                            <input value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className={inputCls} placeholder="THB" maxLength={3} />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">รายละเอียด</label>
                            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputCls} placeholder="ค่าน้ำมันดีเซล 50 ลิตร" />
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-slate-400 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">ยกเลิก</button>
                            <button type="submit" disabled={mutation.isPending} className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60">
                                {mutation.isPending ? "กำลังบันทึก..." : "บันทึก"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">กำลังโหลด...</div>
                ) : costs.length === 0 ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">ยังไม่มีข้อมูลค่าใช้จ่าย</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ประเภท</th>
                                    <th className="px-4 py-3.5 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">จำนวนเงิน</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">รายละเอียด</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">งานขนส่ง</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                {costs.map(c => {
                                    const cfg = typeConfig[c.type];
                                    return (
                                        <tr key={c.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.className}`}>{cfg.label}</span>
                                            </td>
                                            <td className="px-4 py-4 text-right font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                                                {c.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs font-normal text-gray-400">{c.currency}</span>
                                            </td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden md:table-cell max-w-xs truncate">{c.description ?? "—"}</td>
                                            <td className="px-4 py-4 hidden sm:table-cell">
                                                {c.shipment ? (
                                                    <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{c.shipment.shipmentNumber}</span>
                                                ) : "—"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
