import React, { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useTheme, SUN, MOON } from "../components/themeContext";
import HackerPhoto from "../pages/hackerPhoto";
import HackerDock from "../components/HackerDock";
import SlideOver from "../components/SlideOver";
import { useLikes } from "../lib/useLikes";
import { useVisitors, sparkPoints } from "../lib/useVisitors";
import Odometer from "../lib/Odometer";
import { useLang } from "../components/useLang";
import { PROJECTS } from "../data/projectsData";
import { openProject } from "../lib/openProject";

/* ───────── assets ───────── */
const BG_URL =
  "https://res.cloudinary.com/dag73dhpl/image/upload/v1798785577/34a987e2-a83b-4884-8493-de780b8f9c76_bh49or.png";
const PHOTO_URL =
  "https://res.cloudinary.com/dag73dhpl/image/upload/v1797752108/att.D3caq3XxsKJ9VJGVEzEHXGChprvlChDa4q_URh-fcTY_wb04ys.jpg";

const DEVICON = (p: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${p}`;

/* ───────── icons ───────── */
const S = (d: React.ReactNode, s = 18): React.ReactElement => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
const Ico = {
  rocket: S(<><path d="M5 15c-1 1-2 4-2 6 2 0 5-1 6-2M14 4c3-1 6-1 7-1 0 1 0 4-1 7l-7 7-5-5z" /><circle cx="15" cy="9" r="1.5" /></>, 16),
  download: S(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>, 16),
  arrow: S(<><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>, 14),
  ext: S(<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>, 13),
  users: S(<><circle cx="9" cy="8" r="3.5" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2.5.6 4 2.4 4 6" /></>, 28),
  folder: S(<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />, 28),
  trophy: S(<><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>, 28),
  cap: S(<><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>, 28),
  mail: S(<><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22,6 12,13 2,6" /></>, 17),
  github: <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>,
  youtube: <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>,
};

/* ───────── data ───────── */
const SOCIALS = [
 
 
  { href: "https://www.youtube.com/@UR1MOSS", label: "YouTube", icon: Ico.youtube },
  { href: "https://www.instagram.com/1dev.ceo", label: "Instagram", icon: Ico.instagram },
  { href: "https://www.facebook.com/krittiphon.yoonaitham.9", label: "Facebook", icon: Ico.facebook },
  
];

const TECH = [
  { name: "React", src: DEVICON("react/react-original.svg") },
  { name: "Next.js", src: DEVICON("nextjs/nextjs-original.svg"), invert: true },
  { name: "Flutter", src: DEVICON("flutter/flutter-original.svg") },
  { name: "Node.js", src: DEVICON("nodejs/nodejs-original.svg") },
  { name: "PHP", src: DEVICON("php/php-original.svg") },
  { name: "Python", src: DEVICON("python/python-original.svg") },
];

const ROLES = ["Full-Stack Developer", "Software Engineer", "Mobile Developer", "Game Developer"];

const COPY = {
  en: {
    avail: "Available for new opportunities", cap: "Class of 2026",
    l1: "Building ideas", l2: "into", l3: "real-world", l4: "solutions.",
    desc: "A Computer Science graduate who loves building useful things, from web applications to mobile apps, with a focus on learning, solving problems, and creating better experiences.",
    work: "Selected work", all: "View all projects", connect: "Let's follow!",
  },
  th: {
    avail: "พร้อมรับโอกาสใหม่ๆ", cap: "รุ่นปี 2026",
    l1: "สร้างไอเดีย", l2: "ให้เป็น", l3: "โซลูชันที่ใช้ได้จริง", l4: "",
    desc: "บัณฑิตวิทยาการคอมพิวเตอร์ที่รักการสร้างสิ่งที่มีประโยชน์ ตั้งแต่เว็บแอปพลิเคชันไปจนถึงแอปมือถือ โดยเน้นการเรียนรู้ การแก้ปัญหา และการสร้างประสบการณ์ที่ดียิ่งขึ้น",
    work: "ผลงานที่เลือกมา", all: "ดูผลงานทั้งหมด", connect: "ติดตามฉัน",
  },
};

/* แก้ตัวเลขตรงนี้ได้เลย */
const STATS = [
  { icon: Ico.users, value: "21K+", label: "Visitors", spark: true },
  { icon: Ico.folder, value: "6+", label: "Projects" },
  { icon: Ico.trophy, value: "1", label: "Hackathon Award" },
  { icon: Ico.cap, value: "B.Sc. CS", label: "Kasetsart University" },
];

// ลำดับที่แสดงใน Selected work (ชื่อและโลโก้ดึงจาก projectsData ตาม id)
const WORKS = [
  { id: "smart-rfq", desc: "AI vendor PDF compare for industrial users", stack: ["Vue.js", ".NET", "SQL Server"] },
  { id: "abcat-shop", desc: "Cat fashion e-commerce with smart sizing", stack: ["Flutter", "FastAPI", "PostgreSQL"] },
  { id: "clicknext", desc: "Full-Stack Developer Intern, SMSMKT products", stack: ["PHP", "Vue.js", "NestJS"] },
].map(w => ({ ...PROJECTS.find(p => p.id === w.id)!, ...w }));

/* ───────── typing hooks ───────── */
const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;



/** พิมพ์ทีละตัวอักษร คืนจำนวนตัวที่พิมพ์แล้ว — เริ่มใหม่ทุกครั้งที่ text เปลี่ยน (เช่นสลับ EN/TH) */
function useTypewriter(text: string, speed = 55, delay = 400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReduced()) { setN(text.length); return; }
    setN(0);
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) t = setTimeout(tick, speed);
    };
    t = setTimeout(tick, delay);
    return () => clearTimeout(t);
  }, [text, speed, delay]);
  return n;
}

/** พิมพ์ → ค้าง → ลบ → คำถัดไป วนต่อเนื่อง (เริ่มเมื่อ active = true) */
function useRoleLoop(words: string[], active: boolean) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!active) { setText(""); return; }
    if (prefersReduced()) { setText(words[0]); return; }
    let w = 0, c = 0, back = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[w];
      c += back ? -1 : 1;
      setText(word.slice(0, c));
      if (!back && c === word.length) { back = true; t = setTimeout(tick, 1600); return; }
      if (back && c === 0) { back = false; w = (w + 1) % words.length; }
      t = setTimeout(tick, back ? 40 : 80);
    };
    t = setTimeout(tick, 250);
    return () => clearTimeout(t);
  }, [active]);
  return text;
}

/* ───────── component ───────── */
/** next = หน้าถัดไปที่จะเลื่อนขึ้นมาทับ Profile (เช่นหน้า Award) */
export default function ProfilePage({ next }: { next?: React.ReactNode }) {
  const { isDark } = useTheme();
  const tk = isDark ? MOON : SUN;
  const visitors = useVisitors();
  const { count: likes, liked, toggle } = useLikes();

  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null); // การ์ดรูป ให้ HackerDock ใช้อ้างอิง

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.05 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const [lang] = useLang();
  const c = COPY[lang];

  // headline: 2 บรรทัด คำที่ 3 เป็นสีเน้น
  const full = `${c.l1}\n${c.l2} ${c.l3}${c.l4 ? " " + c.l4 : ""}`;
  const n = useTypewriter(full);
  const done = n >= full.length;
  const role = useRoleLoop(ROLES, done);
  const typed = full.slice(0, n);
  const o1 = c.l1.length + 1;
  const o2 = o1 + c.l2.length + 1;
  const o3 = o2 + c.l3.length;

  const vars = {
    "--text": tk.pfHeroText, "--muted": tk.pfHeroMuted,
    "--ac": tk.pfAccent, "--ac-text": tk.pfAccentText, "--glow": tk.pfGlow,
    "--glass": tk.pfGlass, "--glass-b": tk.pfGlassBorder, "--shade": tk.pfShade,
    "--bg": `url('${BG_URL}')`,
    opacity: shown ? 1 : 0,
  } as CSSProperties;

  const page = (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sarabun:wght@400;500;600;700;800&display=swap');
        .pf { position:relative; color:var(--text); font-family:'Inter','Sarabun',sans-serif; transition:opacity .6s ease; box-sizing:border-box;
          background:var(--shade), var(--bg) center top/cover no-repeat; }
        .pf *, .pf *::before, .pf *::after { box-sizing:border-box; }
        .pf-in { max-width:1240px; margin:0 auto; padding:0 clamp(16px,4vw,48px); }

        /* ── hero ── */
        .pf-hero { min-height:100svh; display:flex; flex-direction:column; justify-content:space-between; gap:28px;
          padding-top:clamp(96px,11vw,124px); padding-bottom:clamp(80px,8vw,100px); }
        .pf-main { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:clamp(24px,5vw,72px); margin:auto 0; }
        .pf-copy { max-width:680px; display:flex; flex-direction:column; align-items:flex-start; gap:clamp(12px,1.6vw,18px); }
        .pf-top { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .pf-avail { display:inline-flex; align-items:center; gap:8px; padding:6px 14px; border-radius:999px; font-size:12px; font-weight:500;
          background:var(--glass); border:1px solid var(--glass-b); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
        .pf-avail i { width:8px; height:8px; border-radius:50%; background:var(--ac); box-shadow:0 0 8px var(--ac); animation:pfPulse 2.4s ease-in-out infinite; }
        
        /* headline: ชั้นผี (เว้นที่ไว้ไม่ให้เลย์เอาต์ขยับ) + ชั้นข้อความที่กำลังพิมพ์ */
        .pf-h1 { margin:0; display:grid; white-space:pre-line; font-size:clamp(30px,4.3vw,54px); font-weight:800; line-height:1.1; letter-spacing:-.025em; text-shadow:0 2px 18px rgba(0,0,0,.45); }
        .pf-h1 > span { grid-area:1/1; }
        .pf-ghost { visibility:hidden; }
        .pf-h1 b { color:var(--ac); font-weight:800; }
        .pf-caret { display:inline-block; width:3px; height:.85em; margin-left:4px; background:var(--ac); vertical-align:-.08em; animation:pfBlink 1s steps(1) infinite; }

        .pf-id { display:flex; flex-direction:column; gap:4px; }
        .pf-name { margin:0; font-size:clamp(17px,1.7vw,21px); font-weight:700; }
        .pf-name span { font-weight:400; color:var(--muted); margin-left:6px; }
        .pf-roles { margin:0; min-height:1.5em; font-size:14px; font-weight:600; color:var(--ac); }
        .pf-roles .pf-caret { width:2px; height:1em; vertical-align:-.12em; }

        .pf-desc { margin:0; max-width:52ch; font-size:clamp(13px,1.15vw,14.5px); line-height:1.7; color:var(--muted); text-shadow:0 1px 8px rgba(0,0,0,.4); }
        .pf-actions { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }

/* ปุ่มกดใจ: เล็กกว่าปุ่มหลัก */
button.pf-btn.like {
  font-family:inherit;
  padding:6px 14px;
  font-size:12px;
  gap:6px;
  border-width:1px;
}
.pf-btn.like.liked {
  color:rgba(255, 0, 43, 0.97);
  border-color:#f43f5e;
  background:rgba(244,63,94,.12);
}
        .pf-btn { display:inline-flex; align-items:center; gap:8px; padding:10px 22px; border-radius:999px; font-size:13px; font-weight:700; text-decoration:none; cursor:pointer;
          color:var(--text); background:var(--glass); border:1.5px solid var(--glass-b); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
          transition:transform .2s ease, box-shadow .2s ease; }
        .pf-btn.main { background:var(--ac); color:var(--ac-text); border-color:transparent; box-shadow:0 0 22px var(--glow); }
        .pf-btn:hover { transform:translateY(-2px); }

        .pf-row2 { display:flex; align-items:center; gap:clamp(18px,2.6vw,34px); flex-wrap:wrap; }
        .pf-tech { display:flex; align-items:center; gap:14px; }
        .pf-tech img { width:28px; height:28px; object-fit:contain; transition:transform .2s ease; }
        .pf-tech img:hover { transform:translateY(-3px) scale(1.1); }
        .pf-tech img.inv { filter:invert(1); }
        .pf-more { width:30px; height:30px; border-radius:50%; display:grid; place-items:center; font-size:15px; background:var(--glass); border:1px solid var(--glass-b); color:var(--muted); }
        .pf-conn { display:flex; align-items:center; gap:6px; font-size:12px; color:var(--muted); }
        .pf-conn > span { margin-right:6px; padding-right:12px; border-right:1px solid var(--glass-b); }
        .pf-conn a { width:32px; height:32px; border-radius:50%; display:grid; place-items:center; color:var(--muted); text-decoration:none; transition:color .2s, background .2s; }
        .pf-conn a:hover { color:var(--ac); background:var(--glass); }

        /* photo: ตามสัดส่วนจริง จำกัดขนาด ไม่มีกรอบกลม */
        .pf-fi { position:relative; overflow:hidden; border-radius:18px; border:1px solid var(--glass-b); box-shadow:0 0 34px var(--glow), 0 20px 50px rgba(0,0,0,.45); }
        .pf-fi[data-away="1"] { opacity:0; } /* ซ่อนการ์ดตอนกลายเป็นตุ๊กตา */
        .pf-photo { display:block; width:auto; height:auto; max-width:clamp(200px,22vw,300px); max-height:min(50vh,400px); }
        .pf-cap { position:absolute; left:0; right:0; bottom:0; padding:36px 16px 14px; background:linear-gradient(transparent, rgba(2,8,5,.85)); }
        .pf-cap b { display:block; font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:var(--ac); }
        .pf-cap span { display:block; margin-top:3px; font-size:12px; color:var(--text); }
        .pf.th .pf-cap b { letter-spacing:.02em; text-transform:none; }

        /* ── stats bar ── */
        .pf-stats { display:grid; grid-template-columns:repeat(4,1fr); border-radius:20px; background:var(--glass); border:1px solid var(--glass-b);
          backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); box-shadow:0 0 30px var(--glow) inset; }
        .pf-st { display:flex; align-items:center; gap:14px; padding:clamp(14px,1.8vw,22px) clamp(14px,2vw,28px); min-width:0; }
        .pf-st + .pf-st { border-left:1px solid var(--glass-b); }
        .pf-st svg { color:var(--ac); flex-shrink:0; }
        .pf-st b { display:block; font-size:clamp(15px,1.5vw,18px); font-weight:700; line-height:1.2; }
        .pf-st > div > span { display:block; margin-top:2px; font-size:12.5px; color:var(--muted); }
        .pf-spark { margin-left:auto; flex-shrink:0; }

        /* ── selected work ── */
        .pf-work { padding:clamp(28px,5vw,56px) 0 clamp(90px,9vw,110px); background:linear-gradient(180deg, transparent, rgba(2,8,5,.72) 45%); }
        .pf-wh { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:16px; }
        .pf-wh h2 { margin:0; font-size:clamp(17px,1.8vw,21px); font-weight:700; }
        .pf-all { display:inline-flex; align-items:center; gap:6px; padding:7px 16px; border-radius:999px; font-size:12px; font-weight:600; color:var(--text);
          text-decoration:none; background:var(--glass); border:1.5px solid var(--glass-b); }
        .pf-wl { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:14px; }
        .pf-p { display:flex; flex-direction:column; gap:12px; padding:16px; border-radius:16px; background:var(--glass); border:1px solid var(--glass-b);
          backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); color:inherit; text-decoration:none; transition:transform .2s ease, border-color .2s; }
        .pf-p:hover { transform:translateY(-3px); border-color:var(--ac); }
        .pf-pt { display:flex; gap:12px; align-items:center; }
        .pf-th { width:52px; height:52px; border-radius:12px; flex-shrink:0; display:grid; place-items:center; padding:4px; overflow:hidden; background:#fff; }
        .pf-th img { width:100%; height:100%; object-fit:contain; }
        .pf-p h3 { margin:0; font-size:14px; font-weight:700; line-height:1.3; } .pf-p p { margin:3px 0 0; font-size:12px; color:var(--muted); line-height:1.45; }
        .pf-tags { display:flex; flex-wrap:wrap; gap:6px; } .pf-tags span { font-size:10.5px; padding:2px 9px; border-radius:6px; color:var(--muted); border:1px solid var(--glass-b); }

        .pf a:focus-visible, .pf button:focus-visible { outline:2px solid var(--ac); outline-offset:2px; }
        @keyframes pfBlink { 50% { opacity:0 } }
        @keyframes pfPulse { 0%,100% { opacity:.8 } 50% { opacity:1; transform:scale(1.25) } }

        /* ── adaptive ── */
        @media (max-width:1000px) {
          .pf-stats { grid-template-columns:1fr 1fr; }
          .pf-st:nth-child(3) { border-left:0; } .pf-st:nth-child(n+3) { border-top:1px solid var(--glass-b); }
          .pf-spark { display:none; }
        }
        @media (max-width:820px) {
          .pf-main { grid-template-columns:1fr; }
          .pf-fi { order:-1; justify-self:start; width:fit-content; } .pf-photo { max-width:190px; max-height:240px; }
        }
        @media (max-width:760px) { .pf { background-position:68% top; } }
        @media (max-width:480px) {
          .pf-btn { flex:1 1 auto; justify-content:center; }
          .pf-st { gap:10px; padding:12px; } .pf-st svg { width:22px; height:22px; }
        }
        @media (prefers-reduced-motion:reduce) { .pf, .pf-btn, .pf-p, .pf-tech img { transition:none; } .pf-caret, .pf-avail i { animation:none; } }
      `}</style>

      <section ref={ref} id={next ? undefined : "profile"} className={"pf" + (lang === "th" ? " th" : "")} style={vars}>
        <div className="pf-in pf-hero">
          <div className="pf-main">
            {/* ═════ copy ═════ */}
            <div className="pf-copy">
              <div className="pf-top">
                <span className="pf-avail"><i aria-hidden />{c.avail}</span>

              </div>

              <h1 className="pf-h1" aria-label={full.replace("\n", " ")}>
                <span className="pf-ghost" aria-hidden>{full}</span>
                <span aria-hidden>
                  {typed.slice(0, o1)}{typed.slice(o1, o2)}<b>{typed.slice(o2, o3)}</b>{typed.slice(o3)}
                  {!done && <i className="pf-caret" />}
                </span>
              </h1>

              <div className="pf-id">
                <p className="pf-name">Krittiphon Yoonaitham<span>(Moss)</span></p>
                <p className="pf-roles" aria-label={ROLES.join(", ")}>
                  <span aria-hidden>{role}</span>{done && <i className="pf-caret" aria-hidden />}
                </p>
              </div>

              <p className="pf-desc">{c.desc}</p>

              <div className="pf-actions">
                <a className="pf-btn main" href="#projects-reference">{Ico.rocket} View My Projects {Ico.arrow}</a>
              
                <button type="button" className={"pf-btn like" + (liked ? " liked" : "")} aria-pressed={liked} onClick={toggle}>
                  {liked ? "♥" : "♡"} {likes.toLocaleString()}
                </button>
              </div>

              <div className="pf-row2">
                <div className="pf-tech" aria-label="Tech stack">
                  {TECH.map(t => (
                    <img key={t.name} src={t.src} alt={t.name} title={t.name} className={t.invert ? "inv" : undefined} loading="lazy" />
                  ))}
                  <span className="pf-more" aria-hidden>+</span>
                </div>
                <div className="pf-conn">
                  <span>{c.connect}</span>
                  {SOCIALS.map(s => (
                    <a key={s.label} href={s.href} aria-label={s.label}
                      target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{s.icon}</a>
                  ))}
                </div>
              </div>
            </div>

            {/* ═════ photo ═════ */}
            <div ref={photoRef} className="pf-fi">
              <HackerPhoto src={PHOTO_URL} alt="Krittiphon Yoonaitham" />

            </div>
          </div>

          {/* ═════ stats bar ═════ */}
          <div className="pf-stats">
            {STATS.map(s => (
              <div key={s.label} className="pf-st">
                {s.icon}
                <div><b>{s.spark ? <Odometer value={visitors?.total} /> : s.value}</b><span>{s.label}</span></div>
                {s.spark && (() => {
                  const pts = sparkPoints(visitors?.days.map(d => d.count) ?? []);
                  return (
                    <svg className="pf-spark" width="96" height="34" viewBox="0 0 96 34" fill="none" aria-hidden>
                      <polyline points={pts.map(p => p.join(",")).join(" ")} stroke="var(--ac)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      {pts.map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.2" fill="var(--ac)" />)}
                    </svg>
                  );
                })()}
              </div>
            ))}
          </div>
        </div>

        {/* ═════ selected work ═════ */}
        <div className="pf-work">
          <div className="pf-in">
            <div className="pf-wh">
              <h2>{c.work}</h2>
              <a className="pf-all" href="#projects-reference">{c.all} {Ico.arrow}</a>
            </div>
            <div className="pf-wl">
              {WORKS.map(w => (
                <a key={w.id} className="pf-p" href="#projects-reference"
                  onClick={e => { e.preventDefault(); openProject(w.id); }}>
                  <div className="pf-pt">
                    <span className="pf-th"><img src={w.logo} alt="" /></span>
                    <div style={{ minWidth: 0 }}><h3>{w.name}</h3><p>{w.desc}</p></div>
                  </div>
                  <div className="pf-tags">{w.stack.map(t => <span key={t}>{t}</span>)}</div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );

  return (
    <>
      {/* id="profile" อยู่ที่กล่องนอก เมนู Profile จึงเลื่อนกลับขึ้นบนสุดได้แม้ถูกทับอยู่ */}
      {next ? <SlideOver id="profile" under={page} over={next} /> : page}
      <HackerDock photoRef={photoRef} />
    </>
  );
}