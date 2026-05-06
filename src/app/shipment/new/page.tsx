"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DatePickerInput } from "@/components/picker/DatePicker";
// ─── Types ───────────────────────────────────────────────
type Customer = { id: string; name: string };
type Driver = { id: string; name: string; phone: string };
type Vehicle = { id: string; plateNumber: string; brand: string | null; model: string | null };
type Location = { id: string; name: string; address: string };

type DropRow = { locationId: string; notes: string };

// ─── Helpers ─────────────────────────────────────────────
function generateShipmentNumber() {
    const now = new Date();
    const ymd =
        now.getFullYear().toString() +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `SHP-${ymd}-${rand}`;
}

// ─── Page ─────────────────────────────────────────────────
export default function NewShipmentPage() {
    const router = useRouter();

    // ── Remote data
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [locations, setLocations] = useState<Location[]>([]);
    const [loadingMaster, setLoadingMaster] = useState(true);

    // ── Form state
    const [shipmentNumber, setShipmentNumber] = useState(generateShipmentNumber);
    const [customerId, setCustomerId] = useState("");
    const [originLocationId, setOriginLocationId] = useState("");
    const [destinationLocationId, setDestinationLocationId] = useState("");
    const [driverId, setDriverId] = useState("");
    const [vehicleId, setVehicleId] = useState("");
    const [scheduledAt, setScheduledAt] = useState(""); // กำหนดค่าวันที่เป็น string ในรูปแบบ "YYYY-MM-DD" เพื่อใช้กับ DatePickerInput
    const [notes, setNotes] = useState("");
    const [drops, setDrops] = useState<DropRow[]>([]);

    // ── Submit state
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // ── Load master data
    useEffect(() => {
        const safeFetch = (url: string) =>
            fetch(url)
                .then((r) => r.json())
                .then((data) => (Array.isArray(data) ? data : []))
                .catch(() => []);

        Promise.all([
            safeFetch("/api/customer"),
            safeFetch("/api/driver"),
            safeFetch("/api/vehicle"),
            safeFetch("/api/location"),
        ])
            .then(([c, d, v, l]) => {
                setCustomers(c);
                setDrivers(d);
                setVehicles(v);
                setLocations(l);
            })
            .finally(() => setLoadingMaster(false));
    }, []);

    // ── Drops helpers
    function addDrop() {
        setDrops((prev) => [...prev, { locationId: "", notes: "" }]);
    }
    function removeDrop(index: number) {
        setDrops((prev) => prev.filter((_, i) => i !== index));
    }
    function updateDrop(index: number, field: keyof DropRow, value: string) {
        setDrops((prev) =>
            prev.map((d, i) => (i === index ? { ...d, [field]: value } : d)),
        );
    }

    // ── Submit
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitError(null);
        setSubmitting(true);

        try {
            const payload = {
                shipmentNumber,
                customerId,
                originLocationId,
                destinationLocationId,
                ...(driverId ? { driverId } : {}),
                ...(vehicleId ? { vehicleId } : {}),
                ...(scheduledAt ? { scheduledAt: new Date(scheduledAt).toISOString() } : {}),
                ...(notes.trim() ? { notes: notes.trim() } : {}),
                drops: drops
                    .filter((d) => d.locationId)
                    .map((d, i) => ({
                        sequence: i + 1,
                        locationId: d.locationId,
                        ...(d.notes.trim() ? { notes: d.notes.trim() } : {}),
                    })),
            };

            const res = await fetch("/api/shipment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`);
            }

            router.push("/shipment");
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
        } finally {
            setSubmitting(false);
        }
    }

    // ── Section wrapper
    const Section = ({
        title,
        children,
    }: {
        title: string;
        children: React.ReactNode;
    }) => (
        <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm p-6 space-y-5">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">
                {title}
            </h2>
            {children}
        </div>
    );

    // ── Field label + input wrapper
    const Field = ({
        label,
        required,
        children,
    }: {
        label: string;
        required?: boolean;
        children: React.ReactNode;
    }) => (
        <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600 dark:text-slate-400">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
        </div>
    );

    const inputCls =
        "w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400 dark:placeholder-slate-500 disabled:opacity-50";

    const selectCls = inputCls + " cursor-pointer";

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Link
                    href="/shipment"
                    className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">สร้างงานใหม่</h1>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">กรอกข้อมูลงานขนส่งที่ต้องการสร้าง</p>
                </div>
            </div>

            {/* Error banner */}
            {submitError && (
                <div className="flex items-center gap-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl ring-1 ring-red-200 dark:ring-red-800 text-sm">
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                    {submitError}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* ── Basic info ── */}
                <Section title="ข้อมูลทั่วไป">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Field label="เลขที่งาน" required>
                            <div className="flex gap-2">
                                <input
                                    value={shipmentNumber}
                                    onChange={(e) => setShipmentNumber(e.target.value)}
                                    required
                                    className={inputCls}
                                    placeholder="SHP-20260506-1234"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShipmentNumber(generateShipmentNumber())}
                                    className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-slate-400 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                                    title="สุ่มเลขใหม่"
                                >
                                    สุ่มใหม่
                                </button>
                            </div>
                        </Field>

                        <Field label="กำหนดส่ง">
                            <DatePickerInput
                                value={scheduledAt}
                                onChange={setScheduledAt}
                                className={inputCls}
                            />
                        </Field>
                    </div>

                    <Field label="ลูกค้า" required>
                        <select
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            required
                            disabled={loadingMaster}
                            className={selectCls}
                        >
                            <option value="">— เลือกลูกค้า —</option>
                            {customers.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="หมายเหตุ">
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            className={inputCls + " resize-none"}
                            placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
                        />
                    </Field>
                </Section>

                {/* ── Route ── */}
                <Section title="เส้นทาง">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Field label="ต้นทาง" required>
                            <select
                                value={originLocationId}
                                onChange={(e) => setOriginLocationId(e.target.value)}
                                required
                                disabled={loadingMaster}
                                className={selectCls}
                            >
                                <option value="">— เลือกต้นทาง —</option>
                                {locations.map((l) => (
                                    <option key={l.id} value={l.id}>{l.name}</option>
                                ))}
                            </select>
                        </Field>

                        <Field label="ปลายทาง" required>
                            <select
                                value={destinationLocationId}
                                onChange={(e) => setDestinationLocationId(e.target.value)}
                                required
                                disabled={loadingMaster}
                                className={selectCls}
                            >
                                <option value="">— เลือกปลายทาง —</option>
                                {locations.map((l) => (
                                    <option key={l.id} value={l.id}>{l.name}</option>
                                ))}
                            </select>
                        </Field>
                    </div>
                </Section>

                {/* ── Driver & Vehicle ── */}
                <Section title="คนขับ & ยานพาหนะ">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Field label="คนขับ">
                            <select
                                value={driverId}
                                onChange={(e) => setDriverId(e.target.value)}
                                disabled={loadingMaster}
                                className={selectCls}
                            >
                                <option value="">— ยังไม่ได้มอบหมาย —</option>
                                {drivers.map((d) => (
                                    <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                                ))}
                            </select>
                        </Field>

                        <Field label="ยานพาหนะ">
                            <select
                                value={vehicleId}
                                onChange={(e) => setVehicleId(e.target.value)}
                                disabled={loadingMaster}
                                className={selectCls}
                            >
                                <option value="">— ยังไม่ได้มอบหมาย —</option>
                                {vehicles.map((v) => (
                                    <option key={v.id} value={v.id}>
                                        {v.plateNumber}{v.brand ? ` — ${v.brand}` : ""}{v.model ? ` ${v.model}` : ""}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>
                </Section>

                {/* ── Drops ── */}
                <Section title="จุดแวะส่งสินค้า">
                    <div className="space-y-3">
                        {drops.length === 0 && (
                            <p className="text-sm text-gray-400 dark:text-slate-500 italic">ยังไม่มีจุดแวะ</p>
                        )}
                        {drops.map((drop, i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 ring-1 ring-gray-100 dark:ring-slate-600"
                            >
                                <span className="mt-2 flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">
                                    {i + 1}
                                </span>
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <select
                                        value={drop.locationId}
                                        onChange={(e) => updateDrop(i, "locationId", e.target.value)}
                                        disabled={loadingMaster}
                                        className={selectCls}
                                    >
                                        <option value="">— เลือกสถานที่ —</option>
                                        {locations.map((l) => (
                                            <option key={l.id} value={l.id}>{l.name}</option>
                                        ))}
                                    </select>
                                    <input
                                        value={drop.notes}
                                        onChange={(e) => updateDrop(i, "notes", e.target.value)}
                                        placeholder="หมายเหตุ (ถ้ามี)"
                                        className={inputCls}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeDrop(i)}
                                    className="mt-1.5 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={addDrop}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            เพิ่มจุดแวะ
                        </button>
                    </div>
                </Section>

                {/* ── Actions ── */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <Link
                        href="/shipment"
                        className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-400 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        ยกเลิก
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                กำลังบันทึก...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                                สร้างงานขนส่ง
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

