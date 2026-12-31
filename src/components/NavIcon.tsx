import type { ReactNode, SVGProps } from "react";

/**
 * NavIcon — ไอคอน SVG แบบ inline (ไม่ต้องติดตั้งไลบรารี)
 * ชื่อไอคอนตรงกับ lucide ตามที่ตั้งไว้ใน NAV_ITEMS (rune: "user-round" ฯลฯ)
 * สีใช้ currentColor → เปลี่ยนตามธีม/สถานะ active ของเมนูเอง
 *
 * เพิ่มไอคอนใหม่: เพิ่มชื่อ + path ใน ICONS ด้านล่าง (viewBox 24×24, เส้น 2px)
 */

const ICONS: Record<string, ReactNode> = {
  "user-round": <><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></>,

  trophy: <>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </>,

  "briefcase-business": <>
    <path d="M12 12h.01" /><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    <path d="M22 13a18.15 18.15 0 0 1-20 0" /><rect width="20" height="14" x="2" y="6" rx="2" />
  </>,

  "code-xml": <><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></>,



  "message-circle-question": <>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" />
  </>,

    mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,

  /* โลโก้ 1DEV (ลูกบาศก์) */
  cube: <>
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
  </>,

  "chevron-right": <path d="m9 18 6-6-6-6" />,
  close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  circle: <circle cx="12" cy="12" r="4" />,
};

export default function NavIcon({
  name, size = 18, strokeWidth = 1.9, style, ...rest
}: { name: string; size?: number; strokeWidth?: number } & Omit<SVGProps<SVGSVGElement>, "name" | "width" | "height">) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden focusable="false"
      style={{ display: "block", flexShrink: 0, ...style }}
      {...rest}
    >
      {ICONS[name] ?? ICONS.circle}
    </svg>
  );
}