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

// ─── Mock data ───────────────────────────────────────────
const stats = [
  {
    title: "งานขนส่งทั้งหมด",
    value: "128",
    sub: "+12 งานเดือนนี้",
    subColor: "text-emerald-600",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    paths: [
      "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
    ],
  },
  {
    title: "กำลังขนส่ง",
    value: "23",
    sub: "งานขณะนี้",
    subColor: "text-violet-600",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    paths: ["M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"],
  },
  {
    title: "คนขับพร้อมงาน",
    value: "12",
    sub: "จาก 15 คน",
    subColor: "text-blue-600",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    paths: [
      "M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z",
    ],
  },
  {
    title: "ยานพาหนะว่าง",
    value: "8",
    sub: "จาก 12 คัน",
    subColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    paths: [
      "M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25",
    ],
  },
];

const statusCounts: { status: ShipmentStatus; count: number }[] = [
  { status: "PENDING", count: 34 },
  { status: "CONFIRMED", count: 18 },
  { status: "IN_TRANSIT", count: 23 },
  { status: "DELIVERED", count: 48 },
  { status: "CANCELLED", count: 5 },
];

const recentShipments: {
  id: string;
  shipmentNumber: string;
  customer: string;
  origin: string;
  destination: string;
  driver: string;
  status: ShipmentStatus;
  scheduledAt: string;
}[] = [
  {
    id: "1",
    shipmentNumber: "SHP-2025-001",
    customer: "บริษัท ABC Trading จำกัด",
    origin: "กรุงเทพฯ",
    destination: "เชียงใหม่",
    driver: "สมชาย ใจดี",
    status: "IN_TRANSIT",
    scheduledAt: "21 มี.ค. 2568",
  },
  {
    id: "2",
    shipmentNumber: "SHP-2025-002",
    customer: "ห้างสรรพสินค้า XYZ",
    origin: "นนทบุรี",
    destination: "ขอนแก่น",
    driver: "วิชัย พุ่มพวง",
    status: "PENDING",
    scheduledAt: "22 มี.ค. 2568",
  },
  {
    id: "3",
    shipmentNumber: "SHP-2025-003",
    customer: "ร้าน DEF จำกัด",
    origin: "กรุงเทพฯ",
    destination: "ระยอง",
    driver: "ประเสริฐ มาลัย",
    status: "DELIVERED",
    scheduledAt: "20 มี.ค. 2568",
  },
  {
    id: "4",
    shipmentNumber: "SHP-2025-004",
    customer: "บริษัท GHI Logistics",
    origin: "สมุทรปราการ",
    destination: "นครราชสีมา",
    driver: "นพดล สีทอง",
    status: "CONFIRMED",
    scheduledAt: "22 มี.ค. 2568",
  },
  {
    id: "5",
    shipmentNumber: "SHP-2025-005",
    customer: "ห้างทองจำกัด",
    origin: "กรุงเทพฯ",
    destination: "ภูเก็ต",
    driver: "—",
    status: "PENDING",
    scheduledAt: "23 มี.ค. 2568",
  },
];

// ─── Page ────────────────────────────────────────────────
export default function DashboardPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
          แดชบอร์ด
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          ภาพรวมระบบขนส่งวันนี้ — 21 มีนาคม 2568
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {stat.title}
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-slate-100">
                  {stat.value}
                </p>
                <p className={`mt-1 text-xs font-medium ${stat.subColor}`}>
                  {stat.sub}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}
              >
                <svg
                  className={`w-5 h-5 ${stat.iconColor}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  {stat.paths.map((d, i) => (
                    <path
                      key={i}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={d}
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Status overview */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-4">
          สถานะงานขนส่งเดือนนี้
        </h2>
        <div className="flex gap-3 flex-wrap">
          {statusCounts.map(({ status, count }) => {
            const cfg = statusConfig[status];
            return (
              <div
                key={status}
                className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl ${cfg.className}`}
              >
                <span className="text-sm font-medium">{cfg.label}</span>
                <span className="text-sm font-bold">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent shipments */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            งานขนส่งล่าสุด
          </h2>
          <Link
            href="/shipments"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            ดูทั้งหมด →
          </Link>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-slate-700/50">
          {recentShipments.map((s) => {
            const cfg = statusConfig[s.status];
            return (
              <Link
                key={s.id}
                href={`/shipments/${s.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 dark:hover:bg-slate-700/50 transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                  <svg
                    className="w-4 h-4 text-gray-400 dark:text-slate-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
                    />
                  </svg>
                </div>
                <div className="flex-none w-36">
                  <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {s.shipmentNumber}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 truncate">
                    {s.customer}
                  </p>
                </div>
                <div className="flex-1 min-w-0 hidden sm:flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
                  <span className="truncate">{s.origin}</span>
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
                  <span className="truncate">{s.destination}</span>
                </div>
                <div className="hidden lg:block text-xs text-gray-500 dark:text-slate-400 w-32 truncate">
                  {s.driver}
                </div>
                <div className="flex-none text-right space-y-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.className}`}
                  >
                    {cfg.label}
                  </span>
                  <p className="text-xs text-gray-400 dark:text-slate-500">
                    {s.scheduledAt}
                  </p>
                </div>
                <svg
                  className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0 hidden sm:block"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                  />
                </svg>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
