"use client";

import dayjs from "dayjs";
// customParseFormat เป็น plugin เสริมของ dayjs
// ปกติ dayjs("2026-5-6") จะยัง parse ได้แบบ loose อยู่
// plugin นี้ทำให้เราล็อก format ได้แบบ strict เช่น "YYYY-MM-DD" ต้องมี 0 นำหน้าเสมอ
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useEffect, useMemo, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { createPortal } from "react-dom";

// .extend() ลงทะเบียน plugin ครั้งเดียวตอน module โหลด
// ถ้าวางไว้ใน function หรือ component มันจะวิ่งซ้ำทุก render โดยไม่จำเป็น
dayjs.extend(customParseFormat);

// รับ Date object แล้วคืน string รูปแบบ "YYYY-MM-DD"
// dayjs จัดการ zero-padding ให้อัตโนมัติ เช่น เดือน 5 → "05"
// เทียบกับของเดิมที่ต้องเขียน pad2() เอง
function toLocalIsoDate(date: Date): string {
    return dayjs(date).format("YYYY-MM-DD");
}

// รับ string แล้วพยายามแปลงกลับเป็น Date object
// argument ที่สาม `true` = strict mode:
//   - format ต้องตรงทุก character
//   - "2026-2-6" (ไม่มี 0 นำหน้า) จะถือว่า invalid
//   - "2026-02-30" (วันที่ไม่มีจริง) จะถือว่า invalid
// .isValid() คืน boolean บอกว่าวันที่ parse ออกมาสมเหตุสมผลไหม
// ถ้าไม่ valid คืน undefined แทน เพื่อให้ DayPicker ไม่มีวันเลือก
function parseLocalIsoDate(value: string): Date | undefined {
    const d = dayjs(value.trim(), "YYYY-MM-DD", true);
    return d.isValid() ? d.toDate() : undefined;
}

