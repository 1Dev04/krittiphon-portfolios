import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { MOON } from "./themeContext";

/**
 * ScanReveal — เลื่อนถึง section → avatar ยิงเส้นไปจิ้ม → component เด้งขึ้นมา
 *
 * ใช้งานเหมือนเดิม:  <ScanReveal label="EXPERIENCES"><ExperiencePage /></ScanReveal>
 * - คลาส .sr-go (เริ่มเผยเนื้อหา) และ .sr-in (จบแล้ว) ยังมีเหมือนเดิม
 * - ใช้ CSS / Web Animations อย่างเดียว ไม่มี loop ต่อเฟรม
 */

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";

/** ยิงเส้นจาก avatar ไปที่ (x,y) แล้วเรียก onHit ตอนปลายเส้นถึง */
function shoot(avatar: Element, x: number, y: number, onHit: () => void) {
  const r = avatar.getBoundingClientRect();
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
  const btn = avatar.querySelector("button");
  const color = btn ? getComputedStyle(btn).color : MOON.pfAccent;

  const svg = document.createElementNS(NS, "svg");
  svg.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:7999;overflow:hidden";
  const add = (tag: string, attrs: Record<string, string | number>) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v)));
    svg.appendChild(n);
    return n;
  };
  const d = `M${sx} ${sy} L${x} ${y}`; // เส้นตรง
  const line = { d, fill: "none", stroke: color, pathLength: 1, "stroke-dasharray": 1, "stroke-linecap": "round" };
  const paths = [add("path", { ...line, "stroke-width": 8, opacity: 0.18 }), add("path", { ...line, "stroke-width": 1.6 })];
  const dot = add("circle", { cx: x, cy: y, r: 5, fill: color, opacity: 0 });
  const ring = add("circle", { cx: x, cy: y, r: 16, fill: "none", stroke: color, "stroke-width": 2, opacity: 0 });
  ring.style.transformOrigin = `${x}px ${y}px`;
  document.body.appendChild(svg);

  paths.forEach(p => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
    { duration: 220, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }));

  const timers = [
    window.setTimeout(() => {
      onHit();
      dot.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 650 });
      ring.animate([{ opacity: 1, transform: "scale(.2)" }, { opacity: 0, transform: "scale(3)" }],
        { duration: 650, easing: "ease-out" });
      // เส้นหดตามเข้าไปหาปลายทาง
      paths.forEach(p => p.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }],
        { duration: 220, delay: 60, easing: "ease-in", fill: "forwards" }));
    }, 220),
    window.setTimeout(() => svg.remove(), 750),
  ];
  return () => { timers.forEach(clearTimeout); svg.remove(); };
}

export default function ScanReveal({ children, label = "SECTION", duration = 750, delay = 0 }: {
  children: ReactNode;
  label?: string;
  /** ระยะเวลาเผยเนื้อหา (ms) */
  duration?: number;
  /** หน่วงก่อนยิง (ms) */
  delay?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "scan" | "ready" | "done">("idle");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced() || typeof IntersectionObserver === "undefined") { setPhase("done"); return; }

    let stopBeam = () => {};
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    const reveal = () => {
      setPhase("ready");
      // ไม่ใช้ fill:forwards เพื่อไม่ให้ transform ค้าง (จะทำให้ position:fixed ข้างในเพี้ยน)
      body.current?.animate([
        { opacity: 0, transform: "translateY(44px) scale(.96)" },
        { opacity: 1, transform: "none" },
      ], { duration, easing: "cubic-bezier(.16,1,.3,1)" });
      later(() => setPhase("done"), duration + 200);
    };

    const run = () => {
      const avatar = document.querySelector<HTMLElement>("[data-hk-avatar]");
      const state = avatar?.dataset.state;
      if (!avatar || state === "home") { reveal(); return; }
      // ถ้า avatar ยังบินไม่ถึง ให้รอก่อน
      later(() => {
        const r = el.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) { reveal(); return; } // เลื่อนผ่านไปแล้ว
        setPhase("scan");
        const x = r.left + r.width / 2;
        const y = Math.min(vh * 0.7, Math.max(110, r.top + 56));
        stopBeam = shoot(avatar, x, y, reveal);
      }, state === "flying" ? 900 : 0);
    };

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      later(run, delay);
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0 });
    io.observe(el);

    return () => { io.disconnect(); timers.forEach(clearTimeout); stopBeam(); };
  }, [duration, delay]);

  const vars = {
    "--sr-ac": MOON.pfAccent, "--sr-chip": MOON.pfGlass, "--sr-chip-b": MOON.pfGlassBorder,
  } as CSSProperties;
  const revealed = phase === "ready" || phase === "done";

  return (
    <>
      <style>{`
        .sr { position:relative; }
        .sr[data-s="idle"] > .sr-body, .sr[data-s="scan"] > .sr-body { opacity:0; }
        .sr-hud { position:absolute; inset:12px; pointer-events:none; z-index:5; animation:srHud .95s ease-out both; }
        .sr-chip { position:absolute; top:14px; left:50%; transform:translateX(-50%); padding:6px 12px; border-radius:7px; white-space:nowrap;
          font:700 10.5px/1 ui-monospace,Menlo,Consolas,monospace; letter-spacing:.14em; color:var(--sr-ac);
          background-color:var(--sr-chip); border:1px solid var(--sr-chip-b); }
        @keyframes srHud { 0% { opacity:0; transform:scale(.985) } 25%,70% { opacity:1; transform:none } 100% { opacity:0 } }
      `}</style>

      <div ref={root} data-s={phase} style={vars}
        className={"sr" + (revealed ? " sr-go" : "") + (phase === "done" ? " sr-in" : "")}>
        <div ref={body} className="sr-body">{children}</div>
        {phase === "ready" && (
          <div className="sr-hud" aria-hidden><span className="sr-chip">✓ LINKED › {label}</span></div>
        )}
      </div>
    </>
  );
}