import { useCallback, useEffect, useLayoutEffect, useState, useRef } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { MOON, NAV_ITEMS, NAV_STYLE } from "../components/themeContext";
import type { NavId } from "../components/themeContext";
import { useLang } from "./useLang";
import NavIcon from "./NavIcon";

const { breakpoint: BREAKPOINT, ease: EASE, duration: D, barHeight: BAR_H } = NAV_STYLE;
const SPY_LINE = 0.45; // เส้นอ้างอิง (สัดส่วนความสูงจอ): section ที่ขอบบนเลยเส้นนี้ = active
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * ทำไมเวอร์ชันนี้ลื่นกว่าเดิม
 *  1. Scroll-spy เลือก section ล่างสุดในหน้าที่เลยเส้นอ้างอิงแล้ว (รองรับ sticky overlap: Q&A → Contact)
 *  2. มี "navigation lock": ตอนกดเมนู → ink pill ย้ายครั้งเดียวทันที ส่วนระหว่างเลื่อนหน้า
 *     ไม่ปรับ active/scrolled/URL ใดๆ (ไม่มี re-render ระหว่างเลื่อน) แล้วค่อยสรุปผลตอนเลื่อนถึง
 *  3. แถบจะเปลี่ยนเป็น pill "หลังเลื่อนถึงแล้ว" ไม่ชนกับตอนเริ่มเลื่อนหน้า
 *  4. เงาแยกเป็นเลเยอร์ที่ crossfade ด้วย opacity (เดิม transition box-shadow ใหญ่ๆ ทุกเฟรม)
 *  5. เอา backdrop-filter ออกจากแถบ/ drawer (พื้นทึบอยู่แล้ว มองไม่ต่าง) + ripple ไม่ผ่าน React state
 */

