"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type Vehicle = {
    id: string;
    plateNumber: string;
    type: "TRUCK" | "VAN" | "MOTORCYCLE" | "CAR" | "OTHER";
    brand: string | null;
    model: string | null;
    capacity: number | null;
    status: "AVAILABLE" | "IN_USE" | "MAINTENANCE" | "INACTIVE";
};

const typeLabel: Record<Vehicle["type"], string> = {
    TRUCK: "รถบรรทุก", VAN: "รถตู้", MOTORCYCLE: "รถมอเตอร์ไซค์", CAR: "รถยนต์", OTHER: "อื่นๆ",
};

const statusConfig: Record<Vehicle["status"], { label: string; className: string }> = {
    AVAILABLE: { label: "พร้อมใช้งาน", className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:ring-emerald-800" },
    IN_USE: { label: "กำลังใช้งาน", className: "bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-800" },
    MAINTENANCE: { label: "ซ่อมบำรุง", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:ring-amber-800" },
    INACTIVE: { label: "ไม่ใช้งาน", className: "bg-gray-100 text-gray-500 ring-1 ring-gray-200 dark:bg-slate-700 dark:text-slate-400 dark:ring-slate-600" },
};

async function fetchVehicles(): Promise<Vehicle[]> {
    const res = await fetch("/api/vehicle");
    if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    return res.json();
}

async function createVehicle(data: unknown) {
    const res = await fetch("/api/vehicle", {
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

export default function VehiclesPage() {
    const qc = useQueryClient();
    const { data: vehicles = [], isLoading } = useQuery({ queryKey: ["vehicles"], queryFn: fetchVehicles });
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ plateNumber: "", type: "TRUCK" as Vehicle["type"], brand: "", model: "", capacity: "", status: "AVAILABLE" as Vehicle["status"] });
    const [formError, setFormError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: createVehicle,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["vehicles"] });
            setShowForm(false);
            setForm({ plateNumber: "", type: "TRUCK", brand: "", model: "", capacity: "", status: "AVAILABLE" });
            setFormError(null);
        },
        onError: (e: Error) => setFormError(e.message),
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        mutation.mutate({
            plateNumber: form.plateNumber,
            type: form.type,
            brand: form.brand || null,
            model: form.model || null,
            capacity: form.capacity ? parseFloat(form.capacity) : null,
            status: form.status,
        });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">ยานพาหนะ</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{vehicles.length} รายการ</p>
                </div>
                <button onClick={() => { setShowForm(true); setFormError(null); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    เพิ่มยานพาหนะ
                </button>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">เพิ่มยานพาหนะใหม่</h2>
                    {formError && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{formError}</p>}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ทะเบียนรถ <span className="text-red-500">*</span></label>
                            <input required value={form.plateNumber} onChange={e => setForm(f => ({ ...f, plateNumber: e.target.value }))} className={inputCls} placeholder="กข 1234 กรุงเทพมหานคร" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ประเภท <span className="text-red-500">*</span></label>
                            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as Vehicle["type"] }))} className={inputCls + " cursor-pointer"}>
                                {(Object.entries(typeLabel) as [Vehicle["type"], string][]).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ยี่ห้อ</label>
                            <input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} className={inputCls} placeholder="Isuzu" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">รุ่น</label>
                            <input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} className={inputCls} placeholder="D-Max" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">น้ำหนักบรรทุก (กก.)</label>
                            <input type="number" min="0" step="0.1" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} className={inputCls} placeholder="5000" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">สถานะ</label>
                            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Vehicle["status"] }))} className={inputCls + " cursor-pointer"}>
                                <option value="AVAILABLE">พร้อมใช้งาน</option>
                                <option value="IN_USE">กำลังใช้งาน</option>
                                <option value="MAINTENANCE">ซ่อมบำรุง</option>
                                <option value="INACTIVE">ไม่ใช้งาน</option>
                            </select>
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
                ) : vehicles.length === 0 ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">ยังไม่มีข้อมูลยานพาหนะ</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ทะเบียน</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">ประเภท</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">ยี่ห้อ / รุ่น</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden lg:table-cell">บรรทุก (กก.)</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                {vehicles.map(v => {
                                    const cfg = statusConfig[v.status];
                                    return (
                                        <tr key={v.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="px-5 py-4 font-medium text-gray-900 dark:text-slate-100">{v.plateNumber}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden sm:table-cell">{typeLabel[v.type]}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden md:table-cell">{[v.brand, v.model].filter(Boolean).join(" ") || "—"}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden lg:table-cell">{v.capacity?.toLocaleString() ?? "—"}</td>
                                            <td className="px-4 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.className}`}>{cfg.label}</span>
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
