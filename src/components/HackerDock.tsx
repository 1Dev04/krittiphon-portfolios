import { useEffect, useRef } from "react";
import type { CSSProperties, RefObject } from "react";
import { createPortal } from "react-dom";
import { MOON, AVATAR } from "./themeContext";

/**
 * HackerDock — avatar ลอยมุมจอ
 *  - เลื่อนพ้นหน้า Profile: การ์ดแตกเป็นโค้ด บินไปประกอบเป็น avatar
 *  - เลื่อนกลับ: โค้ดสีเขียวบินกลับ แล้วการ์ด decode ใหม่เหมือนตอนรีเฟรชหน้า
 *  - เมาส์ชี้/แตะ avatar: หลบไปมุมอื่น
 *  - กดการ์ด: โค้ดพุ่งใส่หน้าจอ
 * แอนิเมชันใช้ canvas ชั่วคราว จบแล้วลบทิ้ง ตอนอยู่เฉยๆ ไม่มี JS ทำงานทุกเฟรม
 */

const GLYPHS = ["0", "1", "<", ">", "/", "{", "}", ";", "#", "$", "&", "ア", "カ", "</>"];

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** วาด glyph เก็บไว้ครั้งเดียว ตอนบินใช้ drawImage อย่างเดียว (เร็วกว่า fillText มาก) */
function makeSprites(color: string) {
  return GLYPHS.map(ch => {
    const c = document.createElement("canvas");
    c.width = c.height = 40;
    const g = c.getContext("2d")!;
    g.font = "700 22px ui-monospace, Menlo, Consolas, monospace";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = color;
    g.fillText(ch, 20, 20);
    return c;
  });
}

function runFx(ms: number, draw: (g: CanvasRenderingContext2D, u: number) => void, done?: () => void) {
  const c = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  c.width = window.innerWidth * dpr; c.height = window.innerHeight * dpr;
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8500";
  document.body.appendChild(c);
  const g = c.getContext("2d")!;
  const t0 = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const u = Math.min(1, (now - t0) / ms);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, window.innerWidth, window.innerHeight);
    draw(g, u);
    if (u < 1) raf = requestAnimationFrame(step);
    else { c.remove(); done?.(); }
  };
  raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); c.remove(); };
}

/** โค้ดบินจากกรอบหนึ่งไปอีกกรอบ (getTo อ่านตำแหน่งสดทุกเฟรม เผื่อกำลังเลื่อนจอ) */
function fly(from: DOMRect, getTo: () => DOMRect, color: string, ms: number, done: () => void, onNear?: () => void) {
  let near = false;
  const sprites = makeSprites(color);
  const n = window.innerWidth < 768 ? 130 : 260;
  const vh = window.innerHeight;
  const parts = Array.from({ length: n }, () => {
    const u = Math.random(), v = Math.random();
    return {
      sx: from.left + u * from.width,
      sy: Math.min(vh - 10, Math.max(10, from.top + v * from.height)),
      u: Math.random(), v: Math.random(),
      bend: (Math.random() - 0.5) * 320, lift: -60 - Math.random() * 180,
      delay: v * 0.3, size: 11 + Math.random() * 13,
      s: sprites[(Math.random() * sprites.length) | 0],
    };
  });
  return runFx(ms, (g, t) => {
    if (!near && t > 0.55) { near = true; onNear?.(); }
    const to = getTo();
    for (const p of parts) {
      const k = ease(Math.min(1, Math.max(0, (t - p.delay) / 0.7)));
      const tx = to.left + p.u * to.width, ty = to.top + p.v * to.height;
      const mx = (p.sx + tx) / 2 + p.bend, my = (p.sy + ty) / 2 + p.lift;
      const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
      const x = a * p.sx + b * mx + c * tx, y = a * p.sy + b * my + c * ty;
      const size = p.size * (1 - 0.35 * k) * 1.6;
      g.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1;
      g.drawImage(p.s, x - size / 2, y - size / 2, size, size);
    }
  }, done);
}

