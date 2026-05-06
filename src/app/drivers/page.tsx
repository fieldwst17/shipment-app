"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type Driver = {
    id: string;
    name: string;
    license: string;
    phone: string;
    email: string | null;
    status: "AVAILABLE" | "ON_DUTY" | "OFF_DUTY" | "INACTIVE";
};

const statusConfig: Record<Driver["status"], { label: string; className: string }> = {
    AVAILABLE: { label: "พร้อมรับงาน", className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:ring-emerald-800" },
    ON_DUTY: { label: "กำลังปฏิบัติงาน", className: "bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-800" },
    OFF_DUTY: { label: "หยุดงาน", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:ring-amber-800" },
    INACTIVE: { label: "ไม่ใช้งาน", className: "bg-gray-100 text-gray-500 ring-1 ring-gray-200 dark:bg-slate-700 dark:text-slate-400 dark:ring-slate-600" },
};

async function fetchDrivers(): Promise<Driver[]> {
    const res = await fetch("/api/driver");
    if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    return res.json();
}

async function createDriver(data: Omit<Driver, "id">) {
    const res = await fetch("/api/driver", {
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

export default function DriversPage() {
    const qc = useQueryClient();
    const { data: drivers = [], isLoading } = useQuery({ queryKey: ["drivers"], queryFn: fetchDrivers });
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: "", license: "", phone: "", email: "", status: "AVAILABLE" as Driver["status"] });
    const [formError, setFormError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: createDriver,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["drivers"] });
            setShowForm(false);
            setForm({ name: "", license: "", phone: "", email: "", status: "AVAILABLE" });
            setFormError(null);
        },
        onError: (e: Error) => setFormError(e.message),
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        mutation.mutate({ ...form, email: form.email || null });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">คนขับ</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{drivers.length} รายการ</p>
                </div>
                <button onClick={() => { setShowForm(true); setFormError(null); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    เพิ่มคนขับ
                </button>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">เพิ่มคนขับใหม่</h2>
                    {formError && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{formError}</p>}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ชื่อ <span className="text-red-500">*</span></label>
                            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="สมชาย ใจดี" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">เลขใบขับขี่ <span className="text-red-500">*</span></label>
                            <input required value={form.license} onChange={e => setForm(f => ({ ...f, license: e.target.value }))} className={inputCls} placeholder="12345678901234" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">เบอร์โทร <span className="text-red-500">*</span></label>
                            <input required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inputCls} placeholder="0812345678" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">อีเมล</label>
                            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputCls} placeholder="driver@example.com" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">สถานะ</label>
                            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Driver["status"] }))} className={inputCls + " cursor-pointer"}>
                                <option value="AVAILABLE">พร้อมรับงาน</option>
                                <option value="ON_DUTY">กำลังปฏิบัติงาน</option>
                                <option value="OFF_DUTY">หยุดงาน</option>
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
                ) : drivers.length === 0 ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">ยังไม่มีข้อมูลคนขับ</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ชื่อ</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">ใบขับขี่</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">เบอร์โทร</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden lg:table-cell">อีเมล</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                {drivers.map(d => {
                                    const cfg = statusConfig[d.status];
                                    return (
                                        <tr key={d.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="px-5 py-4 font-medium text-gray-900 dark:text-slate-100">{d.name}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 font-mono text-xs hidden md:table-cell">{d.license}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden sm:table-cell">{d.phone}</td>
                                            <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden lg:table-cell">{d.email ?? "—"}</td>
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