type DatePickerInputProps = {
    value: string;
    onChange: (next: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    clearable?: boolean;
    clearLabel?: string;
};

export function DatePickerInput({
    value,
    onChange,
    placeholder = "YYYY-MM-DD",
    className,
    disabled,
    clearable,
    clearLabel = "ล้าง",
}: DatePickerInputProps) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);

    const [pos, setPos] = useState<{ top: number; left: number }>({
        top: 0,
        left: 0,
    });

    const selected = useMemo(() => parseLocalIsoDate(value), [value]);

    useEffect(() => {
        if (!open) return;

        function updatePosition() {
            const btn = buttonRef.current;
            if (!btn) return;

            const rect = btn.getBoundingClientRect();
            const popoverWidth = 320;
            const gap = 8;

            const vw = window.innerWidth;
            const vh = window.innerHeight;

            let left = rect.right - popoverWidth;
            left = Math.min(Math.max(8, left), Math.max(8, vw - popoverWidth - 8));

            const estimatedHeight = 360;
            const belowTop = rect.bottom + gap;
            const aboveTop = rect.top - gap - estimatedHeight;
            const top = belowTop + estimatedHeight <= vh - 8 ? belowTop : aboveTop;

            setPos({ top: Math.max(8, top), left });
        }

        updatePosition();

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }

        function onPointerDown(e: MouseEvent | TouchEvent) {
            const root = wrapperRef.current;
            const pop = popoverRef.current;
            if (!root) return;
            const target = e.target as Node | null;
            if (!target) return;
            if (root.contains(target)) return;
            if (pop && pop.contains(target)) return;
            setOpen(false);
        }

        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("touchstart", onPointerDown, { passive: true });

        window.addEventListener("resize", updatePosition);
        window.addEventListener("scroll", updatePosition, true);

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("touchstart", onPointerDown);

            window.removeEventListener("resize", updatePosition);
            window.removeEventListener("scroll", updatePosition, true);
        };
    }, [open]);

    return (
        <div ref={wrapperRef} className="relative">
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((v) => !v)}
                ref={buttonRef}
                className={
                    className ??
                    "mt-1 flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-foreground/10 bg-background px-3 text-left text-sm outline-none transition-colors hover:bg-foreground/[0.02] focus:border-foreground/25 disabled:opacity-60"
                }
                aria-haspopup="dialog"
                aria-expanded={open}
            >
                <span
                    className={value.trim() ? "text-foreground" : "text-foreground/60"}
                >
                    {value.trim() ? value.trim() : placeholder}
                </span>
                <span className="text-foreground/50">▾</span>
            </button>

            {open
                ? createPortal(
                    <div
                        ref={popoverRef}
                        role="dialog"
                        aria-label="เลือกวันที่"
                        className="fixed z-[100] w-[320px] rounded-2xl border border-foreground/10 bg-background p-2 shadow-sm"
                        style={{ top: pos.top, left: pos.left }}
                    >
                        <div className="mb-2 flex items-center justify-between gap-2 px-1">
                            <div className="text-xs text-foreground/60">เลือกวันที่</div>
                            {clearable && value.trim() ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange("");
                                        setOpen(false);
                                    }}
                                    className="inline-flex h-8 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.03] px-3 text-xs font-medium hover:bg-foreground/[0.06]"
                                >
                                    {clearLabel}
                                </button>
                            ) : null}
                        </div>
                        <DayPicker
                            mode="single"
                            selected={selected}
                            onSelect={(d) => {
                                if (!d) return;
                                onChange(toLocalIsoDate(d));
                                setOpen(false);
                            }}
                            classNames={{
                                // ─── Layout หลัก ──────────────────────────────────────
                                // select-none ป้องกัน user ลาก highlight ตัวเลขวันโดยไม่ตั้งใจ
                                root: "w-full select-none",
                                months: "flex flex-col",
                                // relative จำเป็นมากตรงนี้:
                                // nav ใน react-day-picker v9 เป็น sibling ของ month_caption
                                // เราใช้ nav: "absolute" เพื่อซ้อนทับบน caption
                                // CSS absolute จะวิ่งหา ancestor ที่ใกล้สุดที่มี position กำหนดไว้
                                // ถ้า month ไม่มี relative มันจะข้ามขึ้นไปถึง popover div (fixed)
                                // ทำให้ nav ไปติดขอบบนของ dialog ทั้งหลังแทน
                                //
                                // ❌ ห้ามใช้ space-y-2 ที่นี่:
                                // space-y-2 ใช้ CSS selector "> * ~ *" ซึ่งจับทุก child รวมถึง nav ที่เป็น absolute
                                // nav มี top:0 อยู่แล้ว แต่ margin-top: 8px จาก space-y-2 จะดันมันลงมา 8px
                                // เพราะ top:0 = margin edge อยู่ที่ y:0, แต่ border edge (ตัวปุ่ม) อยู่ที่ y:8px
                                // ทำให้ปุ่ม < > ไม่อยู่กึ่งกลางเดียวกับ caption label
                                month: "relative",

                                // ─── Header (เดือน + ปุ่ม prev/next) ─────────────────
                                // relative + px-9: เว้นพื้นที่ซ้าย-ขวาให้ปุ่ม nav
                                // จากนั้น nav ใช้ absolute เพื่อยึดตำแหน่งซ้าย/ขวาเอง
                                month_caption: "relative flex h-9 items-center justify-center px-9",
                                caption_label: "text-sm font-semibold text-gray-900 dark:text-slate-100",
                                nav: "absolute inset-x-0 top-0 flex justify-between",
                                // h-9 w-9 = hit target ขนาดเดียวกับ day cell (44px ตาม WCAG)
                                button_previous: "flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-600 dark:hover:text-slate-200 transition-colors",
                                button_next: "flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-600 dark:hover:text-slate-200 transition-colors",
                                // fill-current ทำให้ SVG chevron รับสี text จาก parent แทนที่จะ hardcode
                                chevron: "fill-current w-4 h-4",

                                // ─── แถวชื่อวัน (Su Mo Tu ...) ────────────────────────
                                weekdays: "flex",
                                // w-9 ต้องตรงกับขนาด day_button ไม่งั้นคอลัมน์วันจะเหลื่อม
                                weekday: "w-9 text-center text-[0.7rem] font-medium text-gray-400 dark:text-slate-500 pb-1",

                                // ─── Grid วันที่ ──────────────────────────────────────
                                // mt-2 แทน space-y-2 บน month — ระยะห่างระหว่าง caption กับ grid
                                // กำหนดตรงๆ ที่นี่แทน เพื่อไม่ให้ nav โดนผลกระทบ
                                month_grid: "w-full mt-2",
                                week: "flex mt-1",
                                // w-9 shrink-0 สำคัญมาก:
                                // เมื่อ outside day ถูกซ่อน td ไม่มี content → flex item ยุบเป็น 0px
                                // ทำให้คอลัมน์ shift ซ้าย เช่น May 1 (Friday) ไปอยู่ใต้ Su แทน Fr
                                // w-9 กำหนด td กว้าง 36px เสมอ ไม่ว่าจะมี content หรือเปล่า
                                // shrink-0 ป้องกัน flex ย่อ td ให้เล็กกว่า 36px
                                day: "p-0 w-9 shrink-0",
                                // flex + items-center justify-center = ตัวเลขอยู่กลาง cell
                                day_button: "flex h-9 w-9 items-center justify-center rounded-lg text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors",

                                // ─── Modifiers (สถานะพิเศษของวัน) ───────────────────
                                // selected class ถูก append ต่อท้าย day_button ซึ่งมี text-gray-700 อยู่แล้ว
                                // จึงต้องใช้ ! (Tailwind v4 important suffix) เพื่อบังคับ override
                                selected: "bg-indigo-600! text-white! hover:bg-indigo-700!",
                                // วันนี้: แสดง dot หรือ bold + สีพิเศษ (ยังไม่ถูกเลือก)
                                today: "font-bold text-indigo-600! dark:text-indigo-400!",
                                // วันจากเดือนข้างเคียงที่แสดงเพื่อให้ grid เต็ม — ดูจางกว่า
                                outside: "text-gray-300! dark:text-slate-600! hover:bg-transparent!",
                                disabled: "opacity-40 cursor-not-allowed pointer-events-none",
                            }}
                        />
                    </div>,
                    document.body
                )
                : null}
        </div>
    );
}