/** โค้ดพุ่งออกจากจุด (x,y) เข้าหาคนดู: ยิ่งใกล้ยิ่งใหญ่และเร็ว */
function burst(x: number, y: number, color: string) {
  const sprites = makeSprites(color);
  const reach = Math.hypot(window.innerWidth, window.innerHeight) * 0.35;
  const parts = Array.from({ length: window.innerWidth < 768 ? 45 : 90 }, () => ({
    a: Math.random() * 6.2832, r: 0.15 + Math.random() * 0.85, delay: Math.random() * 0.25,
    s: sprites[(Math.random() * sprites.length) | 0],
  }));
  runFx(850, (g, t) => {
    for (const p of parts) {
      const k = Math.min(1, Math.max(0, (t - p.delay) / 0.75));
      if (k <= 0) continue;
      const z = k * k * k;
      const d = (k * 0.25 + z) * reach * p.r, size = 12 + z * 130 * (1.1 - p.r * 0.5);
      g.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      g.drawImage(p.s, x + Math.cos(p.a) * d - size / 2, y + Math.sin(p.a) * d - size / 2, size, size);
    }
    // วงคลื่นกระแทก
    g.globalAlpha = Math.max(0, 1 - t * 1.6);
    g.strokeStyle = color; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 20 + t * 260, 0, 6.2832); g.stroke();
  });
}

