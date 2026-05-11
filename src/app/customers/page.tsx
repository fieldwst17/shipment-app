"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type Customer = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    address: string | null;
    createdAt: string;
};

async function fetchCustomers(): Promise<Customer[]> {
    const res = await fetch("/api/customer");
    if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
    return res.json();
}

async function createCustomer(data: Omit<Customer, "id" | "createdAt">) {
    const res = await fetch("/api/customer", {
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

export default function CustomersPage() {
    const qc = useQueryClient();
    const { data: customers = [], isLoading } = useQuery({ queryKey: ["customers"], queryFn: fetchCustomers });
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
    const [formError, setFormError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: createCustomer,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["customers"] });
            setShowForm(false);
            setForm({ name: "", email: "", phone: "", address: "" });
            setFormError(null);
        },
        onError: (e: Error) => setFormError(e.message),
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setFormError(null);
        mutation.mutate({ name: form.name, email: form.email, phone: form.phone || null, address: form.address || null });
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">ลูกค้า</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{customers.length} รายการ</p>
                </div>
                <button
                    onClick={() => { setShowForm(true); setFormError(null); }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    เพิ่มลูกค้า
                </button>
            </div>

            {/* Create form */}
            {showForm && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">เพิ่มลูกค้าใหม่</h2>
                    {formError && (
                        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{formError}</p>
                    )}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ชื่อลูกค้า <span className="text-red-500">*</span></label>
                            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="บริษัท ABC จำกัด" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">อีเมล <span className="text-red-500">*</span></label>
                            <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={inputCls} placeholder="contact@example.com" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">เบอร์โทร</label>
                            {/* กรอกเบอร์โทรโดยให้กรอกได้เฉพาะตัวเลข และจำกัดความยาวไม่เกิน 10 หลัก (สำหรับเบอร์โทรศัพท์ในประเทศไทย) */}
                            <input
                                value={form.phone}
                                onChange={e => {
                                    const onlyNumbers = e.target.value.replace(/\D/g, '')
                                    const limited = onlyNumbers.slice(0, 10)

                                    setForm(f => ({
                                        ...f,
                                        phone: limited
                                    }))
                                }}
                                className={inputCls}
                                placeholder="0812345678"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">ที่อยู่</label>
                            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className={inputCls} placeholder="123 ถ.สุขุมวิท กรุงเทพฯ" />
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

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">กำลังโหลด...</div>
                ) : customers.length === 0 ? (
                    <div className="p-12 text-center text-sm text-gray-400 dark:text-slate-500">ยังไม่มีข้อมูลลูกค้า</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">ชื่อ</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">อีเมล</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">เบอร์โทร</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide hidden lg:table-cell">ที่อยู่</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                {customers.map(c => (
                                    <tr key={c.id} className="hover:bg-gray-50/70 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="px-5 py-4 font-medium text-gray-900 dark:text-slate-100">{c.name}</td>
                                        <td className="px-4 py-4 text-gray-500 dark:text-slate-400">{c.email}</td>
                                        <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden sm:table-cell">{c.phone ?? "—"}</td>
                                        <td className="px-4 py-4 text-gray-500 dark:text-slate-400 hidden lg:table-cell max-w-xs truncate">{c.address ?? "—"}</td>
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
