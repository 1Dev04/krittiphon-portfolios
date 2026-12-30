import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { MOON } from "../components/themeContext";

/**
 * HackerPhoto — รูปโปรไฟล์ที่ประกอบขึ้นจากโค้ด (ธีมตาม themeContext)
 *
 *  1. โหลด/กลับมา: ตัวอักษรไหลลงมา decode เป็นใบหน้าก่อน (ยังไม่มีกรอบ)
 *  2. รูปเสร็จ: กรอบ + แสงเรืองวาบขึ้น แล้วหรี่ลงเป็นแสงปกติ
 *  3. เมาส์ = เลนส์สแกนหน้า, โค้ดรอบเลนส์ถูกดันด้วยฟิสิกส์ / ไม่มีเมาส์ = เลนส์ลอยเอง
 *  4. คลิก = ตัวอักษรระเบิดกระเด็น กรอบจาง หายไป → รอ `returnAfter` วินาที → กลับมา decode ใหม่
 *
 * ── ธีม ──
 * ใช้ MOON จาก themeContext: ถ้าไม่ได้ใส่โทเคน hk* ก็คำนวณจาก pfAccent / pfGlow / pfGlassBorder ให้
 * อยากปรับแต่ง ให้เพิ่มคีย์เหล่านี้ใน MOON (ใส่เฉพาะที่อยากเปลี่ยนได้):
 *   hkAccent  สีหลัก (ตัวอักษร, เลนส์, กรอบ)      hkHi     สีไฮไลต์ขอบเลนส์
 *   hkBg      พื้นหลังในกรอบ                       hkMix    0–1 สัดส่วนสีจริงของรูปที่ปนในตัวอักษร
 *   hkFrame   สีเส้นกรอบ                           hkGlow   แสงเรืองปกติ
 *   hkFlash   แสงวาบตอนกรอบปรากฏ                   hkHudBg  พื้นป้าย HUD
 *   hkCols    จำนวนคอลัมน์ตัวอักษร (น้อย = ตัวใหญ่)   hkLens   ขนาดเลนส์ (สัดส่วนของกรอบ)
 */

export interface HackerTheme {
  hkAccent: string; hkHi: string; hkBg: string; hkMix: number;
  hkFrame: string; hkGlow: string; hkFlash: string; hkHudBg: string;
  hkCols: number; hkLens: number;
}

function useHackerTheme(): HackerTheme {
  const base: HackerTheme = {
    hkAccent: MOON.pfAccent,
    hkHi: "#d8ffe8",
    hkBg: "#010603",
    hkMix: 0.16,
    hkFrame: MOON.pfGlassBorder,
    hkGlow: MOON.pfGlow,
    hkFlash: "rgba(46,219,103,.8)",
    hkHudBg: "rgba(2,8,5,.62)",
    hkCols: 44,
    hkLens: 0.27,
  };
  return { ...base, ...(MOON as unknown as Partial<HackerTheme>) };
}