export default function HackerDock({ photoRef, side = "right", footerSelector = "footer", profileId = "profile", bottomSpace = 72 }: {
  photoRef: RefObject<HTMLDivElement | null>;
  side?: "left" | "right";
  footerSelector?: string;
  profileId?: string;
  bottomSpace?: number; // ระยะห่างขั้นต่ำจากขอบล่างจอ (px)
}) {
  const dock = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const dodgeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = dock.current, av = body.current;
    if (!el || !av) return;
    let away: boolean | null = null, cancel = () => {}, raf = 0;
    const start = { x: side === "right" ? 1 : 0, y: 1 }; // มุม: x 0=ซ้าย 1=ขวา, y 0=บน 1=ล่าง
    let corner = { ...start }, lastDodge = 0, dodgeTimer = 0;
    const color = () => getComputedStyle(av).color;
    const home = () => el.getBoundingClientRect();

    // วาง avatar ที่มุมปัจจุบัน (ขยับด้วย transform อย่างเดียว ไม่ทำให้หน้า reflow)
    const place = () => {
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const w = el.offsetWidth, h = el.offsetHeight, gap = vw < 768 ? 10 : 18;
      const x = corner.x ? vw - w - gap : gap;
      let y = corner.y ? vh - h - bottomSpace : 96; // 96 = เว้นให้ navbar
      const foot = document.querySelector(footerSelector);
      if (foot) y = Math.min(y, foot.getBoundingClientRect().top - h - 8); // ไม่ทับ footer
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
    };

    // หลบไปมุมข้างๆ (มีช่วงพัก กันการลากเมาส์รัวๆ)
    dodgeRef.current = () => {
      const now = performance.now();
      if (now - lastDodge < 500) return;
      lastDodge = now;
      corner = Math.random() < 0.6 ? { x: 1 - corner.x, y: corner.y } : { x: corner.x, y: 1 - corner.y };
      el.dataset.dodge = "1";
      place();
      clearTimeout(dodgeTimer);
      dodgeTimer = window.setTimeout(() => { delete el.dataset.dodge; }, 500);
    };

    const setAway = (next: boolean, animate: boolean) => {
      away = next;
      cancel();
      if (next) place();
      const card = photoRef.current;
      const flying = animate && !!card && !reduced();
      el.dataset.state = next ? (flying ? "flying" : "docked") : "home";
      if (card) card.dataset.away = next || flying ? "1" : "0";
      if (!flying) {
        if (!next && card) window.dispatchEvent(new CustomEvent("hk:rebuild"));
        return;
      }
      if (next) {
        cancel = fly(card!.getBoundingClientRect(), home, color(), 1000, () => { el.dataset.state = "docked"; });
      } else {
        // ขากลับ: โค้ดเขียว พอใกล้ถึง การ์ดเริ่ม decode ซ้อนไปเลย จึงไม่กระตุก
        cancel = fly(home(), () => card!.getBoundingClientRect(), MOON.pfAccent, 750, () => {}, () => {
          window.dispatchEvent(new CustomEvent("hk:rebuild"));
          card!.dataset.away = "0";
        });
        corner = { ...start };
      }
    };

    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const sec = document.getElementById(profileId) ?? photoRef.current;
      if (sec) {
        // ถ้ามีส่วนอื่นเลื่อนขึ้นมาทับ (SlideOver) ให้นับจากขอบบนของส่วนนั้น
        const cover = document.querySelector("[data-cover]")?.getBoundingClientRect().top ?? Infinity;
        const bottom = Math.min(sec.getBoundingClientRect().bottom, cover);
        const next = away ? bottom < vh * 0.82 : bottom < vh * 0.72;
        if (next !== away) setAway(next, away !== null);
      }
      place();
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };

    const onBurst = (e: Event) => {
      if (reduced()) return;
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      burst(x, y, color());
    };

    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hk:burst", onBurst);
    return () => {
      cancel(); cancelAnimationFrame(raf); clearTimeout(dodgeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hk:burst", onBurst);
      if (photoRef.current) photoRef.current.dataset.away = "0";
    };
  }, [photoRef, side, footerSelector, profileId, bottomSpace]);

  const dodge = () => dodgeRef.current();

  const n = AVATAR.cycle.length;
  const frames = [...AVATAR.cycle, AVATAR.cycle[0]]
    .map((c, i) => `${(i * 100) / n}%{color:${c}}`).join("");
  const vars = { "--av-chip": MOON.pfGlass, "--av-size": `${AVATAR.size.desktop}px` } as CSSProperties;

  return createPortal(
    <>
      <style>{`
        .hkd { position:fixed; left:0; top:0; width:var(--av-size); height:calc(var(--av-size) * 1.12); z-index:8000; pointer-events:none; }
        .hkd[data-dodge] { transition:transform .45s cubic-bezier(.3,1.3,.5,1); }
        .hkd-b { width:100%; height:100%; padding:0; border:0; background:transparent; cursor:pointer; color:${AVATAR.cycle[0]};
          opacity:0; visibility:hidden; transition:opacity .25s, visibility .25s;
          animation:hkdColor ${AVATAR.cycleSeconds}s linear infinite; }
        .hkd[data-state="docked"] .hkd-b { opacity:1; visibility:visible; pointer-events:auto; }
        .hkd svg { display:block; width:100%; height:100%; overflow:visible; }
        .hkd-float { animation:hkdFloat 3.2s ease-in-out infinite; }
        .hkd-ring { transform-origin:50px 101px; animation:hkdRing 2.4s ease-in-out infinite; }
        .hkd-bit { animation:hkdBit 2.6s ease-in infinite; }
        .hkd-eyes { transform-origin:50px 52px; animation:hkdBlink 4s infinite; }
        .hkd-wow { display:none; }
        .hkd[data-dodge] .hkd-eyes { display:none; } .hkd[data-dodge] .hkd-wow { display:inline; }
        @keyframes hkdColor { ${frames} }
        @keyframes hkdFloat { 50% { transform:translateY(-5px) } }
        @keyframes hkdRing { 50% { transform:scale(1.07); opacity:.6 } }
        @keyframes hkdBit { 0% { transform:translateY(0); opacity:0 } 30% { opacity:1 } 100% { transform:translateY(-22px); opacity:0 } }
        @keyframes hkdBlink { 0%,93%,100% { transform:scaleY(1) } 96% { transform:scaleY(.1) } }
        @media (max-width:767px) { .hkd { width:${AVATAR.size.mobile}px; height:${AVATAR.size.mobile * 1.12}px; } }
        @media (prefers-reduced-motion:reduce) { .hkd-b, .hkd-float, .hkd-ring, .hkd-bit, .hkd-eyes { animation:none; }
          .hkd[data-dodge] { transition:none; } }
      `}</style>
      <div ref={dock} className="hkd" data-state="home" data-hk-avatar style={vars}>
        <button ref={body} type="button" className="hkd-b" onPointerEnter={dodge} onPointerDown={dodge} onClick={dodge} aria-label="Avatar">
          <svg viewBox="0 0 100 112">
            <g className="hkd-ring" fill="none" stroke="currentColor">
              <ellipse cx="50" cy="101" rx="40" ry="8" strokeWidth="2.6" />
              <ellipse cx="50" cy="101" rx="28" ry="4.6" strokeWidth="1" opacity=".55" />
            </g>
            <g className="hkd-float">
              {/* ขา + รองเท้า */}
              <path d="M27 91c4-9 14-11 23-9 9-2 19 0 23 9-6 7-40 7-46 0Z" fill={AVATAR.hoodie} />
              <ellipse cx="33" cy="93" rx="8" ry="4.6" fill={AVATAR.shoe} />
              <ellipse cx="67" cy="93" rx="8" ry="4.6" fill={AVATAR.shoe} />
              {/* ฮู้ด */}
              <path d="M32 90c-2-17 4-27 18-27s20 10 18 27c-10 4-26 4-36 0Z" fill={AVATAR.hoodie} stroke={AVATAR.hoodieHi} strokeWidth="1.5" />
              <path d="M37 68q13 11 26 0" fill="none" stroke={AVATAR.hoodieHi} strokeWidth="4" strokeLinecap="round" />
              <text x="50" y="86" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="monospace" fill="currentColor">{"</>"}</text>
              <circle cx="31" cy="83" r="4.6" fill={AVATAR.skin} />
              <circle cx="69" cy="83" r="4.6" fill={AVATAR.skin} />
              {/* หัว */}
              <path d="M19 44C17 19 33 9 51 9s33 11 30 36c-1 9-4 15-7 18H26c-4-3-6-10-7-19Z" fill={AVATAR.hair} />
              <ellipse cx="50" cy="47" rx="27" ry="23" fill={AVATAR.skin} />
              {/* ผมหน้าม้า */}
              <path d="M22 47C19 24 32 13 50 13s32 10 28 34c-3-5-5-9-6-14-3 4-8 6-13 6 2-2 3-4 3-7-7 8-18 11-29 9 2-1 4-3 5-5-7 2-12 6-16 11Z" fill={AVATAR.hair} />
              <path d="M34 19q10-6 22-4" fill="none" stroke={AVATAR.hairHi} strokeWidth="3" strokeLinecap="round" />
              <path d="M52 10q2-9 11-8-6 2-5 9Z" fill={AVATAR.hair} />
              {/* หูฟัง */}
              <path d="M20 44C18 -1 82 -1 80 44" fill="none" stroke={AVATAR.hoodieHi} strokeWidth="4.5" />
              <rect x="13" y="39" width="12" height="20" rx="6" fill={AVATAR.hoodie} stroke="currentColor" strokeWidth="2.2" />
              <rect x="75" y="39" width="12" height="20" rx="6" fill={AVATAR.hoodie} stroke="currentColor" strokeWidth="2.2" />
              {/* ตา */}
              <g className="hkd-eyes">
                <ellipse cx="39" cy="52" rx="4.6" ry="5.8" fill={AVATAR.outline} />
                <ellipse cx="61" cy="52" rx="4.6" ry="5.8" fill={AVATAR.outline} />
                <g fill={AVATAR.shoe}>
                  <circle cx="40.8" cy="49.6" r="2" /><circle cx="62.8" cy="49.6" r="2" />
                  <circle cx="37.4" cy="54.6" r=".9" /><circle cx="59.4" cy="54.6" r=".9" />
                </g>
              </g>
              <path className="hkd-wow" d="M35 48l8 4-8 4M65 48l-8 4 8 4" fill="none" stroke={AVATAR.outline} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              {/* แว่น */}
              <g fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="39" cy="52" r="9.5" /><circle cx="61" cy="52" r="9.5" />
                <path d="M48.5 51q1.500-2 3 0" />
              </g>
              <ellipse cx="30" cy="61" rx="4" ry="2.4" fill={AVATAR.blush} opacity=".75" />
              <ellipse cx="70" cy="61" rx="4" ry="2.4" fill={AVATAR.blush} opacity=".75" />
              <path d="M45.5 62q2.200 3 4.500 0 2.300 3 4.500 0" fill="none" stroke={AVATAR.outline} strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <g fill="currentColor">
              <rect className="hkd-bit" x="6" y="78" width="5" height="5" rx="1" />
              <rect className="hkd-bit" x="91" y="84" width="4" height="4" rx="1" style={{ animationDelay: ".9s" }} />
              <rect className="hkd-bit" x="9" y="30" width="3.5" height="3.5" rx="1" style={{ animationDelay: "1.7s" }} />
            </g>
          </svg>
        </button>
      </div>
    </>,
    document.body,
  );
}