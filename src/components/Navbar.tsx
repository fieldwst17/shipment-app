"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";

const routeLabels: Record<string, string> = {
  "/": "แดชบอร์ด",
  "/shipment": "งานขนส่งใบงาน",
  "/customers": "ลูกค้า",
  "/drivers": "คนขับ",
  "/vehicles": "ยานพาหนะ",
  "/locations": "สถานที่",
  "/costs": "ค่าใช้จ่าย",
};

function getPageTitle(pathname: string): string {
  if (routeLabels[pathname]) return routeLabels[pathname];
  const segment = "/" + pathname.split("/")[1];
  return routeLabels[segment] ?? "ShipTrack";
}

export default function Navbar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-gray-100 dark:border-slate-800">
      <div className="flex items-center justify-between px-6 py-3.5">
        {/* Page title */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            {title}
          </h2>
          <p
            suppressHydrationWarning
            className="text-xs text-gray-400 dark:text-slate-500 mt-0.5"
          >
            {new Date().toLocaleDateString("th-TH", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-400 dark:text-slate-400 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 ring-1 ring-gray-200 dark:ring-slate-700 transition-colors group">
            <svg
              className="w-4 h-4 group-hover:text-gray-600 dark:group-hover:text-slate-200 transition-colors"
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
            <span className="hidden sm:inline text-xs">ค้นหา...</span>
            <kbd className="hidden sm:inline text-[10px] font-mono bg-white dark:bg-slate-700 text-gray-400 dark:text-slate-400 px-1.5 py-0.5 rounded ring-1 ring-gray-200 dark:ring-slate-600">
              ⌘K
            </kbd>
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            title={
              theme === "dark"
                ? "เปลี่ยนเป็น Light Mode"
                : "เปลี่ยนเป็น Dark Mode"
            }
          >
            {theme === "dark" ? (
              /* Sun icon */
              <svg
                className="w-5 h-5 text-amber-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                />
              </svg>
            ) : (
              /* Moon icon */
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
                />
              </svg>
            )}
          </button>

          {/* Notifications */}
          <button className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
              />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-200 dark:bg-slate-700" />

          {/* User avatar */}
          <button className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              A
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 leading-none">
                Admin
              </p>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5">
                Administrator
              </p>
            </div>
            <svg
              className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500 hidden sm:block"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
