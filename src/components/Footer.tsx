import React, { useEffect, useRef, useState } from "react";
import { MOON } from "./themeContext";

interface FooterProps {
  recordCount?: number;
}

const BOTTOM_OFFSET = 24; // px ก่อนถึงท้ายหน้าที่ถือว่า "สุดแล้ว"
const IDLE_DELAY = 3000;
const MouseIcon: React.FC<{ border: string; wheel: string }> = ({ border, wheel }) => (
  <svg width="16" height="26" viewBox="0 0 16 26" fill="none" aria-hidden>
    <rect x="1" y="1" width="14" height="24" rx="7" stroke={border} strokeWidth="1.4" />
    <rect className="scroll-wheel" x="7" y="6" width="2" height="5" rx="1" fill={wheel} />
  </svg>
);

const Footer: React.FC<FooterProps> = ({ recordCount = 0 }) => {
 
  const tk = MOON;
  const [atBottom, setAtBottom] = useState(false);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const startIdleTimer = () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setIdle(true), IDLE_DELAY);
    };

    const check = () => {
      const doc = document.documentElement;
      setAtBottom(window.innerHeight + window.scrollY >= doc.scrollHeight - BOTTOM_OFFSET);
    };

    const onScroll = () => {
      check();
      setIdle(false);
      startIdleTimer();
    }

    check();
    startIdleTimer();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", check);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  const showHint = idle && !atBottom;
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&family=Inter:wght@400;500;600&display=swap');

        @keyframes hintBob   { 0%,100%{transform:translate(-50%,0)} 50%{transform:translate(-50%,5px)} }
        .scroll-wheel { animation: wheelMove 1.8s ease-in-out infinite; }
        .footer-return:hover { opacity: 1 !important; }
        .footer-return:hover .footer-arrow { transform: translateX(-4px); }
        .footer-arrow { display:inline-block; transition: transform .25s ease; }
      `}</style>

      {/* ── SCROLL hint (โผล่เมื่อหยุดเลื่อนครบ 3 วิ และยังไม่ถึงท้ายหน้า) ── */}
      <div
        aria-hidden={!showHint}
        style={{
          position: "fixed",
          bottom: 14, left: "50%",
          transform: "translateX(-50%)",
          zIndex: 8990,
          display: "flex", alignItems: "center", gap: 12,
          pointerEvents: "none",
          opacity: showHint ? 1 : 0,
          transition: showHint ? "opacity .6s ease" : "opacity .2s ease",
        }}
      >
        <span style={{
          width: 28, height: 1.5, borderRadius: 2,
          background: tk.scrollLineLeft,
          boxShadow: tk.scrollLineGlow,
        }} />
        <MouseIcon border={tk.scrollBorder} wheel={tk.scrollWheel} />
        <span style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 13, fontWeight: 500,
          letterSpacing: "0.02em",
          color: tk.scrollColor,
          whiteSpace: "nowrap",
        }}>
          Scroll Down
        </span>
        <span style={{
          width: 28, height: 1.5, borderRadius: 2,
          background: tk.scrollLine,
          boxShadow: tk.scrollLineGlow,
        }} />
      </div>

      {/* ── FOOTER (ซ่อนไว้ แล้วเลื่อนขึ้นมาตอนท้ายสุด) ── */}
      <div
        aria-hidden={!atBottom}
        style={{
          position: "fixed",
          bottom: 0, left: 0, right: 0,
          zIndex: 9000,
          borderTop: `1px solid ${tk.footerBorder}`,
          background: tk.footerBg,
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          padding: "14px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: atBottom ? "translateY(0)" : "translateY(100%)",
          opacity: atBottom ? 1 : 0,
          pointerEvents: atBottom ? "auto" : "none",
          transition: "transform .5s cubic-bezier(.22,.68,0,1.1), opacity .4s ease, background .4s ease, border-color .4s ease",
        }}
      >
        {/* top shimmer line */}
        <div style={{
          position: "absolute", top: 0, left: "6%", right: "6%", height: 1,
          background: tk.footerLine, pointerEvents: "none",
        }} />

        {/* RETURN */}
        <button
          className="footer-return"
          tabIndex={atBottom ? 0 : -1}
          onClick={() => {
            document.getElementById("profile")?.scrollIntoView({ behavior: "smooth" });
            window.history.pushState(null, "", "#profile");
          }}
          style={{
            display: "flex", alignItems: "center", gap: 10,
            color: tk.footerReturn,
            background: "transparent", border: "none", cursor: "pointer",
            fontFamily: "'Cinzel', serif",
            fontSize: 13, fontWeight: 500, letterSpacing: "0.15em",
            opacity: 0.85, padding: 0,
            transition: "opacity .25s ease, color .4s ease",
          }}
        >
          <span className="footer-arrow" style={{ fontSize: 16 }}>←</span>
          RETURN
        </button>

        {/* center dot */}
        <div style={{
          width: 5, height: 5, borderRadius: "50%",
          background: tk.footerDot,
          boxShadow: tk.footerDotGlow,
          transition: "background .4s, box-shadow .4s",
        }} />

        {/* Version / record count */}
        <div style={{
          fontSize: 11, fontWeight: 600,
          color: tk.footerVer,
          fontFamily: "'Inter', monospace",
          letterSpacing: "0.18em", textTransform: "uppercase",
          transition: "color .4s ease",
        }}>
          {recordCount > 0 ? `${recordCount} · ` : ""}V. 4.5.0
        </div>
      </div>
    </>
  );
};

export default Footer;