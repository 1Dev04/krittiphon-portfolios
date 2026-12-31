import { useEffect, useRef, type ReactNode } from "react";
import { MOON } from "./themeContext";

/**
 * SlideOver — ส่วน `over` เลื่อนขึ้นมาทับส่วน `under` (sticky overlap)
 * under ค้างเมื่อเลื่อนถึงก้นของมัน แล้วค่อยๆ มืดลงตามที่ถูกทับ
 * ห้ามใส่ overflow:hidden ที่ parent ไม่งั้น sticky จะไม่ทำงาน
 */
export default function SlideOver({ id, under, over }: { id?: string; under: ReactNode; over: ReactNode }) {
  const underRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = underRef.current, c = coverRef.current;
    if (!u || !c) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      // under สูงกว่าจอ: ให้ค้างตอนเห็นส่วนล่างสุดพอดี
      u.style.top = `${Math.min(0, vh - u.offsetHeight)}px`;
      // 0 = ยังไม่ทับ, 1 = ทับเต็มจอ
      const p = Math.min(1, Math.max(0, 1 - c.getBoundingClientRect().top / vh));
      u.style.setProperty("--covered", p.toFixed(3));
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const ro = new ResizeObserver(request);
    ro.observe(u);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <div id={id} className="so">
      <style>{`
        .so-under { position:sticky; top:0; z-index:0; }
        .so-under::after { content:""; position:absolute; inset:0; z-index:20; pointer-events:none; background:#010603; opacity:calc(var(--covered, 0) * .75); }
        .so-over { position:relative; z-index:2; border-radius:clamp(22px,3vw,40px) clamp(22px,3vw,40px) 0 0; background:${MOON.awBg};
          box-shadow:0 -2px 18px ${MOON.pfAccent}66, 0 -30px 70px rgba(0,0,0,.65); }
        .so-clip { border-radius:inherit; overflow:clip; }
        .so-line { position:absolute; top:0; left:6%; right:6%; height:2px; z-index:30; pointer-events:none;
          background:linear-gradient(90deg, transparent, ${MOON.pfAccent}, transparent); background-size:50% 100%; background-repeat:no-repeat;
          animation:soSweep 3.2s ease-in-out infinite alternate; }
        @keyframes soSweep { from { background-position:0 0 } to { background-position:100% 0 } }
        @media (prefers-reduced-motion:reduce) { .so-line { animation:none; } }
      `}</style>
      <div ref={underRef} className="so-under" data-sticky>{under}</div>
      <div ref={coverRef} className="so-over" data-cover>
        <i className="so-line" aria-hidden />
        <div className="so-clip">{over}</div>
      </div>
    </div>
  );
}