import { createContext, useContext, useState } from "react";

interface ThemeCtx {
  isDark: boolean;
  setIsDark: (v: boolean | ((p: boolean) => boolean)) => void;
}

export const ThemeContext = createContext<ThemeCtx>({
  isDark: false,
  setIsDark: () => { },
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  return (
    <ThemeContext.Provider value={{ isDark, setIsDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ─────────────────────────────────────────────
// SUN  = Natural Green (White / Forest / Soft Green)
// MOON = Neon Green (Black / Dark Green / Neon)
// Brand = 1Dev04
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
// Navbar: ค่าที่ใช้ร่วมกันทั้งสองธีม
// ─────────────────────────────────────────────

type NavColors = { sunColor: string; moonColor: string };

export const NAV_STYLE = {
  breakpoint: 768,
  font: "'Inter',sans-serif",
  runeFont: "serif",
  ease: "cubic-bezier(.4,0,.2,1)",
  springEase: "cubic-bezier(.22,.68,0,1.2)",
  duration: ".5s", // ความเร็วตอนหด/ขยาย (ใหญ่ขึ้น = ช้าลง)
  barHeight: { mobile: 64, scrolled: 60, top: 72 },
  barBlur: "blur(28px) saturate(180%)",
  drawerBlur: "blur(32px) saturate(200%)",
  backdropBlur: "blur(8px)",
  css: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
        @keyframes shimmer   { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes rippleOut { from{transform:scale(0);opacity:.4} to{transform:scale(6);opacity:0} }
        @keyframes dotPulse  { 0%,100%{transform:scale(1);opacity:.85} 50%{transform:scale(1.4);opacity:1} }
        @keyframes drawerIn  { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing:border-box; }
        .nav-content > * { pointer-events:auto; }
        @media (prefers-reduced-motion:reduce) { .nav-bg, .nav-content { transition:none !important; } }
      `,
};

export const SUN = {
  // backgrounds
  barBg: "rgba(250,252,250,0.97)",
  barBgScroll: "rgba(255,255,255,0.99)",
  drawerBg: "rgba(248,252,249,0.99)",
  backdropBg: "rgba(8,20,12,0.35)",

  // borders
  borderBottom: "rgba(30,100,60,0.14)",

  // shadows
  shadow: "0 2px 24px rgba(20,60,35,0.08)",
  shadowScroll: "0 6px 40px rgba(20,60,35,0.12), 0 1px 0 rgba(30,100,60,0.06)",

  // text
  textActive: "#1A3D28",
  textNormal: "rgba(20,50,30,0.55)",
  textHover: "rgba(20,50,30,0.90)",

  // ink pill
  inkBg: "rgba(46,219,103,0.10)",
  inkBorder: "rgba(46,219,103,0.32)",
  inkShadow: "0 2px 12px rgba(46,219,103,0.14)",

  // misc
  logoColor: "#1A3D28",
  accentColor: "#2D8B50",
  dotShadow: (c: string) => `0 0 6px ${c}88`,
  shimmerMid: "rgba(255,255,255,0.90)",

  // toggle button
  toggleBg: "#F0F8F2",
  toggleBorder: "rgba(46,219,103,0.25)",
  toggleColor: "#2D8B50",

  // footer
  footerBg: "rgba(248,252,249,0.97)",
  footerBorder: "rgba(30,100,60,0.12)",
  footerReturn: "#2D8B50",
  footerVer: "rgba(20,60,35,0.45)",

  // navbar (glass pill)
  barBorder: "rgba(46,219,103,0.38)",
  barGlow: "0 0 0 1px rgba(46,219,103,0.10), 0 14px 44px rgba(46,219,103,0.16), 0 4px 16px rgba(20,60,35,0.06)",
  barGlass: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(244,251,246,0.90))",
  divider: "rgba(20,60,35,0.20)",
  inkBar: "#2EDB67",
  inkBarShadow: "0 0 8px rgba(46,219,103,0.55)",
  inkGlass: "linear-gradient(180deg, rgba(222,246,230,0.95), rgba(205,240,218,0.85))",
  toggleShadow: "0 2px 10px rgba(20,60,35,0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
  hamburger: "#1A3D28",

  // footer extras
  footerLine: "linear-gradient(90deg,transparent,rgba(46,219,103,0.40),transparent)",
  footerDot: "rgba(46,219,103,0.45)",
  footerDotGlow: "none",
  scrollColor: "rgba(38, 226, 101, 0.73)",
  scrollBorder: "rgba(37, 209, 112, 0.74)",
  scrollWheel: "#2EDB67",
  scrollLine: "linear-gradient(90deg, #2EDB67, rgba(46, 219, 104, 1))",
  scrollLineGlow: "none",
  scrollLineLeft: "linear-gradient(270deg, #2EDB67, rgba(46, 219, 104, 1))",

  // profile page
  pfHeroText: "#F4FBF6",
  pfHeroMuted: "rgba(232,246,237,0.80)",
  pfAccent: "#2EDB67",
  pfAccentText: "#04130A",
  pfGlow: "rgba(46,219,103,0.22)",
  pfGlass: "rgba(8,24,15,0.50)",
  pfGlassBorder: "rgba(46,219,103,0.32)",
  pfShade: "linear-gradient(90deg, rgba(3,10,6,0.68) 0%, rgba(3,10,6,0.30) 48%, rgba(3,10,6,0) 78%)",

    // awards & certificates page
  awBg:       "#04100A",                   // พื้นหลัง section / พื้นหน้าต่างพรีวิว
  awSurface:  "rgba(4,16,10,0.72)",        // พื้นปุ่ม/ฟิลเตอร์/ลูกศร
  awMedia:    "#06130C",                   // พื้นหลังหลังรูปภาพ
  awBackdrop: "rgba(2,10,6,0.84)",         // ฉากหลังตอนเปิดพรีวิว
  awShadow:   "rgba(2,10,6,0.45)",         // สีเงา
 
  // hacker photo
  hkAccent: "#2EDB67",                     // สีหลัก: ตัวอักษร / เลนส์ / แสงวิ่งรอบกรอบ
  hkHi:     "#D8FFE8",                     // ไฮไลต์ขอบเลนส์
  hkSpark:  "#F4FBF6",                     // ประกายสว่าง: แถบสแกน / หัวดาวหาง
  hkBg:     "#03100A",                     // พื้นหลังในกรอบ
  hkMix:    0.3,                           // 0–1 สัดส่วนสีจริงของรูปที่ปนในตัวอักษร
  hkFrame:  "rgba(46,219,103,0.32)",       // เส้นกรอบ
  hkGlow:   "rgba(46,219,103,0.22)",       // แสงเรืองปกติ
  hkFlash:  "rgba(46,219,103,0.55)",       // แสงวาบตอนกรอบปรากฏ
  hkHudBg:  "rgba(2,8,5,0.62)",            // พื้นป้าย HUD
  hkShade:  "rgba(2,8,5,0.45)",            // เงาใต้กรอบ
  hkCols:   44,                            // จำนวนคอลัมน์ตัวอักษร (น้อย = ตัวใหญ่)
  hkLens:   0.27,                          // ขนาดเลนส์สแกน

  // navbar: สีตามเมนูที่เลือก (c = สีของเมนู)
  itemColor: (item: NavColors) => item.sunColor,
  activeText: (c: string) => c,
  logoGlow: (_c: string) => "none",
  hamburgerGlow: (_c: string) => "none",
  navTextGlow: (_c: string) => "none",
  drawerTextGlow: (_c: string) => "none",
  runeOpacity: 0.3,
  pillBorder: (c: string) => `${c}2e`,
  topShimmer: (c: string) => `linear-gradient(90deg,transparent,${c}88,rgba(255,255,255,0.90),${c}88,transparent)`,
  bottomRule: (c: string) => `linear-gradient(90deg,transparent,${c}70 50%,transparent)`,
  rippleBg: (c: string) => `${c}2a`,

  // navbar: mobile drawer
  drawerShadow: "0 20px 56px rgba(20,60,35,.10), inset 0 1px 0 rgba(255,255,255,.95)",
  drawerBorder: (c: string) => `${c}22`,
  drawerLine: (c: string) => `linear-gradient(90deg,transparent,${c}70,transparent)`,
  drawerActiveBg: (c: string) => `linear-gradient(90deg,${c}0e,transparent)`,
  drawerIconBg: "rgba(30,100,60,0.05)",
  drawerIconBorder: "rgba(30,100,60,0.12)",
  drawerIconActiveBg: (c: string) => `${c}14`,
  drawerIconActiveBorder: (c: string) => `${c}44`,

};

export const MOON = {
  // backgrounds
  barBg: "rgba(5,10,7,0.94)",
  barBgScroll: "rgba(8,13,10,0.98)",
  drawerBg: "rgba(5,10,7,0.99)",
  backdropBg: "rgba(0,5,2,0.72)",

  // borders
  borderBottom: "rgba(46,219,103,0.14)",

  // shadows
  shadow: "0 2px 24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(46,219,103,0.05)",
  shadowScroll: "0 8px 56px rgba(0,0,0,0.75), inset 0 1px 0 rgba(46,219,103,0.10)",

  // text
  textActive: "#E8F5EC",
  textNormal: "rgba(210,230,215,0.58)",
  textHover: "rgba(220,255,230,0.92)",

  // ink pill
  inkBg: "rgba(46,219,103,0.12)",
  inkBorder: "rgba(46,219,103,0.35)",
  inkShadow: "0 0 22px rgba(46,219,103,0.18)",

  // misc
  logoColor: "#2EDB67",
  accentColor: "#2EDB67",
  dotShadow: (c: string) => `0 0 10px ${c}cc`,
  shimmerMid: "rgba(46,219,103,0.12)",

  // toggle button
  toggleBg: "rgba(46,219,103,0.10)",
  toggleBorder: "rgba(46,219,103,0.30)",
  toggleColor: "#2EDB67",

  // footer
  footerBg: "rgba(5,10,7,0.96)",
  footerBorder: "rgba(46,219,103,0.15)",
  footerReturn: "#2EDB67",
  footerVer: "rgba(170,210,180,0.48)",

  // navbar (glass pill)
  barBorder: "rgba(46,219,103,0.34)",
  barGlow: "0 0 0 1px rgba(46,219,103,0.08), 0 14px 56px rgba(0,0,0,0.75), 0 0 32px rgba(46,219,103,0.14)",
  barGlass: "linear-gradient(180deg, rgba(10,18,13,0.92), rgba(5,10,7,0.96))",
  divider: "rgba(170,210,180,0.22)",
  inkBar: "#2EDB67",
  inkBarShadow: "0 0 10px rgba(46,219,103,0.85)",
  inkGlass: "linear-gradient(180deg, rgba(46,219,103,0.16), rgba(46,219,103,0.07))",
  toggleShadow: "0 0 14px rgba(46,219,103,0.28)",
  hamburger: "#E8F5EC",

  // footer extras
  footerLine: "linear-gradient(90deg,transparent,rgba(46,219,103,0.45),transparent)",
  footerDot: "rgba(46,219,103,0.50)",
  footerDotGlow: "0 0 8px rgba(46,219,103,0.55)",
  scrollColor: "rgba(210,230,215,0.65)",
  scrollBorder: "rgba(46,219,103,0.40)",
  scrollWheel: "#2EDB67",
  scrollLine: "linear-gradient(90deg, #2EDB67, rgba(47, 132, 75, 0))",
  scrollLineGlow: "0 0 8px rgba(46,219,103,0.8)",
  scrollLineLeft: "linear-gradient(270deg, #2EDB67, rgba(46,219,103,0))",

  // profile page
  pfHeroText: "#F4FBF6",
  pfHeroMuted: "rgba(222,240,228,0.76)",
  pfAccent: "#2EDB67",
  pfAccentText: "#04130A",
  pfGlow: "rgba(46,219,103,0.20)",
  pfGlass: "rgba(4,12,8,0.58)",
  pfGlassBorder: "rgba(46,219,103,0.30)",
  pfShade: "linear-gradient(90deg, rgba(1,6,3,0.78) 0%, rgba(1,6,3,0.38) 48%, rgba(1,6,3,0) 78%)",


   // awards & certificates page
  awBg:       "#020805",
  awSurface:  "rgba(2,8,5,0.78)",
  awMedia:    "#010603",
  awBackdrop: "rgba(1,6,3,0.88)",
  awShadow:   "rgba(0,0,0,0.55)",
 
  // hacker photo
  hkAccent: "#39FF88",
  hkHi:     "#CAFFDC",
  hkSpark:  "#F4FBF6",
  hkBg:     "#000503",
  hkMix:    0.1,
  hkFrame:  "rgba(57,255,136,0.38)",
  hkGlow:   "rgba(57,255,136,0.24)",
  hkFlash:  "rgba(57,255,136,0.9)",
  hkHudBg:  "rgba(1,6,3,0.68)",
  hkShade:  "rgba(0,0,0,0.55)",
  hkCols:   52,
  hkLens:   0.27,

  // navbar: สีตามเมนูที่เลือก (c = สีของเมนู)
  itemColor: (item: NavColors) => item.moonColor,
  activeText: (_c: string) => "#E8F5EC",
  logoGlow: (c: string) => `0 0 20px ${c}99`,
  hamburgerGlow: (c: string) => `0 0 8px ${c}bb`,
  navTextGlow: (c: string) => `0 0 22px ${c}cc`,
  drawerTextGlow: (c: string) => `0 0 18px ${c}99`,
  runeOpacity: 0.32,
  pillBorder: (c: string) => `${c}2e`,
  topShimmer: (c: string) => `linear-gradient(90deg,transparent,${c}88,rgba(46,219,103,0.12),${c}88,transparent)`,
  bottomRule: (c: string) => `linear-gradient(90deg,transparent,${c}70 50%,transparent)`,
  rippleBg: (c: string) => `${c}2a`,

  // navbar: mobile drawer
  drawerShadow: "0 28px 64px rgba(0,0,0,.82), inset 0 1px 0 rgba(46,219,103,.07)",
  drawerBorder: (c: string) => `${c}22`,
  drawerLine: (c: string) => `linear-gradient(90deg,transparent,${c}70,transparent)`,
  drawerActiveBg: (c: string) => `linear-gradient(90deg,${c}0e,transparent)`,
  drawerIconBg: "rgba(46,219,103,0.05)",
  drawerIconBorder: "rgba(46,219,103,0.12)",
  drawerIconActiveBg: (c: string) => `${c}14`,
  drawerIconActiveBorder: (c: string) => `${c}44`,

};

// ─────────────────────────────────────────────
// Navigation Items
// ─────────────────────────────────────────────

export const NAV_ITEMS = [
  {
    id: "profile",
    label: "Profile",
    rune: "user-round",
    sunColor: "#1A5C38",
    moonColor: "#2EDB67",
  },
  {
    id: "award-certificates",
    label: "Award & Certificates",
    rune: "trophy",
    sunColor: "#1A5C38",
    moonColor: "#58CE76",
  },
  {
    id: "experiances",
    label: "Experiences",
    rune: "briefcase-business",
    sunColor: "#1A5C38",
    moonColor: "#86EFAC",
  },
  {
    id: "projects-reference",
    label: "Projects",
    rune: "code-xml",
    sunColor: "#1A5C38",
    moonColor: "#2EDB67",
  },
 
  {
    id: "qa",
    label: "Q&A",
    rune: "message-circle-question",
    sunColor: "#1A5C38",
    moonColor: "#6EE7A0",
  },

    {
    id: "contact",
    label: "Contact",
    rune: "mail",
    sunColor: "#1A5C38",
    moonColor: "#6EE7A0",
  },
] as const;

export type NavId = typeof NAV_ITEMS[number]["id"];

// ─────────────────────────────────────────────
// Floating Avatar (HackerDock) + เส้นยิงของ ScanReveal
// ─────────────────────────────────────────────

export const AVATAR = {
  cycle: ["#2EDB67", "#22D3EE", "#A78BFA", "#F472B6", "#FBBF24"], // สีที่สลับวนไปเรื่อยๆ
  cycleSeconds: 10,
  size: { desktop: 104, mobile: 68 },
  outline: "#050807",
  hair: "#15191c",
  hairHi: "#2b333a",
  skin: "#f2c7a5",
  blush: "#e8978a",
  hoodie: "#101416",
  hoodieHi: "#242c30",
  shoe: "#e8f5ec",
};