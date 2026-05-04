import Link from "next/link";

// ─── Types ───────────────────────────────────────────────
type ShipmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";
type DropStatus = "PENDING" | "ARRIVED" | "COMPLETED" | "SKIPPED";
type CostType = "FUEL" | "TOLL" | "LABOR" | "MAINTENANCE" | "OTHER";

const shipmentStatusConfig: Record<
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

const dropStatusConfig: Record<
  DropStatus,
  { label: string; dotClass: string; lineClass: string }
> = {
  PENDING: {
    label: "รอดำเนินการ",
    dotClass: "bg-amber-400 ring-amber-200",
    lineClass: "bg-gray-200",
  },
  ARRIVED: {
    label: "รถถึงแล้ว",
    dotClass: "bg-blue-500 ring-blue-200",
    lineClass: "bg-blue-200",
  },
  COMPLETED: {
    label: "ส่งของเสร็จ",
    dotClass: "bg-emerald-500 ring-emerald-200",
    lineClass: "bg-emerald-200",
  },
  SKIPPED: {
    label: "ข้ามจุดนี้",
    dotClass: "bg-gray-300 ring-gray-200",
    lineClass: "bg-gray-200",
  },
};

const costTypeConfig: Record<CostType, { label: string; className: string }> = {
  FUEL: {
    label: "ค่าน้ำมัน",
    className: "bg-orange-50 text-orange-600 ring-1 ring-orange-200",
  },
  TOLL: {
    label: "ค่าทางด่วน",
    className: "bg-sky-50 text-sky-600 ring-1 ring-sky-200",
  },
  LABOR: {
    label: "ค่าแรง",
    className: "bg-violet-50 text-violet-600 ring-1 ring-violet-200",
  },
  MAINTENANCE: {
    label: "ค่าซ่อมบำรุง",
    className: "bg-red-50 text-red-600 ring-1 ring-red-200",
  },
  OTHER: {
    label: "อื่น ๆ",
    className: "bg-gray-100 text-gray-500 ring-1 ring-gray-200",
  },
};

// ─── Mock shipment data ───────────────────────────────────
const mockShipment = {
  id: "1",
  shipmentNumber: "SHP-2025-001",
  status: "IN_TRANSIT" as ShipmentStatus,
  scheduledAt: "21 มีนาคม 2568",
  shippedAt: "21 มีนาคม 2568 เวลา 08:30 น.",
  deliveredAt: null,
  notes: "ระวังสินค้าแตกง่าย กรุณาจัดเรียงให้เรียบร้อย",
  customer: {
    name: "บริษัท ABC Trading จำกัด",
    email: "contact@abc.co.th",
    phone: "02-123-4567",
    address: "123 ถ.สุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
  },
  driver: {
    name: "สมชาย ใจดี",
    license: "12345678",
    phone: "081-234-5678",
    status: "ON_DUTY",
  },
  vehicle: {
    plateNumber: "กข-1234 กรุงเทพ",
    type: "รถบรรทุก",
    brand: "Isuzu",
    model: "NPR",
    capacity: 3000,
    status: "IN_USE",
  },
  originLocation: {
    name: "คลังสินค้ากรุงเทพ (สาขาพระราม 2)",
    address: "123 ถ.พระราม 2 แขวงบางมด เขตจอมทอง กรุงเทพฯ 10150",
  },
  destinationLocation: {
    name: "คลังสินค้าเชียงใหม่",
    address: "456 ถ.นิมมานเหมินทร์ ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200",
  },
  drops: [
    {
      id: "d1",
      sequence: 1,
      status: "COMPLETED" as DropStatus,
      location: {
        name: "ร้าน ABC สาขาลำพูน",
        address: "789 ถ.อินทยงยศ ต.ในเมือง อ.เมือง จ.ลำพูน 51000",
      },
      arrivedAt: "21 มี.ค. 2568 เวลา 14:05 น.",
      completedAt: "21 มี.ค. 2568 เวลา 14:38 น.",
      notes: null,
    },
    {
      id: "d2",
      sequence: 2,
      status: "PENDING" as DropStatus,
      location: {
        name: "ร้าน DEF สาขาลำปาง",
        address: "012 ถ.ฉลาด ต.หัวเวียง อ.เมือง จ.ลำปาง 52000",
      },
      arrivedAt: null,
      completedAt: null,
      notes: "ฝากของไว้กับยามได้เลย",
    },
  ],
  costs: [
    {
      id: "c1",
      type: "FUEL" as CostType,
      amount: 2500,
      currency: "THB",
      description: "ค่าน้ำมันดีเซล เติมที่ปั้มบางจาก",
    },
    {
      id: "c2",
      type: "TOLL" as CostType,
      amount: 350,
      currency: "THB",
      description: "ค่าทางด่วนดอนเมืองโทลล์เวย์",
    },
    {
      id: "c3",
      type: "LABOR" as CostType,
      amount: 1200,
      currency: "THB",
      description: "ค่าขนถ่ายสินค้าปลายทาง",
    },
  ],
};

