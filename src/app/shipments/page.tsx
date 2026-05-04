"use client";

import Link from "next/link";

// ─── Types ───────────────────────────────────────────────
type ShipmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

const statusConfig: Record<
  ShipmentStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "รอยืนยัน",
    className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  },
  CONFIRMED: {
    label: "ยืนยันแล้ว",
    className: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  },
  IN_TRANSIT: {
    label: "กำลังขนส่ง",
    className: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
  },
  DELIVERED: {
    label: "ส่งสำเร็จ",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  },
  CANCELLED: {
    label: "ยกเลิก",
    className: "bg-gray-100 text-gray-500 ring-1 ring-gray-200",
  },
};

const filterTabs: { label: string; status: ShipmentStatus | "ALL" }[] = [
  { label: "ทั้งหมด", status: "ALL" },
  { label: "รอยืนยัน", status: "PENDING" },
  { label: "ยืนยันแล้ว", status: "CONFIRMED" },
  { label: "กำลังขนส่ง", status: "IN_TRANSIT" },
  { label: "ส่งสำเร็จ", status: "DELIVERED" },
  { label: "ยกเลิก", status: "CANCELLED" },
];

// ─── Mock data ───────────────────────────────────────────
const shipments: {
  id: string;
  shipmentNumber: string;
  customer: string;
  origin: string;
  destination: string;
  driver: string;
  vehicle: string;
  status: ShipmentStatus;
  scheduledAt: string;
  drops: number;
}[] = [
  {
    id: "1",
    shipmentNumber: "SHP-2025-001",
    customer: "บริษัท ABC Trading จำกัด",
    origin: "กรุงเทพฯ",
    destination: "เชียงใหม่",
    driver: "สมชาย ใจดี",
    vehicle: "กข-1234 กทม.",
    status: "IN_TRANSIT",
    scheduledAt: "21 มี.ค. 2568",
    drops: 2,
  },
  {
    id: "2",
    shipmentNumber: "SHP-2025-002",
    customer: "ห้างสรรพสินค้า XYZ",
    origin: "นนทบุรี",
    destination: "ขอนแก่น",
    driver: "วิชัย พุ่มพวง",
    vehicle: "คง-5678 นบ.",
    status: "PENDING",
    scheduledAt: "22 มี.ค. 2568",
    drops: 1,
  },
  {
    id: "3",
    shipmentNumber: "SHP-2025-003",
    customer: "ร้าน DEF จำกัด",
    origin: "กรุงเทพฯ",
    destination: "ระยอง",
    driver: "ประเสริฐ มาลัย",
    vehicle: "จท-9012 กทม.",
    status: "DELIVERED",
    scheduledAt: "20 มี.ค. 2568",
    drops: 0,
  },
  {
    id: "4",
    shipmentNumber: "SHP-2025-004",
    customer: "บริษัท GHI Logistics",
    origin: "สมุทรปราการ",
    destination: "นครราชสีมา",
    driver: "นพดล สีทอง",
    vehicle: "ทน-3456 สป.",
    status: "CONFIRMED",
    scheduledAt: "22 มี.ค. 2568",
    drops: 3,
  },
  {
    id: "5",
    shipmentNumber: "SHP-2025-005",
    customer: "ห้างทองจำกัด",
    origin: "กรุงเทพฯ",
    destination: "ภูเก็ต",
    driver: "—",
    vehicle: "—",
    status: "PENDING",
    scheduledAt: "23 มี.ค. 2568",
    drops: 4,
  },
  {
    id: "6",
    shipmentNumber: "SHP-2025-006",
    customer: "บริษัท JKL Supply Chain",
    origin: "เชียงราย",
    destination: "กรุงเทพฯ",
    driver: "สมบัติ ขันธ์ทอง",
    vehicle: "มค-7890 ชร.",
    status: "CANCELLED",
    scheduledAt: "19 มี.ค. 2568",
    drops: 0,
  },
  {
    id: "7",
    shipmentNumber: "SHP-2025-007",
    customer: "ห้าง MNO Enterprise",
    origin: "กรุงเทพฯ",
    destination: "หาดใหญ่",
    driver: "กิตติ วงศ์สุวรรณ",
    vehicle: "ยว-2345 กทม.",
    status: "IN_TRANSIT",
    scheduledAt: "21 มี.ค. 2568",
    drops: 2,
  },
  {
    id: "8",
    shipmentNumber: "SHP-2025-008",
    customer: "บริษัท PQR Holdings",
    origin: "พัทยา",
    destination: "กรุงเทพฯ",
    driver: "สุรพงษ์ ทองดี",
    vehicle: "อจ-6789 ชบ.",
    status: "DELIVERED",
    scheduledAt: "18 มี.ค. 2568",
    drops: 1,
  },
];

// ─── Page ────────────────────────────────────────────────
export default function ShipmentsPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
            งานขนส่ง
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            จัดการงานขนส่งทั้งหมด — {shipments.length} รายการ
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          สร้างงานใหม่
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Status tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl flex-wrap">
          {filterTabs.map((tab) => (
            <button
              key={tab.status}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                tab.status === "ALL"
                  ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex-1 max-w-xs relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            type="text"
            placeholder="ค้นหาเลขที่งาน ลูกค้า..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400 dark:placeholder-slate-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60">
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">
                  เลขที่งาน
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">
                  ลูกค้า
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap hidden md:table-cell">
                  เส้นทาง
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap hidden lg:table-cell">
                  คนขับ / ยานพาหนะ
                </th>
                <th className="px-4 py-3.5 text-center text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap hidden xl:table-cell">
                  จุดแวะ
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">
                  สถานะ
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap hidden sm:table-cell">
                  กำหนดส่ง
                </th>
                <th className="px-4 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
              {shipments.map((s) => {
                const cfg = statusConfig[s.status];
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-gray-50/70 dark:hover:bg-slate-700/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-gray-900 dark:text-slate-100">
                        {s.shipmentNumber}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-gray-900 dark:text-slate-100 font-medium">
                        {s.customer}
                      </p>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-gray-500 dark:text-slate-400 text-xs">
                        <span>{s.origin}</span>
                        <svg
                          className="w-3.5 h-3.5 text-gray-300 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                          />
                        </svg>
                        <span>{s.destination}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <p className="text-gray-700 dark:text-slate-300 text-xs font-medium">
                        {s.driver}
                      </p>
                      <p className="text-gray-400 dark:text-slate-500 text-xs mt-0.5">
                        {s.vehicle}
                      </p>
                    </td>
                    <td className="px-4 py-4 hidden xl:table-cell text-center">
                      {s.drops > 0 ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-slate-700 text-xs font-semibold text-gray-600 dark:text-slate-300">
                          {s.drops}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.className}`}
                      >
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell text-xs text-gray-400 dark:text-slate-500 whitespace-nowrap">
                      {s.scheduledAt}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        ดูรายละเอียด
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 4.5l7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination hint */}
        <div className="px-6 py-3.5 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <p className="text-xs text-gray-400 dark:text-slate-500">
            แสดง 1–{shipments.length} จากทั้งหมด {shipments.length} รายการ
          </p>
          <div className="flex gap-1">
            <button className="px-3 py-1.5 text-xs font-medium text-gray-400 dark:text-slate-500 rounded-lg border border-gray-200 dark:border-slate-700 cursor-not-allowed">
              ก่อนหน้า
            </button>
            <button className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
              1
            </button>
            <button className="px-3 py-1.5 text-xs font-medium text-gray-500 dark:text-slate-400 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
              ถัดไป
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
