"use client";

const vehicle = {
  name: "Truck A01",
  status: "moving" as "idle" | "moving" | "offline",
  speed: 65,
  lastUpdate: "2026-03-23 10:30",
  location: "Bangkok",
  shipments: 3,
  drops: 12,
};

const statusConfig = {
  moving: { label: "Moving", className: "bg-emerald-100 text-emerald-700" },
  idle: { label: "Idle", className: "bg-amber-100 text-amber-700" },
  offline: { label: "Offline", className: "bg-red-100 text-red-700" },
};

export default function TutorialPage() {
  const badge = statusConfig[vehicle.status];

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      {/* ── Card ── */}
      <div className="w-90 bg-white rounded-2xl shadow-md p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{vehicle.name}</h2>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>

        {/* Divider */}
        <hr className="border-gray-100" />

        {/* Body — 2 columns */}
        <div className="grid grid-cols-2 gap-4">
          {/* Left */}
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">
                Speed
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {vehicle.speed} km/h
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">
                Location
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {vehicle.location}
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">
                Shipments
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {vehicle.shipments}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">
                Drops
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {vehicle.drops}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Last update:{" "}
            <span className="text-gray-600">{vehicle.lastUpdate}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