// ─── Page ────────────────────────────────────────────────
export default async function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // In production: fetch shipment by id from DB
  void id;
  const shipment = mockShipment;
  const statusCfg = shipmentStatusConfig[shipment.status];
  const totalCost = shipment.costs.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 dark:text-slate-500">
        <Link
          href="/"
          className="hover:text-gray-700 dark:hover:text-slate-300 transition-colors"
        >
          หน้าหลัก
        </Link>
        <span>/</span>
        <Link
          href="/shipments"
          className="hover:text-gray-700 dark:hover:text-slate-300 transition-colors"
        >
          งานขนส่ง
        </Link>
        <span>/</span>
        <span className="text-gray-900 dark:text-slate-100 font-medium">
          {shipment.shipmentNumber}
        </span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
              {shipment.shipmentNumber}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${statusCfg.className}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
              {statusCfg.label}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-slate-400">
            กำหนดส่ง:{" "}
            <span className="text-gray-700 dark:text-slate-200 font-medium">
              {shipment.scheduledAt}
            </span>
            {shipment.shippedAt && (
              <>
                {" "}
                · เริ่มส่ง:{" "}
                <span className="text-gray-700 dark:text-slate-200 font-medium">
                  {shipment.shippedAt}
                </span>
              </>
            )}
          </p>
          {shipment.notes && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 ring-1 ring-amber-200 dark:ring-amber-700 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
              <svg
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
              {shipment.notes}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-800 rounded-xl ring-1 ring-gray-200 dark:ring-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
            แก้ไข
          </button>
          <button className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl ring-1 ring-red-200 dark:ring-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
            ยกเลิกงาน
          </button>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Customer */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg
                className="w-3.5 h-3.5 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                />
              </svg>
            </div>
            <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
              ลูกค้า
            </h3>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            {shipment.customer.name}
          </p>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1.5">
              <svg
                className="w-3 h-3 text-gray-300 dark:text-slate-600 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                />
              </svg>
              {shipment.customer.phone}
            </p>
            <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1.5">
              <svg
                className="w-3 h-3 text-gray-300 dark:text-slate-600 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                />
              </svg>
              {shipment.customer.email}
            </p>
          </div>
        </div>

        {/* Driver */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 bg-violet-50 rounded-lg flex items-center justify-center">
              <svg
                className="w-3.5 h-3.5 text-violet-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
              คนขับ
            </h3>
          </div>
          {shipment.driver ? (
            <>
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                {shipment.driver.name}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1.5">
                  <svg
                    className="w-3 h-3 text-gray-300 dark:text-slate-600 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                    />
                  </svg>
                  {shipment.driver.phone}
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <svg
                    className="w-3 h-3 text-gray-300 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z"
                    />
                  </svg>
                  ใบขับขี่: {shipment.driver.license}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-400 dark:text-slate-500 italic">
              ยังไม่ได้มอบหมาย
            </p>
          )}
        </div>

        {/* Vehicle */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center">
              <svg
                className="w-3.5 h-3.5 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"
                />
              </svg>
            </div>
            <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
              ยานพาหนะ
            </h3>
          </div>
          {shipment.vehicle ? (
            <>
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                {shipment.vehicle.plateNumber}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {shipment.vehicle.brand} {shipment.vehicle.model} ·{" "}
                  {shipment.vehicle.type}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  รับน้ำหนักสูงสุด: {shipment.vehicle.capacity.toLocaleString()}{" "}
                  กก.
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-400 dark:text-slate-500 italic">
              ยังไม่ได้มอบหมาย
            </p>
          )}
        </div>
      </div>

      {/* Route timeline */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-6">
          เส้นทางขนส่ง
        </h2>
        <div className="space-y-0">
          {/* Origin */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/30 ring-4 ring-white dark:ring-slate-800 flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                  />
                </svg>
              </div>
              <div className="w-0.5 h-10 bg-gray-200 dark:bg-slate-700 mt-1" />
            </div>
            <div className="pb-8 pt-1">
              <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                ต้นทาง
              </span>
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">
                {shipment.originLocation.name}
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                {shipment.originLocation.address}
              </p>
            </div>
          </div>

          {/* Drops */}
          {shipment.drops.map((drop, idx) => {
            const dcfg = dropStatusConfig[drop.status];
            const isLast = idx === shipment.drops.length - 1;
            return (
              <div key={drop.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full ring-4 ring-white dark:ring-slate-800 flex items-center justify-center shrink-0 text-white text-xs font-bold ${dcfg.dotClass.replace("ring-", "ring-").split(" ")[0]}`}
                  >
                    {drop.sequence}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 h-10 mt-1 dark:opacity-40 ${dcfg.lineClass}`}
                    />
                  )}
                  {isLast && (
                    <div className="w-0.5 h-10 bg-gray-200 dark:bg-slate-700 mt-1" />
                  )}
                </div>
                <div className={`${!isLast ? "pb-8" : "pb-8"} pt-1 flex-1`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                      จุดแวะที่ {drop.sequence}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        drop.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : drop.status === "ARRIVED"
                            ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                            : drop.status === "SKIPPED"
                              ? "bg-gray-100 text-gray-500 ring-1 ring-gray-200"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {dcfg.label}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">
                    {drop.location.name}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                    {drop.location.address}
                  </p>
                  <div className="flex gap-4 mt-1.5">
                    {drop.arrivedAt && (
                      <p className="text-xs text-gray-400 dark:text-slate-500">
                        ถึง:{" "}
                        <span className="text-gray-600 dark:text-slate-300">
                          {drop.arrivedAt}
                        </span>
                      </p>
                    )}
                    {drop.completedAt && (
                      <p className="text-xs text-gray-400 dark:text-slate-500">
                        เสร็จ:{" "}
                        <span className="text-gray-600 dark:text-slate-300">
                          {drop.completedAt}
                        </span>
                      </p>
                    )}
                  </div>
                  {drop.notes && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400 italic">
                      หมายเหตุ: {drop.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Destination */}
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 ring-4 ring-white dark:ring-slate-800 flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4 text-indigo-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 3l1.664 1.664M21 21l-1.5-1.5m-5.485-1.242L12 17.25 4.5 21V8.742m.164-4.078a2.15 2.15 0 011.743-1.342 48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185V19.5M4.664 4.664L19.5 19.5"
                  />
                </svg>
              </div>
            </div>
            <div className="pt-1">
              <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                ปลายทาง
              </span>
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">
                {shipment.destinationLocation.name}
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                {shipment.destinationLocation.address}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Costs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-gray-100 dark:ring-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            ค่าใช้จ่าย
          </h2>
          <div className="text-right">
            <p className="text-xs text-gray-400 dark:text-slate-500">
              รวมทั้งหมด
            </p>
            <p className="text-base font-bold text-gray-900 dark:text-slate-100">
              ฿{totalCost.toLocaleString()}
            </p>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50/60 dark:bg-slate-700/40 border-b border-gray-100 dark:border-slate-700">
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                ประเภท
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                รายการ
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                จำนวนเงิน
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
            {shipment.costs.map((cost) => {
              const ccfg = costTypeConfig[cost.type];
              return (
                <tr
                  key={cost.id}
                  className="hover:bg-gray-50/50 dark:hover:bg-slate-700/40 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${ccfg.className}`}
                    >
                      {ccfg.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 dark:text-slate-400 text-xs">
                    {cost.description ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-gray-900 dark:text-slate-100">
                    ฿{cost.amount.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50/60 dark:bg-slate-700/40 border-t border-gray-100 dark:border-slate-700">
              <td
                className="px-6 py-3.5 text-xs font-semibold text-gray-500 dark:text-slate-400"
                colSpan={2}
              >
                รวม
              </td>
              <td className="px-4 py-3.5 text-right text-sm font-bold text-gray-900 dark:text-slate-100">
                ฿{totalCost.toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