export default function Navbar() {
  const tk = MOON;
  const [active, setActive] = useState<NavId>("profile");
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<NavId | null>(null);
  const [inkPos, setInkPos] = useState({ left: 0, width: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [pillW, setPillW] = useState(0);
  const [lang, setLang] = useLang();
  const [vw, setVw] = useState(() =>
    typeof window === "undefined" ? 1280 : document.documentElement.clientWidth);

  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const locked = useRef(false);        // true = กำลังเลื่อนหน้าจากการกดเมนู
  const lockTimer = useRef(0);
  const maxTimer = useRef(0);
  const spy = useRef<() => void>(() => { });

  const T = (p: string[], d = ".4s", e: string = NAV_STYLE.springEase) =>
    p.map(x => `${x} ${d} ${e}`).join(", ");

  /* ── resize ── */
  useEffect(() => {
    const fn = () => {
      setIsMobile(window.innerWidth < BREAKPOINT);
      setVw(document.documentElement.clientWidth);
    };
    fn(); window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  useEffect(() => { if (!isMobile) setMenuOpen(false); }, [isMobile]);

  /* ── วัดความกว้างเมนูจริง เพื่อให้ pill หดพอดี (width:auto ทำแอนิเมชันไม่ได้) ── */
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu || isMobile) return;
    const measure = () => setPillW(Math.ceil(menu.offsetWidth) + 64 + 3); // padding 32×2 + border 1.5×2
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(menu);
    return () => ro.disconnect();
  }, [isMobile]);

  /* ── scrolled (มี hysteresis กันสั่นตรงขอบ) — อ่านแค่ scrollY ไม่แตะ layout ── */
  const updateScrolled = useCallback(() => {
    const y = window.scrollY;
    setScrolled(prev => (prev ? y > 8 : y > 40));
  }, []);

  const unlock = useCallback(() => {
    locked.current = false;
    clearTimeout(lockTimer.current);
    clearTimeout(maxTimer.current);
    updateScrolled(); // สรุปผล: แถบเปลี่ยนรูปหลังเลื่อนถึงแล้ว
    spy.current();    // ตรวจอีกรอบ เผื่อผู้ใช้เลื่อนแทรกระหว่างทาง
  }, [updateScrolled]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (locked.current) { // ระหว่างเลื่อนหน้าจากการกดเมนู: แค่ต่ออายุ lock ไม่ทำอย่างอื่น
        clearTimeout(lockTimer.current);
        lockTimer.current = window.setTimeout(unlock, 160);
        return;
      }
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; updateScrolled(); });
    };
    updateScrolled();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [unlock, updateScrolled]);

  /* ── ไปยัง section ── */
  const goTo = useCallback((id: NavId, push: boolean) => {
    setActive(id);
    if (push) window.history.pushState(null, "", `#${id}`);
    const el = document.getElementById(id);
    if (!el) return;
    locked.current = true;
    clearTimeout(lockTimer.current); clearTimeout(maxTimer.current);
    lockTimer.current = window.setTimeout(unlock, 300);  // กรณีอยู่ที่เดิมแล้ว ไม่มี scroll event
    maxTimer.current = window.setTimeout(unlock, 2500);  // กันค้าง
    // เริ่มเลื่อนในเฟรมถัดไป ให้ ink pill เริ่มขยับก่อน 1 เฟรม
    // section ที่เป็น sticky (Q&A) อาจค้างอยู่บนจอแล้ว scrollIntoView จะไม่ขยับ จึงเลื่อนไปที่กล่องแม่แทน
    const target = getComputedStyle(el).position === "sticky" ? el.parentElement ?? el : el;
    requestAnimationFrame(() => target.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }));
  }, [unlock]);

  /* ── hash เริ่มต้น / popstate ── */
  useEffect(() => {
    const h = window.location.hash.replace("#", "") as NavId;
    if (h && NAV_ITEMS.some(n => n.id === h)) setActive(h);
  }, []);

  useEffect(() => {
    const fn = () => {
      const h = window.location.hash.replace("#", "") as NavId;
      if (h && NAV_ITEMS.some(n => n.id === h)) goTo(h, false);
    };
    window.addEventListener("popstate", fn);
    return () => window.removeEventListener("popstate", fn);
  }, [goTo]);

  /* ── scroll-spy ── */
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      if (locked.current) return; // ระหว่างเลื่อนจากการกดเมนู ไม่เปลี่ยน active
      const line = window.innerHeight * SPY_LINE;
      let found: HTMLElement | null = null;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id); // หาใหม่ทุกครั้ง เผื่อ section โหลดทีหลัง
        if (!el || el.getBoundingClientRect().top > line) continue;
        if (!found || found.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) found = el;
      }
      if (found) setActive(found.id as NavId);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    spy.current = onScroll;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /* ── อัปเดต URL hash ตามการเลื่อนปกติ (ไม่ทำระหว่างเลื่อนจากการกดเมนู) ── */
  useEffect(() => {
    if (locked.current) return;
    const h = `#${active}`;
    if (window.location.hash !== h) window.history.replaceState(null, "", h);
  }, [active]);

  /* ── ink pill: อ่านจาก offsetLeft/offsetWidth (ไม่ขึ้นกับ scrolled จึงไม่วัดซ้ำตอนแถบกำลัง morph) ── */
  useLayoutEffect(() => {
    if (isMobile) return;
    const el = itemRefs.current[active];
    if (!el) return;
    const left = el.offsetLeft, width = el.offsetWidth;
    setInkPos(p => (p.left === left && p.width === width ? p : { left, width }));
  }, [active, isMobile, pillW, lang]);

  /* ── ripple: สร้างตรงๆ บน DOM ไม่ผ่าน React state (ไม่ re-render ตอนกด) ── */
  const fireRipple = (e: ReactMouseEvent<HTMLAnchorElement>, color: string) => {
    const a = e.currentTarget, r = a.getBoundingClientRect();
    const s = document.createElement("span");
    s.style.cssText =
      `position:absolute;left:${e.clientX - r.left - 14}px;top:${e.clientY - r.top - 14}px;` +
      `width:28px;height:28px;border-radius:50%;pointer-events:none;background:${tk.rippleBg(color)}`;
    a.appendChild(s);
    if (typeof s.animate === "function") {
      const an = s.animate(
        [{ transform: "scale(0)", opacity: 0.7 }, { transform: "scale(6)", opacity: 0 }],
        { duration: 600, easing: "ease-out" },
      );
      an.onfinish = () => s.remove();
    } else window.setTimeout(() => s.remove(), 600);
  };

  const handleNavClick = (item: (typeof NAV_ITEMS)[number], e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    fireRipple(e, tk.itemColor(item));
    setMenuOpen(false);
    goTo(item.id, true);
  };

  const activeItem = NAV_ITEMS.find(n => n.id === active)!;
  const activeColor = tk.itemColor(activeItem);

  /* ── รูปทรงแถบ ── */
  const pill = scrolled && !isMobile;
  const barH = isMobile ? BAR_H.mobile : scrolled ? BAR_H.scrolled : BAR_H.top;
  const topPx = pill ? 12 : 0;
  const w = Math.min(pillW || vw, vw - 24);
  const pillSide = Math.max(0, (vw - w) / 2);
  const side = pill ? pillSide : 0; // px ล้วน เพื่อให้ interpolate เนียน

  const wrapStyle: React.CSSProperties = {
    position: "fixed", top: 0, left: 0, right: 0,
    zIndex: 9000, pointerEvents: "none",
  };

  const bgStyle: React.CSSProperties = {
    position: "absolute", top: topPx, left: side, right: side, height: barH,
    borderRadius: pill ? 999 : 0,
    background: scrolled ? tk.barBgScroll : tk.barBg,
    borderStyle: "solid", borderWidth: 1.5,
    borderColor: pill ? tk.pillBorder(activeColor) : `transparent transparent ${tk.borderBottom} transparent`,
    transition: [
      `top ${D} ${EASE}`, `left ${D} ${EASE}`, `right ${D} ${EASE}`,
      `height ${D} ${EASE}`, `border-radius ${D} ${EASE}`,
      `background .4s ease`, `border-color .4s ease`,
    ].join(", "),
    contain: "layout style", // แยกการคำนวณของแถบ ไม่ลามไปทั้งหน้า
  };

  const contentStyle: React.CSSProperties = {
    position: "absolute", top: topPx, left: 0, right: 0, height: barH,
    display: "flex", alignItems: "center",
    justifyContent: isMobile ? "space-between" : "center",
    padding: isMobile ? "0 20px" : 0,
    pointerEvents: "none",
    transition: `top ${D} ${EASE}, height ${D} ${EASE}`,
  };

  // เงา 2 เลเยอร์ (แบน / pill) crossfade ด้วย opacity — วาดครั้งเดียว ไม่ต้อง transition box-shadow ใหญ่ๆ
  const shadowFlat: React.CSSProperties = {
    position: "absolute", top: 0, left: 0, right: 0, height: isMobile ? BAR_H.mobile : BAR_H.top,
    boxShadow: tk.shadow, opacity: pill ? 0 : 1, transition: "opacity .4s ease",
  };
  const shadowPill: React.CSSProperties = {
    position: "absolute", top: 12, left: pillSide, right: pillSide, height: BAR_H.scrolled,
    borderRadius: 999, boxShadow: tk.shadowScroll, opacity: pill ? 1 : 0, transition: "opacity .4s ease",
  };

  const langSwitch = (
    <div role="group" aria-label="Language" style={{
      display: "inline-flex", padding: 2, borderRadius: 999, flexShrink: 0,
      background: tk.toggleBg, border: `1px solid ${tk.toggleBorder}`,
    }}>
      {(["en", "th"] as const).map(l => (
        <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} style={{
          border: 0, borderRadius: 999, padding: "4px 11px", cursor: "pointer",
          fontFamily: NAV_STYLE.font, fontSize: 10.5, fontWeight: 700,
          background: lang === l ? tk.pfAccent : "transparent",
          color: lang === l ? tk.pfAccentText : tk.textNormal,
          transition: "background .25s, color .25s",
        }}>{l.toUpperCase()}</button>
      ))}
    </div>
  );

  return (
    <>
      <style>{NAV_STYLE.css}</style>

      <div style={wrapStyle}>

        {/* ═══ เงา (ใต้พื้นหลัง) ═══ */}
        <div aria-hidden style={shadowFlat} />
        <div aria-hidden style={shadowPill} />

        {/* ═══ ชั้นพื้นหลัง: ตัวเดียวที่หด/ขยาย ═══ */}
        <div className="nav-bg" aria-hidden style={bgStyle}>
          {/* shimmer top (เฉพาะตอนเป็น pill — ไม่วิ่งทิ้งไว้ตอนไม่ได้แสดง) */}
          <div style={{
            position: "absolute", top: 0, left: "8%", right: "8%", height: 1.5,
            borderRadius: 1, pointerEvents: "none",
            backgroundImage: tk.topShimmer(activeColor),
            backgroundSize: "200% 100%",
            animation: pill ? "shimmer 4s linear infinite" : "none",
            opacity: pill ? 1 : 0, transition: "opacity .4s ease",
          }} />
          {/* bottom rule */}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0, height: 1.5, pointerEvents: "none",
            background: tk.bottomRule(activeColor),
            opacity: pill ? 0 : 1, transition: "opacity .4s ease, background .4s",
          }} />
        </div>

        {/* ═══ ชั้นเนื้อหา: อยู่กลางที่เดิม ไม่ถูกบีบ ═══ */}
        <div className="nav-content" style={contentStyle}>

          {/* ═══ MOBILE ═══ */}
          {isMobile && (
            <>
              <span style={{
                fontFamily: NAV_STYLE.font, fontWeight: 700, fontSize: 15,
                letterSpacing: ".14em", color: tk.logoColor, textTransform: "uppercase",
                textShadow: tk.logoGlow(activeColor),
                transition: "color .35s, text-shadow .35s",
              }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <img src="/vite.png" alt="1DEV" style={{ height: 28, width: "auto", display: "block" }} />
                  <i aria-hidden style={{ width: 1, height: 18, background: tk.divider }} />
                  Portfolio
                </span>
              </span>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {langSwitch}
                <button
                  aria-label={menuOpen ? "Close" : "Menu"}
                  onClick={() => setMenuOpen(o => !o)}
                  style={{
                    background: "transparent", border: "none", cursor: "pointer",
                    padding: 6, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: 5.5,
                    width: 40, height: 40, pointerEvents: "auto",
                  }}
                >
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      display: "block",
                      width: i === 1 ? (menuOpen ? 13 : 22) : 22,
                      height: 2.5, borderRadius: 2,
                      background: tk.hamburger,
                      boxShadow: tk.hamburgerGlow(activeColor),
                      transformOrigin: "center",
                      transform:
                        menuOpen && i === 0 ? "translateY(8px) rotate(45deg)" :
                          menuOpen && i === 1 ? "scaleX(0)" :
                            menuOpen && i === 2 ? "translateY(-8px) rotate(-45deg)" : "none",
                      transition: `transform .3s ${NAV_STYLE.springEase}, width .3s`,
                      opacity: i === 1 && !menuOpen ? .38 : 1,
                    }} />
                  ))}
                </button>
              </div>
            </>
          )}

          {/* ═══ DESKTOP ═══ */}
          {!isMobile && (
            <div ref={menuRef} style={{ position: "relative", display: "flex", alignItems: "center", gap: 2, pointerEvents: "auto" }}>

              {/* ink pill: เลื่อนด้วย transform (GPU) + ปรับความกว้าง */}
              <div aria-hidden style={{
                position: "absolute", top: "50%", left: 0, width: inkPos.width, height: 42,
                transform: `translate(${inkPos.left}px, -50%)`, borderRadius: 999,
                background: tk.inkBg,
                border: `1.5px solid ${tk.inkBorder}`,
                boxShadow: tk.inkShadow,
                transition: T(["transform", "width"], ".46s") + ", " + T(["background", "border-color"], ".3s", "ease"),
                pointerEvents: "none", zIndex: 0,
              }} />

              {NAV_ITEMS.map(item => {
                const { id, label, rune } = item;
                const color = tk.itemColor(item);
                const isActive = active === id;
                const isHov = hovered === id;
                return (
                  <a key={id} href={`#${id}`}
                    ref={el => { itemRefs.current[id] = el; }}
                    onMouseEnter={() => setHovered(id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={e => handleNavClick(item, e)}
                    style={{
                      position: "relative", zIndex: 1,
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "10px 18px", borderRadius: 999,
                      textDecoration: "none", overflow: "hidden",
                      userSelect: "none", cursor: "pointer",
                      fontFamily: NAV_STYLE.font,
                      fontSize: "clamp(13px,1.1vw,14.5px)",
                      fontWeight: isActive ? 600 : 500,
                      letterSpacing: ".01em",
                      whiteSpace: "nowrap",
                      color: isActive ? tk.activeText(color) : isHov ? tk.textHover : tk.textNormal,
                      textShadow: isActive ? tk.navTextGlow(color) : "none",
                      transition: "color .25s ease",
                    }}
                  >
                    <span style={{
                      display: "inline-flex", lineHeight: 1,
                      color: isActive ? color : "inherit",
                      opacity: isActive ? 1 : isHov ? .9 : Math.max(tk.runeOpacity, 0.65),
                      transition: "opacity .25s, color .25s",
                    }}><NavIcon name={rune} size={16} /></span>

                    {label}

                    {isActive && (
                      <span style={{
                        width: 5, height: 5, borderRadius: "50%", flexShrink: 0,
                        background: color, boxShadow: tk.dotShadow(color),
                        display: "inline-block",
                        animation: "dotPulse 2.8s ease-in-out infinite",
                      }} />
                    )}
                  </a>
                );
              })}

              <div style={{
                width: 1.5, height: 26, margin: "0 8px",
                background: tk.divider,
                borderRadius: 2, flexShrink: 0,
              }} />

              {langSwitch}
            </div>
          )}
        </div>
      </div>

      {/* ═══ MOBILE DRAWER ═══ */}
      {isMobile && menuOpen && (
        <>
          <div onClick={() => setMenuOpen(false)} style={{
            position: "fixed", inset: 0, zIndex: 8998,
            background: tk.backdropBg,
            animation: "drawerIn .22s ease both",
          }} />
          <div style={{
            position: "fixed", top: BAR_H.mobile, left: 0, right: 0, zIndex: 8999,
            background: tk.drawerBg,
            borderBottom: `1.5px solid ${tk.drawerBorder(activeColor)}`,
            boxShadow: tk.drawerShadow,
            padding: "8px 0 18px",
            animation: `drawerIn .28s ${NAV_STYLE.springEase} both`,
          }}>
            <div style={{
              position: "absolute", top: 0, left: "6%", right: "6%", height: 1.5,
              background: tk.drawerLine(activeColor),
              pointerEvents: "none",
            }} />
            {NAV_ITEMS.map((item, i) => {
              const { id, label, rune } = item;
              const color = tk.itemColor(item);
              const isActive = active === id;
              return (
                <a key={id} href={`#${id}`}
                  onClick={e => handleNavClick(item, e)}
                  style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "15px 24px",
                    textDecoration: "none", userSelect: "none",
                    fontFamily: NAV_STYLE.font,
                    fontSize: 14, fontWeight: isActive ? 600 : 500,
                    color: isActive ? tk.activeText(color) : tk.textNormal,
                    textShadow: isActive ? tk.drawerTextGlow(color) : "none",
                    borderLeft: isActive ? `3px solid ${color}` : "3px solid transparent",
                    background: isActive ? tk.drawerActiveBg(color) : "transparent",
                    transition: "all .22s ease",
                    animation: `drawerIn .28s ${i * 0.04}s ease both`,
                  }}
                >
                  <span style={{
                    width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 15, fontFamily: NAV_STYLE.runeFont,
                    background: isActive ? tk.drawerIconActiveBg(color) : tk.drawerIconBg,
                    border: `1.5px solid ${isActive ? tk.drawerIconActiveBorder(color) : tk.drawerIconBorder}`,
                    color: isActive ? color : tk.textNormal,
                    transition: "all .22s ease",
                  }}><NavIcon name={rune} size={20} /></span>
                  <span style={{ flex: 1 }}>{label}</span>
                  <span style={{
                    display: "inline-flex",
                    color: isActive ? color : tk.textNormal, opacity: isActive ? 1 : .6,
                    transition: "color .22s, opacity .22s",
                  }}><NavIcon name="chevron-right" size={18} /></span>
                </a>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}