const SETS = [" ", ".,`", ":;'", "i1l|", "/\\<>", "{}[]()", "#$%?", "0869&", "@MW8"];
const RAND = "01{}<>/;=+*#$%&アイウエオカキクケコ";
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HackerPhoto({
  src, alt, returnAfter = 20, autoHide = 0,
}: {
  src: string; alt: string;
  /** กี่วินาทีหลังหายไปแล้วจะกลับมา (ค่าเริ่มต้น 20) */
  returnAfter?: number;
  /** ถ้ากำหนด (วินาที) กรอบจะสลายหายเองเมื่อครบเวลา โดยไม่ต้องรอคลิก (0 = รอคลิกอย่างเดียว) */
  autoHide?: number;
}) {
  const hk = useHackerTheme();
  const hkRef = useRef(hk);
  hkRef.current = hk; // เปลี่ยนธีมแล้ว canvas อ่านค่าใหม่เองโดยไม่ต้องรีสตาร์ต

  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const [fail, setFail] = useState(false);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const b = box.current, im = img.current, c = cvs.current;
    if (!b || !im || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const still = reduced();
    const norm = document.createElement("canvas").getContext("2d")!;

    // ถ้าหน้ายังมี <div className="pf-fi"> ห่ออยู่ ให้กรอบของมันหาย/ปรากฏพร้อมกัน
    const wrap = b.parentElement && b.parentElement.classList.contains("pf-fi") ? b.parentElement : null;
    const wrapFade = () => { if (wrap) { wrap.style.transition = "border-color .6s, box-shadow .6s"; wrap.style.borderColor = "transparent"; wrap.style.boxShadow = "none"; } };
    const wrapReset = () => { if (wrap) { wrap.style.visibility = ""; wrap.style.borderColor = ""; wrap.style.boxShadow = ""; } };
    wrapFade();

    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, cw = 7, ch = 9;
    let lum = new Float32Array(0), lvl = new Uint8Array(0);
    let cr = new Uint8Array(0), cg = new Uint8Array(0), cb = new Uint8Array(0);
    let tIn = new Float32Array(0);
    let ox = new Float32Array(0), oy = new Float32Array(0), vx = new Float32Array(0), vy = new Float32Array(0);
    let glyph: string[] = [], col: string[] = [];
    let acc = [46, 219, 103], dim = "rgba(46,219,103,.35)", mix = 0.28, themeKey = "";

    let mx = 0, my = 0, hover = false;
    let lx = 0, ly = 0, lr = 0;
    let waves: { x: number; y: number; r: number }[] = [];
    let glitchUntil = 0, frame = 0, prev = 0, lastStatus = "";
    let raf = 0, running = false;
    let t0 = performance.now();
    let phase: "on" | "dying" | "off" = "on";
    let dieT = 0, dieX = 0, dieY = 0, timer = 0;

    /* ── สีจากธีม ── */
    const paintColors = () => {
      for (let i = 0; i < lum.length; i++) {
        const l = lum[i];
        const inten = 0.2 + 0.8 * l;
        const w = Math.max(0, (l - 0.68) / 0.32) * 0.65; // ส่วนสว่างให้ออกขาว
        let r = (acc[0] * (1 - mix) + cr[i] * mix) * inten;
        let g = (acc[1] * (1 - mix) + cg[i] * mix) * inten;
        let bl = (acc[2] * (1 - mix) + cb[i] * mix) * inten;
        r += (255 - r) * w; g += (255 - g) * w; bl += (255 - bl) * w;
        col[i] = `rgb(${r | 0},${g | 0},${bl | 0})`;
      }
    };

    const readTheme = () => {
      const t = hkRef.current;
      const key = `${t.hkAccent}|${t.hkMix}`;
      if (key === themeKey) return;
      themeKey = key;
      norm.fillStyle = "#2edb67";
      norm.fillStyle = t.hkAccent; // รองรับ hex / rgb() / rgba()
      const s = String(norm.fillStyle);
      if (s[0] === "#") acc = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
      else { const m = s.match(/[\d.]+/g); if (m) acc = [+m[0], +m[1], +m[2]]; }
      mix = Math.min(1, Math.max(0, t.hkMix));
      dim = `rgba(${acc[0]},${acc[1]},${acc[2]},.35)`;
      if (lum.length) paintColors();
    };

    /* ── แปลงรูปเป็นตารางตัวอักษร ── */
    const build = (): boolean => {
      W = b.clientWidth; H = b.clientHeight;
      if (!W || !H) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = W * dpr; c.height = H * dpr;
      cw = Math.max(5, Math.round(W / Math.max(10, hkRef.current.hkCols))); ch = Math.round(cw * 1.3);
      cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
      const n = cols * rows;

      const off = document.createElement("canvas");
      off.width = cols; off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.drawImage(im, 0, 0, cols, rows);
      let d: Uint8ClampedArray;
      try { d = o.getImageData(0, 0, cols, rows).data; } catch { setFail(true); return false; }

      lum = new Float32Array(n); lvl = new Uint8Array(n); tIn = new Float32Array(n);
      cr = new Uint8Array(n); cg = new Uint8Array(n); cb = new Uint8Array(n);
      ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
      glyph = new Array(n); col = new Array(n);
      for (let i = 0; i < n; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], bl = d[i * 4 + 2];
        let l = (0.2126 * r + 0.7152 * g + 0.0722 * bl) / 255;
        l = Math.min(1, Math.max(0, (l - 0.5) * 1.55 + 0.5));
        lum[i] = l; cr[i] = r; cg[i] = g; cb[i] = bl;
        lvl[i] = Math.min(8, (l * 9) | 0);
        const set = SETS[lvl[i]];
        glyph[i] = set[(Math.random() * set.length) | 0];
        tIn[i] = ((i / cols | 0) / rows) * 0.66 + Math.random() * 0.34;
      }
      if (!lr) { lx = W / 2; ly = H * 0.4; }
      themeKey = ""; readTheme(); // ลงสีใหม่ตามธีม
      return true;
    };

    /* ── วาดทุกเฟรม ── */
    const draw = (now: number) => {
      if (running) raf = requestAnimationFrame(draw);
      const T = hkRef.current;
      const t = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - (prev || now)) / 1000); prev = now;
      const p = still ? 1 : Math.min(1, t / 2.6);
      const dk = phase === "dying" ? Math.min(1, (now - dieT) / 900) : 0; // 0→1 ตอนสลาย
      if (dk >= 1) { hide(); return; }
      if (autoHide > 0 && phase === "on" && p >= 1 && t > autoHide) dismiss(lx, ly);
      frame++;
      if (frame % 20 === 0) readTheme();

      // เป้าหมายของเลนส์
      const base = Math.min(W, H);
      let tx: number, ty: number, tr: number;
      if (phase !== "on") { tx = lx; ty = ly; tr = 0; }
      else if (hover) { tx = mx; ty = my; tr = base * T.hkLens; }
      else if (still) { tx = W / 2; ty = H * 0.4; tr = base * T.hkLens * 0.8; }
      else {
        const a = t * 0.75;
        tx = W / 2 + Math.sin(a) * W * 0.27; ty = H * 0.42 + Math.sin(a * 1.7 + 1) * H * 0.24;
        tr = p < 1 ? 0 : base * T.hkLens * 0.78;
      }
      lx += (tx - lx) * 0.16; ly += (ty - ly) * 0.16; lr += (tr - lr) * 0.1;

      for (const w of waves) w.r += 300 * dt;
      waves = waves.filter(w => w.r < base * 1.4);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1 - dk; // จางหายตอนสลาย
      ctx.fillStyle = T.hkBg;
      ctx.fillRect(0, 0, W, H);
      ctx.font = `600 ${ch}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "top";

      let last = "";
      const lensOn = lr > 2, push = lr * 1.6;
      for (let i = 0; i < lum.length; i++) {
        const bx = (i % cols) * cw + cw / 2, by = ((i / cols) | 0) * ch;
        const ti = tIn[i];
        const X = bx + ox[i], Y = by + oy[i];

        // ฟิสิกส์: เลนส์ดันโค้ดออก + คลื่นกระแทก + สปริงดีดกลับ
        const dx = X - lx, dy = Y - ly, d = Math.hypot(dx, dy) || 1;
        if (lensOn && d < push) { const f = 1 - d / push; const k = f * f * 2.2; vx[i] += (dx / d) * k; vy[i] += (dy / d) * k; }
        for (let k = 0; k < waves.length; k++) {
          const w = waves[k], wx = X - w.x, wy = Y - w.y, wd = Math.hypot(wx, wy) || 1, e = Math.abs(wd - w.r);
          if (e < 18) { const f = (1 - e / 18) * 3.4; vx[i] += (wx / wd) * f; vy[i] += (wy / wd) * f; }
        }
        if (dk > 0) { // สลายตัว: กระเด็นออกจากจุดที่คลิก ไม่ดีดกลับ
          const ex = X - dieX, ey = Y - dieY, ed = Math.hypot(ex, ey) || 1;
          vx[i] += (ex / ed) * 0.9 + (Math.random() - 0.5) * 0.5;
          vy[i] += (ey / ed) * 0.9 + (Math.random() - 0.5) * 0.5 - 0.1;
          vx[i] *= 0.95; vy[i] *= 0.95;
        } else {
          vx[i] += -ox[i] * 0.09; vy[i] += -oy[i] * 0.09;
          vx[i] *= 0.82; vy[i] *= 0.82;
        }
        ox[i] += vx[i]; oy[i] += vy[i];

        if (lensOn && d < lr - 1) continue; // ในเลนส์ = รูปจริง

        let ch_: string, color: string;
        if (p < ti) { // ยังไม่ decode: ตัวอักษรสุ่มไหล
          if (Math.random() < 0.45) continue;
          ch_ = RAND[(Math.random() * RAND.length) | 0]; color = dim;
        } else {
          if (lvl[i] === 0) continue;
          if (Math.random() < 0.004) { const s = SETS[lvl[i]]; glyph[i] = s[(Math.random() * s.length) | 0]; }
          ch_ = glyph[i]; color = col[i];
          if (!still && p - ti < 0.05) color = "#ffffff";                     // วาบขาวตอน decode เสร็จ
          else if (lensOn && Math.abs(d - lr) < 9) color = T.hkHi;            // ขอบเลนส์เรืองแสง
          else if (!still && p < 1 && Math.abs(((i / cols) | 0) / rows - p) < 0.015) color = "#ffffff"; // แถบสแกน
        }
        if (color !== last) { ctx.fillStyle = color; last = color; }
        ctx.fillText(ch_, X, Y);
      }

      // คลื่นกระแทก (เส้นวง)
      for (const w of waves) {
        ctx.strokeStyle = `rgba(${acc[0]},${acc[1]},${acc[2]},${Math.max(0, 0.7 - w.r / (base * 1.4))})`;
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 6.2832); ctx.stroke();
      }

      // เลนส์
      if (lensOn) {
        ctx.save();
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 6.2832); ctx.clip();
        ctx.translate(lx, ly); ctx.scale(1.12, 1.12); ctx.translate(-lx, -ly);
        ctx.drawImage(im, 0, 0, W, H);
        if (frame < glitchUntil || Math.random() < 0.012) { // glitch ฉีกภาพเป็นแถบ
          const sh = 10 + Math.random() * 26, sy = ly - lr + Math.random() * (lr * 2 - sh), off = (Math.random() - 0.5) * 24;
          const nw = im.naturalWidth, nh = im.naturalHeight;
          ctx.drawImage(im, 0, (sy / H) * nh, nw, (sh / H) * nh, off, sy, W, sh);
          ctx.globalAlpha = 0.35; ctx.fillStyle = `rgb(${acc[0]},${acc[1]},${acc[2]})`;
          ctx.fillRect(lx - lr, sy, lr * 2, sh); ctx.globalAlpha = 1;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "rgba(0,0,0,.16)";
        for (let y = ly - lr; y < ly + lr; y += 3) ctx.fillRect(lx - lr, y, lr * 2, 1);
        ctx.restore();

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const A = `rgb(${acc[0]},${acc[1]},${acc[2]})`;
        ctx.strokeStyle = A; ctx.lineWidth = 2; ctx.shadowColor = A; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 6.2832); ctx.stroke();
        ctx.lineWidth = 1.2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 34;
        ctx.beginPath(); ctx.arc(lx, ly, lr + 9, 0, 6.2832); ctx.stroke();
        ctx.setLineDash([]); ctx.shadowBlur = 0;
        for (let k = 0; k < 4; k++) { // ติ๊กกากบาท 4 ทิศ
          const a = k * 1.5708 + t * 0.6, ca = Math.cos(a), sa = Math.sin(a);
          ctx.beginPath(); ctx.moveTo(lx + ca * (lr + 14), ly + sa * (lr + 14)); ctx.lineTo(lx + ca * (lr + 24), ly + sa * (lr + 24)); ctx.stroke();
        }
        // ป้าย HUD ลากเส้นจากเลนส์
        const right = lx < W * 0.55, sx = lx + (right ? 1 : -1) * lr * 0.72, sy2 = ly - lr * 0.72;
        const ex = sx + (right ? 1 : -1) * 18, ey = sy2 - 16, tl = 74 * (right ? 1 : -1);
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, sy2); ctx.lineTo(ex, ey); ctx.lineTo(ex + tl, ey); ctx.stroke();
        ctx.font = "600 9.5px ui-monospace, Menlo, Consolas, monospace";
        ctx.textAlign = right ? "left" : "right"; ctx.textBaseline = "bottom"; ctx.fillStyle = A;
        ctx.fillText("FACE_LOCK", ex + (right ? 3 : -3), ey - 2);
        ctx.textBaseline = "top"; ctx.globalAlpha = 0.8;
        ctx.fillText(`${lx | 0},${ly | 0}  ${(97 + ((t * 7) % 3)).toFixed(1)}%`, ex + (right ? 3 : -3), ey + 2);
        ctx.globalAlpha = 1;
      }

      // สถานะบน HUD + กรอบปรากฏเมื่อ decode เสร็จ
      const s = phase === "dying" ? "DISCONNECTING…" : p < 1 ? `DECODING ${(p * 100) | 0}%` : "IDENTITY VERIFIED";
      if (s !== lastStatus) {
        lastStatus = s;
        if (status.current) status.current.textContent = s;
        const done = s === "IDENTITY VERIFIED";
        b.classList.toggle("ready", done);
        if (done) wrapReset(); else wrapFade();
      }
      if (still) stop();
    };

    const start = () => { if (running || !lum.length || phase === "off") return; running = true; prev = 0; raf = requestAnimationFrame(draw); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    /* ── วงจร: แสดง → คลิก → สลาย → หาย → รอ → กลับมา decode ใหม่ ── */
    const hide = () => {
      phase = "off"; stop();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
      setOff(true);
      b.classList.remove("ready"); b.style.visibility = "hidden"; if (wrap) wrap.style.visibility = "hidden"; // ซ่อนทั้งกล่อง รวมกรอบ/เงา
      clearTimeout(timer);
      timer = window.setTimeout(show, returnAfter * 1000);
    };
    const show = () => {
      clearTimeout(timer);
      b.style.visibility = ""; wrapReset(); wrapFade(); b.classList.remove("dying", "ready");
      phase = "on"; t0 = performance.now(); lr = 0; waves = []; hover = false; glitchUntil = 0; lastStatus = "";
      ox.fill(0); oy.fill(0); vx.fill(0); vy.fill(0);
      setOff(false);
      if (still) draw(performance.now()); else start();
    };
    const dismiss = (x: number, y: number) => {
      if (phase !== "on") return;
      if (still) { hide(); return; }
      b.classList.add("dying"); wrapFade();
      phase = "dying"; dieT = performance.now(); dieX = x; dieY = y;
      glitchUntil = frame + 30; waves.push({ x, y, r: 0 });
    };

    /* ── อินพุต ── */
    const pos = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      mx = (e.clientX - r.left) * (W / r.width); my = (e.clientY - r.top) * (H / r.height);
    };
    const onMove = (e: PointerEvent) => {
      if (phase !== "on") return;
      hover = true; pos(e);
      if (!still) {
        const rx = (0.5 - my / H) * 10, ry = (mx / W - 0.5) * 10;
        b.style.transition = "transform .08s linear, box-shadow .6s, border-color .6s";
        b.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
      }
    };
    const onLeave = () => { hover = false; b.style.transition = "transform .5s ease, box-shadow .6s, border-color .6s"; b.style.transform = ""; };
    const onDown = (e: PointerEvent) => { if (phase !== "on") return; pos(e); dismiss(mx, my); onLeave(); };
    const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") onLeave(); };
    b.addEventListener("pointermove", onMove);
    b.addEventListener("pointerenter", onMove);
    b.addEventListener("pointerleave", onLeave);
    b.addEventListener("pointerdown", onDown);
    b.addEventListener("pointerup", onUp);

    /* ── เริ่มงาน ── */
    const init = () => { if (build()) { if (still) draw(performance.now()); else start(); } };
    if (im.complete && im.naturalWidth) init(); else im.addEventListener("load", init, { once: true });
    im.addEventListener("error", () => setFail(true), { once: true });

    const ro = new ResizeObserver(() => { if (im.naturalWidth && build() && still && phase === "on") draw(performance.now()); });
    ro.observe(b);
    const io = new IntersectionObserver(([e]) => { if (still) return; if (e.isIntersecting) start(); else stop(); }, { threshold: 0.05 });
    io.observe(b);

    return () => {
      stop(); clearTimeout(timer); wrapReset(); ro.disconnect(); io.disconnect();
      b.removeEventListener("pointermove", onMove); b.removeEventListener("pointerenter", onMove);
      b.removeEventListener("pointerleave", onLeave); b.removeEventListener("pointerdown", onDown);
      b.removeEventListener("pointerup", onUp);
    };
  }, [src, returnAfter, autoHide]);

  const vars = {
    "--hk-ac": hk.hkAccent, "--hk-frame": hk.hkFrame, "--hk-glow": hk.hkGlow,
    "--hk-flash": hk.hkFlash, "--hk-hudbg": hk.hkHudBg,
  } as CSSProperties;

  return (
    <>
      <style>{`
        .hk { transition:box-shadow .6s, border-color .6s; cursor:crosshair; touch-action:pan-y; will-change:transform; user-select:none; -webkit-user-select:none; }
        .hk .pf-photo { opacity:0; }
        .hk.fail .pf-photo { opacity:1; }
        .hk-cv { position:absolute; inset:0; width:100%; height:100%; display:block; }
        .hk.fail .hk-cv { display:none; }

        /* กรอบ: ซ่อนระหว่างสร้างรูป → วาบขึ้นเมื่อ decode เสร็จ */
        .hk:not(.ready) { border-color:transparent; box-shadow:none; }
        .hk:not(.ready) .hk-c { opacity:0; }
        .hk.fail { border-color:var(--hk-frame); box-shadow:0 0 34px var(--hk-glow), 0 20px 50px rgba(0,0,0,.45); }
        .hk.ready { cursor:pointer; border-color:var(--hk-frame); box-shadow:0 0 34px var(--hk-glow), 0 20px 50px rgba(0,0,0,.45); animation:hkFrame 1.1s ease-out; }
        .hk.off, .hk.dying { cursor:default; box-shadow:none; border-color:transparent; }
        .hk.off .hk-c, .hk.off .hk-hud, .hk.dying .hk-c, .hk.dying .hk-hud { opacity:0; }
        @keyframes hkFrame {
          0%   { border-color:transparent; box-shadow:0 0 0 rgba(0,0,0,0); }
          35%  { border-color:var(--hk-ac); box-shadow:0 0 70px var(--hk-flash), 0 0 22px var(--hk-ac); }
          100% { border-color:var(--hk-frame); box-shadow:0 0 34px var(--hk-glow), 0 20px 50px rgba(0,0,0,.45); }
        }

        .hk-c { position:absolute; width:16px; height:16px; border:2px solid var(--hk-ac); pointer-events:none; opacity:.9; transition:opacity .5s; }
        .hk-c.a { top:8px; left:8px; border-right:0; border-bottom:0; }
        .hk-c.b { top:8px; right:8px; border-left:0; border-bottom:0; }
        .hk-c.c { bottom:8px; left:8px; border-right:0; border-top:0; }
        .hk-c.d { bottom:8px; right:8px; border-left:0; border-top:0; }
        .hk-hud { position:absolute; top:12px; left:30px; right:30px; display:flex; justify-content:space-between; gap:8px; pointer-events:none;
          font:600 9.5px/1 ui-monospace,Menlo,Consolas,monospace; color:var(--hk-ac); letter-spacing:.05em; transition:opacity .5s; }
        .hk-hud span { padding:3px 7px; border-radius:5px; background:var(--hk-hudbg); text-shadow:0 0 6px var(--hk-ac); white-space:nowrap; }
        .hk-hud i { display:inline-block; width:6px; height:6px; margin-right:6px; border-radius:50%; background:var(--hk-ac); animation:hkP 1.4s ease-in-out infinite; }
        @keyframes hkP { 50% { opacity:.25 } }
        @media (prefers-reduced-motion:reduce) { .hk-hud i, .hk.ready { animation:none; } }
      `}</style>

      <div ref={box} style={vars} className={"pf-fi hk" + (fail ? " fail" : "") + (off ? " off" : "")}>
        <img ref={img} className="pf-photo" src={src} alt={alt} crossOrigin="anonymous" />
        <canvas ref={cvs} className="hk-cv" aria-hidden />
        <i className="hk-c a" aria-hidden /><i className="hk-c b" aria-hidden />
        <i className="hk-c c" aria-hidden /><i className="hk-c d" aria-hidden />
        <div className="hk-hud" aria-hidden>
          <span><i />SYS</span>
          <span ref={status}>DECODING 0%</span>
        </div>
      </div>
    </>
  );
}