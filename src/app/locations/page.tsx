"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type Location = {
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
};

async function fetchLocations(): Promise<Location[]> {
    const res = await fetch("/api/location");
    if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    return res.json();
}

async function createLocation(data: unknown) {
    const res = await fetch("/api/location", {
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

export default function LocationsPage() {
    const qc = useQueryClient();
    const { data: locations = [], isLoading } = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: "", address: "", lat: "", lng: "" });
    const [formError, setFormError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: createLocation,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["locations"] });
            setShowForm(false);
            setForm({ name: "", address: "", lat: "", lng: "" });
            setFormError(null);
        },
        onError: (e: Error) => setFormError(e.message),
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        mutation.mutate({
            name: form.name,
            address: form.address,
            lat: form.lat ? parseFloat(form.lat) : null,
            lng: form.lng ? parseFloat(form.lng) : null,
        });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">สถานที่</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{locations.length} รายการ</p>
                </div>
                <button onClick={() => { setShowForm(true); setFormError(null); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    เพิ่มสถานที่
                </button>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">เพิ่มสถานที่ใหม่</h2>
                    {formError && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{formError}</p>}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ชื่อสถานที่ <span className="text-red-500">*</span></label>
                            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="คลังสินค้า A" />
                        </div>
                        <div className="flex flex-col gap-1.5 sm:col-span-1">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ที่อยู่ <span className="text-red-500">*</span></label>
                            <input required value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inputCls} placeholder="123 ถ.พหลโยธิน กรุงเทพฯ" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ละติจูด (GPS)</label>
                            <input type="number" step="any" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} className={inputCls} placeholder="13.7563" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ลองจิจูด (GPS)</label>
                            <input type="number" step="any" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} className={inputCls} placeholder="100.5018" />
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
                ) : locations.length === 0 ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">ยังไม่มีข้อมูลสถานที่</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ชื่อ</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ที่อยู่</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">พิกัด GPS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                {locations.map(l => (
                                    <tr key={l.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-5 py-4 font-medium text-gray-900 dark:text-slate-100 whitespace-nowrap">{l.name}</td>
                                        <td className="px-4 py-4 text-gray-500 dark:text-slate-400 max-w-sm truncate">{l.address}</td>
                                        <td className="px-4 py-4 text-gray-400 dark:text-slate-500 font-mono text-xs hidden md:table-cell">
                                            {l.lat != null && l.lng != null ? `${l.lat}, ${l.lng}` : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
