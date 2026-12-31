import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTheme, SUN, MOON } from "../components/themeContext";
import { useLang } from "../components/useLang";
import ScanReveal from "../components/ScanReveal";
import type { Lang } from "../components/useLang";
import {
  AWARDS, CERTS, MILESTONES, COPY, FILTER_ORDER,
} from "../data/awardsData";
import type { AwardsCopy, Cert, FilterKey } from "../data/awardsData";

/**
 * Awards & Certificates — ธีมและภาษาตามหน้า Profile
 *  • สี/กระจก/แสงเรืองมาจากโทเคน pf* ใน themeContext (SUN / MOON)
 *    อยากปรับเฉพาะหน้านี้: เพิ่ม `awBg` ใน SUN/MOON (พื้นหลังของ section)
 *  • ภาษา EN/TH: useLang() (จำค่าไว้ใน localStorage) / ข้อความทั้งหมดอยู่ใน awardsData.ts
 *  • แอนิเมชันเป็น CSS + IntersectionObserver ล้วน ไม่ต้องพึ่งไลบรารี
 */

interface AwTheme { awBg: string; awSurface: string; awMedia: string; awBackdrop: string; awShadow: string; }

/* ───────── helpers ───────── */
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cloudinary: ขอรูปขนาดพอดี + format/quality อัตโนมัติ */
const opt = (u: string, w: number) =>
  u.includes("res.cloudinary.com") ? u.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`) : u;
const srcSet = (u: string, a: number, b: number) => `${opt(u, a)} ${a}w, ${opt(u, b)} ${b}w`;

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement, body = document.body;
    const prevO = html.style.overflow, prevP = body.style.paddingRight;
    const sw = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (sw > 0) body.style.paddingRight = `${sw}px`;
    return () => { html.style.overflow = prevO; body.style.paddingRight = prevP; };
  }, [locked]);
}

/* ───────── icons ───────── */
const P: Record<string, ReactNode> = {
  trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>,
  cert: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  cap: <><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
  left: <polyline points="15 18 9 12 15 6" />,
  right: <polyline points="9 6 15 12 9 18" />,
  arrow: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>,
  close: <><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></>,
  chev: <><polyline points="6 7 11 12 6 17" /><polyline points="13 7 18 12 13 17" /></>,
};
const Icon = ({ n, s = 16 }: { n: string; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{P[n]}</svg>
);

/* ───────── featured slider ───────── */
function FeaturedSlider({ lang, t }: { lang: Lang; t: AwardsCopy }) {
  const [cur, setCur] = useState(0);
  const [dir, setDir] = useState<"r" | "l">("r");
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const rm = useMemo(reduced, []);
  const down = useRef(0);
  const n = AWARDS.length;

  const go = useCallback((i: number, d: "r" | "l") => {
    setDir(d); setCur((i + n) % n); setTick(k => k + 1);
  }, [n]);

  const a = AWARDS[cur];

  return (
    <div
      className={"aw-sl" + (paused ? " paused" : "")}
      role="region" aria-roledescription="carousel" aria-label={t.featured}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      <div
        className="aw-card"
        onPointerDown={e => { down.current = e.clientX; }}
        onPointerUp={e => {
          const dx = e.clientX - down.current;
          if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? "r" : "l");
        }}
      >
        <div key={a.id} className={"aw-slide " + dir} aria-live="polite">
          <div className="aw-sl-img">
            <img
              src={opt(a.img, 760)} srcSet={srcSet(a.img, 520, 1040)} sizes="(max-width:900px) 92vw, 480px"
              alt={a.title[lang]} decoding="async" loading={cur === 0 ? "eager" : "lazy"}
            />
          </div>
          <div className="aw-sl-txt">
            <span className="aw-badge"><Icon n="star" s={13} />{t.featured}</span>
            <h2>{a.title[lang]}</h2>
            <p>{a.desc[lang]}</p>
            <div className="aw-meta">
              <span><Icon n="cal" s={15} />{a.date[lang]}</span>
              <span><Icon n="trophy" s={15} />{a.type[lang]}</span>
            </div>
          </div>
        </div>
      </div>

      <button type="button" className="aw-arrow l" aria-label={t.prev} onClick={() => go(cur - 1, "l")}><Icon n="left" s={18} /></button>
      <button type="button" className="aw-arrow r" aria-label={t.next} onClick={() => go(cur + 1, "r")}><Icon n="right" s={18} /></button>

      <div className="aw-pg" role="group">
        {AWARDS.map((x, i) => (
          <button key={x.id} type="button" className={"aw-bar" + (i === cur ? " on" : "")}
            aria-label={`${t.goTo} ${i + 1}`} aria-current={i === cur} onClick={() => go(i, i > cur ? "r" : "l")}>
            {i === cur && (
              rm ? <i className="aw-fill" style={{ width: "100%", animation: "none" }} />
                 : <i key={tick} className="aw-fill" onAnimationEnd={() => go(cur + 1, "r")} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────── certificate card ───────── */
function CertCard({ c, lang, t, onOpen }: { c: Cert; lang: Lang; t: AwardsCopy; onOpen: () => void }) {
  return (
    <article className="aw-cc" onClick={onOpen}>
      <div className="aw-cc-img">
        <img src={opt(c.img, 420)} srcSet={srcSet(c.img, 360, 720)} sizes="(max-width:640px) 80vw, 180px"
          alt={c.title[lang]} loading="lazy" decoding="async" />
      </div>
      <div className="aw-cc-txt">
        <span className="aw-badge sm">{t.certBadge}</span>
        <h3>{c.title[lang]}</h3>
        <p>{c.desc[lang]}</p>
        <button type="button" className="aw-view">{t.view}<Icon n="arrow" s={13} /></button>
      </div>
    </article>
  );
}

/* ───────── certificate preview modal ───────── */
function CertModal({ list, index, lang, t, vars, onClose, onNav }: {
  list: Cert[]; index: number; lang: Lang; t: AwardsCopy; vars: CSSProperties;
  onClose: () => void; onNav: (d: number) => void;
}) {
  const c = list[index];
  const dlg = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useScrollLock(true);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    return () => prev?.focus?.();
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onNav(1);
      else if (e.key === "ArrowLeft") onNav(-1);
      else if (e.key === "Tab") { // focus trap
        const f = dlg.current?.querySelectorAll<HTMLElement>("button");
        if (!f || !f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose, onNav]);

  return createPortal(
    <div className="aw-mod" style={vars} onClick={onClose}>
      <div ref={dlg} className="aw-dlg" role="dialog" aria-modal="true" aria-label={c.title[lang]} onClick={e => e.stopPropagation()}>
        <div className="aw-dlg-img">
          <img key={c.id} src={opt(c.img, 1400)} alt={c.title[lang]} decoding="async" />
        </div>
        <div className="aw-dlg-info">
          <span className="aw-badge">{t.certBadge}</span>
          <h3>{c.title[lang]}</h3>
          <p>{c.desc[lang]}</p>
          <dl>
            <dt>{t.category}</dt><dd>{t.filters[c.cat]}</dd>
          </dl>
          <div className="aw-dlg-nav">
            <button type="button" aria-label={t.prev} onClick={() => onNav(-1)}><Icon n="left" s={16} /></button>
            <span>{index + 1} {t.of} {list.length}</span>
            <button type="button" aria-label={t.next} onClick={() => onNav(1)}><Icon n="right" s={16} /></button>
          </div>
        </div>
        <button ref={closeBtn} type="button" className="aw-x" aria-label={t.close} onClick={onClose}><Icon n="close" s={16} /></button>
      </div>
    </div>,
    document.body,
  );
}

/* ───────── page ───────── */
export default function AwardAndCertificatePage() {
  const { isDark } = useTheme();
  const tk = isDark ? MOON : SUN;
  // สีทั้งหมดมาจาก themeContext: ใช้โทเคน aw* ถ้ามี ไม่งั้นคำนวณจากโทเคน pf* เดิม
  const aw: AwTheme = {
    awBg: tk.pfAccentText,
    awSurface: `color-mix(in srgb, ${tk.pfAccentText} 72%, transparent)`,
    awMedia: tk.pfAccentText,
    awBackdrop: `color-mix(in srgb, ${tk.pfAccentText} 86%, transparent)`,
    awShadow: `color-mix(in srgb, ${tk.pfAccentText} 55%, transparent)`,
    ...(tk as unknown as Partial<AwTheme>),
  };
  const [lang] = useLang();
  const t = COPY[lang];

  const [filter, setFilter] = useState<FilterKey>("all");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (filter === "all" ? CERTS : CERTS.filter(c => c.cat === filter)), [filter]);

  /* gallery scroll state */
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: true });
  const upd = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const l = el.scrollLeft > 8, r = el.scrollLeft + el.clientWidth < el.scrollWidth - 8;
    setEdge(p => (p.l === l && p.r === r ? p : { l, r }));
  }, []);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    upd();
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => ro.disconnect();
  }, [filter, upd]);
  const slide = (d: number) =>
    track.current?.scrollBy({ left: d * track.current.clientWidth * 0.9, behavior: reduced() ? "auto" : "smooth" });

  const nav = useCallback((d: number) => setOpen(i => (i === null ? null : (i + d + list.length) % list.length)), [list.length]);
  const close = useCallback(() => setOpen(null), []);

  const vars = {
    "--text": tk.pfHeroText, "--muted": tk.pfHeroMuted,
    "--ac": tk.pfAccent, "--ac-text": tk.pfAccentText, "--glow": tk.pfGlow,
    "--glass": tk.pfGlass, "--glass-b": tk.pfGlassBorder, "--bg": aw.awBg,
    "--surface": aw.awSurface, "--media": aw.awMedia, "--backdrop": aw.awBackdrop, "--shadow": aw.awShadow,
  } as CSSProperties;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sarabun:wght@400;500;600;700;800&display=swap');
        .aw, .aw-mod { font-family:'Inter','Sarabun',sans-serif; color:var(--text); }
        .aw *, .aw *::before, .aw *::after, .aw-mod, .aw-mod *, .aw-mod *::before, .aw-mod *::after { box-sizing:border-box; }
        .aw { position:relative; overflow:hidden; padding:clamp(96px,11vw,124px) 0 clamp(64px,8vw,96px);
          background:radial-gradient(900px 520px at 12% -5%, var(--glow), transparent 62%), radial-gradient(760px 520px at 100% 40%, var(--glow), transparent 60%), var(--bg); }
        .aw::before { content:""; position:absolute; inset:0; pointer-events:none;
          background-image:linear-gradient(color-mix(in srgb, var(--ac) 5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--ac) 5%, transparent) 1px, transparent 1px);
          background-size:64px 64px; -webkit-mask-image:radial-gradient(ellipse at 50% 25%, #000 15%, transparent 75%); mask-image:radial-gradient(ellipse at 50% 25%, #000 15%, transparent 75%); }
        .aw-in { position:relative; max-width:1240px; margin:0 auto; padding:0 clamp(16px,4vw,48px); display:flex; flex-direction:column; gap:clamp(36px,5vw,56px); }


        /* ── header + slider ── */
        .aw-top { display:grid; grid-template-columns:minmax(250px,330px) minmax(0,1fr); gap:clamp(24px,3.4vw,48px); align-items:center; }
        .aw-eyebrow { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:clamp(14px,2vw,22px); color:var(--ac); }
        .aw-eyebrow > span { font-size:11.5px; font-weight:700; letter-spacing:.26em; text-transform:uppercase; }
        .aw-line { flex:1; min-width:24px; height:1px; background:linear-gradient(90deg, var(--glass-b), transparent); }
        .aw.th .aw-eyebrow > span { letter-spacing:.06em; }
        .aw-lang { display:inline-flex; padding:2px; border-radius:999px; background:var(--glass); border:1px solid var(--glass-b); }
        .aw-lang button { border:0; background:transparent; color:var(--muted); font:700 10.5px 'Inter',sans-serif; padding:4px 11px; border-radius:999px; cursor:pointer; }
        .aw-lang button[aria-pressed="true"] { background:var(--ac); color:var(--ac-text); }
        .aw-h1 { margin:0 0 clamp(12px,1.6vw,18px); font-size:clamp(34px,4.3vw,54px); font-weight:800; line-height:1.08; letter-spacing:-.025em; text-shadow:0 2px 18px var(--shadow); }
        .aw-h1 span { display:block; }
        .aw-grad { background:linear-gradient(180deg, color-mix(in srgb, var(--ac) 45%, var(--text)) 0%, var(--ac) 80%); -webkit-background-clip:text; background-clip:text; color:transparent; text-shadow:none; }
        .aw.th .aw-h1 { letter-spacing:0; line-height:1.25; }
        .aw-sub { margin:0; max-width:34ch; font-size:clamp(13.5px,1.2vw,15px); line-height:1.7; color:var(--muted); }

        .aw-sl { position:relative; min-width:0; }
        .aw-card { position:relative; padding:clamp(12px,1.5vw,18px); border-radius:28px; overflow:hidden; touch-action:pan-y; min-height:clamp(230px,23vw,290px); display:flex; align-items:center;
          background:var(--glass); border:1px solid var(--glass-b); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);
          box-shadow:0 0 44px var(--glow) inset, 0 24px 60px var(--shadow); }
        .aw-slide { width:100%; display:grid; grid-template-columns:minmax(0,1.08fr) minmax(0,1fr); gap:clamp(16px,2.6vw,36px); align-items:center; animation:awInR .55s cubic-bezier(.22,.68,0,1.2) both; }
        .aw-slide.l { animation-name:awInL; }
        .aw-sl-img { position:relative; border-radius:18px; overflow:hidden; aspect-ratio:16/10; background:var(--media); border:1px solid var(--glass-b); box-shadow:0 0 30px var(--glow); }
        .aw-sl-img img { width:100%; height:100%; object-fit:cover; display:block; }
        .aw-sl-txt { display:flex; flex-direction:column; align-items:flex-start; gap:clamp(8px,1vw,12px); padding-right:clamp(0px,2.4vw,40px); min-width:0; }
        .aw-badge { display:inline-flex; align-items:center; gap:6px; padding:5px 12px; border-radius:999px; font-size:11.5px; font-weight:600; color:var(--ac);
          background:color-mix(in srgb, var(--ac) 10%, transparent); border:1px solid var(--glass-b); }
        .aw-badge.sm { padding:2px 9px; font-size:10.5px; }
        .aw-sl-txt h2 { margin:0; font-size:clamp(19px,2vw,26px); font-weight:700; line-height:1.28; letter-spacing:-.01em; }
        .aw-sl-txt p { margin:0; font-size:clamp(12.5px,1.05vw,14px); line-height:1.65; color:var(--muted); }
        .aw-meta { display:flex; flex-wrap:wrap; gap:6px 22px; margin-top:4px; font-size:12px; color:var(--text); }
        .aw-meta span { display:inline-flex; align-items:center; gap:7px; }
        .aw-meta svg { color:var(--ac); }
        .aw.th .aw-sl-txt h2 { letter-spacing:0; line-height:1.4; }

        .aw-arrow { position:absolute; top:calc(50% - 21px); width:42px; height:42px; border-radius:50%; display:grid; place-items:center; z-index:3; cursor:pointer;
          color:var(--text); background:var(--surface); border:1px solid var(--glass-b); transition:transform .2s ease, box-shadow .2s ease, border-color .2s; }
        .aw-arrow.l { left:-21px; } .aw-arrow.r { right:-21px; }
        .aw-arrow:hover { border-color:var(--ac); box-shadow:0 0 18px var(--glow); transform:scale(1.08); }
        .aw-pg { display:flex; justify-content:center; gap:8px; margin-top:16px; }
        .aw-bar { position:relative; width:38px; height:12px; padding:0; border:0; background:transparent; cursor:pointer; }
        .aw-bar::before { content:""; position:absolute; left:0; right:0; top:4px; height:4px; border-radius:99px; background:color-mix(in srgb, var(--muted) 28%, transparent); transition:background .2s; }
        .aw-bar:hover::before { background:color-mix(in srgb, var(--muted) 48%, transparent); }
        .aw-fill { position:absolute; left:0; top:4px; height:4px; width:0; border-radius:99px; background:var(--ac); box-shadow:0 0 10px var(--ac); animation:awFill 6s linear forwards; }
        .aw-sl.paused .aw-fill { animation-play-state:paused; }

        /* ── section head ── */
        .aw-sh { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:16px; color:var(--ac); }
        .aw-sh h2 { margin:0; font-size:12px; font-weight:700; letter-spacing:.28em; text-transform:uppercase; }
        .aw.th .aw-sh h2 { letter-spacing:.06em; font-size:13px; }
        .aw-filters { display:flex; flex-wrap:wrap; gap:8px; }
        .aw-pill { padding:6px 16px; border-radius:999px; font-size:12px; font-weight:600; cursor:pointer; color:var(--text); background:var(--surface);
          border:1px solid var(--glass-b); transition:background .2s, color .2s, box-shadow .2s, border-color .2s; }
        .aw-pill:hover { border-color:var(--ac); }
        .aw-pill[aria-pressed="true"] { background:var(--ac); color:var(--ac-text); border-color:transparent; box-shadow:0 0 18px var(--glow); }

        /* ── certificate gallery ── */
        .aw-gal { position:relative; }
        .aw-track { display:flex; gap:14px; overflow-x:auto; scroll-snap-type:x mandatory; scroll-padding-inline:14px; scrollbar-width:none; padding:14px 14px 22px; margin:-14px -14px -8px; animation:awFade .4s ease both; }
        .aw-track::-webkit-scrollbar { display:none; }
        .aw-cc { flex:0 0 calc((100% - 28px) / 3); scroll-snap-align:start; display:grid; grid-template-columns:42% minmax(0,1fr); gap:14px; padding:12px; border-radius:18px; cursor:pointer;
          background:var(--glass); border:1px solid var(--glass-b); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); box-shadow:0 0 26px var(--glow) inset;
          transition:transform .25s ease, border-color .25s, box-shadow .25s; }
        .aw-cc:hover { transform:translateY(-3px); border-color:var(--ac); box-shadow:0 0 26px var(--glow) inset, 0 12px 34px var(--shadow), 0 0 24px var(--glow); }
        .aw-cc-img { position:relative; align-self:center; border-radius:10px; overflow:hidden; aspect-ratio:4/3.2; background:var(--media); border:1px solid var(--glass-b); }
        .aw-cc-img img { width:100%; height:100%; object-fit:cover; display:block; transition:transform .5s ease; }
        .aw-cc:hover .aw-cc-img img { transform:scale(1.05); }
        .aw-cc-txt { display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:6px; min-width:0; }
        .aw-cc-txt h3 { margin:2px 0 0; font-size:15px; font-weight:700; line-height:1.3; }
        .aw-cc-txt p { margin:0; font-size:12.5px; line-height:1.5; color:var(--muted); display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
        .aw-view { display:inline-flex; align-items:center; gap:7px; margin-top:6px; padding:6px 14px; border-radius:999px; font-size:11.5px; font-weight:700; cursor:pointer;
          color:var(--text); background:var(--surface); border:1px solid var(--glass-b); transition:background .2s, color .2s, border-color .2s; }
        .aw-cc:hover .aw-view, .aw-view:focus-visible { background:var(--ac); color:var(--ac-text); border-color:transparent; }
        .aw-garrow { position:absolute; top:calc(50% - 20px); width:40px; height:40px; border-radius:50%; display:grid; place-items:center; z-index:3; cursor:pointer;
          color:var(--text); background:var(--surface); border:1px solid var(--glass-b); transition:opacity .2s, transform .2s, border-color .2s, box-shadow .2s; }
        .aw-garrow.l { left:-18px; } .aw-garrow.r { right:-18px; }
        .aw-garrow:hover { border-color:var(--ac); box-shadow:0 0 18px var(--glow); transform:scale(1.08); }
        .aw-garrow[hidden] { display:none; }

        /* ── timeline ── */
        .aw-tl { display:grid; grid-template-columns:minmax(0,1fr) minmax(240px,310px); gap:clamp(20px,3vw,44px); align-items:center; }
        .aw-rail { --dot:46px; --yr:24px; --gap:12px; position:relative; display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:0 clamp(12px,2vw,28px); margin:0; padding:0; list-style:none; }
        .aw-rail::before { content:""; position:absolute; left:calc(var(--dot) / 2); right:0; top:calc(var(--yr) + var(--gap) + var(--dot) / 2 - 1px); height:2px; border-radius:2px;
          background:linear-gradient(90deg, var(--ac) 0%, var(--ac) 62%, transparent 100%); box-shadow:0 0 12px var(--glow);
          transform:scaleX(0); transform-origin:left; transition:transform 1.3s cubic-bezier(.22,.68,0,1) .15s; }
        .sr-go .aw-rail::before { transform:scaleX(1); }
        .aw-node { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:var(--gap); min-width:0; opacity:0; }
        .sr-go .aw-node { animation:awUp .6s cubic-bezier(.22,.68,0,1.2) calc(.25s + var(--i) * .2s) both; }
        .aw-yr { height:var(--yr); font-size:20px; line-height:var(--yr); font-weight:800; letter-spacing:.02em; }
        .aw-node.now .aw-yr { color:var(--ac); }
        .aw-dot { position:relative; width:var(--dot); height:var(--dot); border-radius:50%; display:grid; place-items:center; color:var(--ac);
          background-color:var(--bg); background-image:linear-gradient(var(--surface), var(--surface)); /* ทึบ: ซ้อนสีพื้นทึบไว้ใต้พื้นกึ่งโปร่งใส เส้นจึงไม่ทะลุ */
          border:1.5px solid var(--glass-b); box-shadow:0 0 0 5px var(--bg), 0 0 18px var(--glow); }
        .aw-node.now .aw-dot { border-color:var(--ac); box-shadow:0 0 0 5px var(--bg), 0 0 28px var(--glow); }
        .aw-node.now .aw-dot::after { content:""; position:absolute; inset:-1.5px; border-radius:50%; border:1.5px solid var(--ac); animation:awRing 2.4s ease-out infinite; }
        .aw-nt { display:flex; flex-direction:column; gap:3px; padding-right:8px; min-width:0; }
        .aw-nt strong { font-size:13.5px; font-weight:600; line-height:1.35; }
        .aw-nt span { font-size:12px; line-height:1.45; color:var(--muted); }
        .aw-tag { transform:skewX(-10deg); padding:20px 26px; border-radius:20px; background:linear-gradient(135deg, var(--glass), var(--surface));
          border:1px solid var(--glass-b); box-shadow:0 0 30px var(--glow) inset, 0 0 24px var(--glow); }
        .aw-tag > div { transform:skewX(10deg); display:flex; align-items:center; justify-content:space-between; gap:16px; }
        .aw-tag p { margin:0; font-size:15px; font-style:italic; font-weight:600; line-height:1.4; }
        .aw-tag p span { display:block; color:var(--muted); }
        .aw-tag svg { color:var(--ac); flex-shrink:0; }

        /* ── preview modal ── */
        .aw-mod { position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; padding:16px;
          background:var(--backdrop); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); animation:awFade .25s ease both; }
        .aw-dlg { position:relative; width:min(1020px,100%); max-height:92vh; display:grid; grid-template-columns:minmax(0,1.55fr) minmax(0,1fr); border-radius:22px; overflow:hidden;
          background:var(--bg); border:1px solid var(--glass-b); box-shadow:0 0 90px var(--glow), 0 30px 80px var(--shadow); animation:awPop .32s cubic-bezier(.22,.68,0,1.2) both; }
        .aw-dlg-img { display:grid; place-items:center; padding:14px; background:var(--media); min-height:260px; }
        .aw-dlg-img img { max-width:100%; max-height:80vh; object-fit:contain; border-radius:8px; animation:awFade .3s ease both; }
        .aw-dlg-info { display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:12px; padding:clamp(22px,3vw,36px); overflow:auto; background:var(--glass); }
        .aw-dlg-info h3 { margin:4px 0 0; font-size:clamp(20px,2.2vw,26px); font-weight:700; line-height:1.28; }
        .aw-dlg-info p { margin:0; font-size:14px; line-height:1.7; color:var(--muted); }
        .aw-dlg-info dl { margin:0; display:flex; gap:10px; font-size:12px; }
        .aw-dlg-info dt { color:var(--muted); } .aw-dlg-info dd { margin:0; color:var(--ac); font-weight:600; }
        .aw-dlg-nav { display:flex; align-items:center; gap:12px; margin-top:8px; font-size:12px; color:var(--muted); }
        .aw-dlg-nav button, .aw-x { display:grid; place-items:center; width:36px; height:36px; border-radius:50%; cursor:pointer; color:var(--text); background:var(--surface); border:1px solid var(--glass-b); transition:border-color .2s, box-shadow .2s; }
        .aw-dlg-nav button:hover, .aw-x:hover { border-color:var(--ac); box-shadow:0 0 16px var(--glow); }
        .aw-x { position:absolute; top:12px; right:12px; z-index:2; }

        .aw a:focus-visible, .aw button:focus-visible, .aw-mod button:focus-visible { outline:2px solid var(--ac); outline-offset:2px; }

        @keyframes awInR { from { opacity:0; transform:translateX(22px); } to { opacity:1; transform:none; } }
        @keyframes awInL { from { opacity:0; transform:translateX(-22px); } to { opacity:1; transform:none; } }
        @keyframes awFill { from { width:0; } to { width:100%; } }
        @keyframes awFade { from { opacity:0; } to { opacity:1; } }
        @keyframes awUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
        @keyframes awRing { 0% { transform:scale(1); opacity:.8; } 100% { transform:scale(1.7); opacity:0; } }
        @keyframes awPop { from { opacity:0; transform:translateY(14px) scale(.96); } to { opacity:1; transform:none; } }

        /* ── adaptive ── */
        @media (max-width:1100px) {
          .aw-cc { flex-basis:calc((100% - 14px) / 2); }
          .aw-tl { grid-template-columns:1fr; }
          .aw-tag { justify-self:start; width:min(360px,100%); }
        }
        @media (max-width:900px) {
          .aw-top { grid-template-columns:1fr; }
          .aw-sub { max-width:52ch; }
          .aw-arrow.l { left:8px; } .aw-arrow.r { right:8px; }
          .aw-dlg { grid-template-columns:1fr; overflow:auto; }
          .aw-dlg-img img { max-height:52vh; }
        }
        @media (max-width:760px) {
          .aw-slide { grid-template-columns:1fr; }
          .aw-sl-txt { padding-right:0; }
          .aw-arrow { top:calc(var(--aw-img-mid, 22%) - 21px); }
          .aw-rail { grid-template-columns:1fr; row-gap:26px; }
          .aw-rail::before { left:calc(var(--dot) / 2 - 1px); right:auto; top:calc(var(--dot) / 2); bottom:calc(var(--dot) / 2); width:2px; height:auto;
            background:linear-gradient(180deg, var(--ac) 0%, var(--ac) 70%, transparent 100%); transform:scaleY(0); transform-origin:top; }
          .sr-go .aw-rail::before { transform:scaleY(1); }
          .aw-node { display:grid; grid-template-columns:var(--dot) minmax(0,1fr); grid-template-areas:"dot yr" "dot txt"; gap:2px 16px; align-items:start; }
          .aw-dot { grid-area:dot; } .aw-yr { grid-area:yr; align-self:end; } .aw-nt { grid-area:txt; padding-right:0; }
          .aw-tag { transform:none; width:100%; }
          .aw-tag > div { transform:none; }
        }
        @media (max-width:640px) {
          .aw-cc { flex-basis:84%; grid-template-columns:1fr; }
          .aw-cc-img { aspect-ratio:16/9; }
          .aw-garrow { display:none; }
          .aw-sh .aw-filters { flex-basis:100%; }
        }
        @media (prefers-reduced-motion:reduce) {
          .aw-slide, .aw-mod, .aw-dlg, .aw-dlg-img img, .aw-track { animation:none; }
          .aw-cc, .aw-cc-img img, .aw-pill, .aw-arrow, .aw-garrow { transition:none; }
          .aw-node { opacity:1; animation:none !important; }
          .aw-rail::before { transform:none; transition:none; }
          .aw-node.now .aw-dot::after { animation:none; }
        }
      `}</style>

      <section id="award-certificates" className={"aw" + (lang === "th" ? " th" : "")} style={vars}>
        <div className="aw-in">

          {/* ═════ header + featured awards ═════ */}
          <ScanReveal label="AWARDS">
            <div className="aw-top">
              <div>
                <div className="aw-eyebrow">
                  <Icon n="trophy" s={22} />
                  <span>{t.eyebrow}</span>
                  <i className="aw-line" aria-hidden />
                </div>
                <h1 className="aw-h1"><span>{t.h1a}</span><span className="aw-grad">{t.h1b}</span></h1>
                <p className="aw-sub">{t.sub}</p>
              </div>
              <FeaturedSlider lang={lang} t={t} />
            </div>
          </ScanReveal>

          {/* ═════ certificates ═════ */}
          <ScanReveal label="CERTIFICATES">
            <div>
              <div className="aw-sh">
                <Icon n="cert" s={22} />
                <h2>{t.certs}</h2>
                <i className="aw-line" aria-hidden />
                <div className="aw-filters" role="group" aria-label={t.filterLabel}>
                  {FILTER_ORDER.map(k => (
                    <button key={k} type="button" className="aw-pill" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t.filters[k]}</button>
                  ))}
                </div>
              </div>

              <div className="aw-gal">
                <div className="aw-track" ref={track} onScroll={upd} key={filter}>
                  {list.map((c, i) => (
                    <CertCard key={c.id} c={c} lang={lang} t={t} onOpen={() => setOpen(i)} />
                  ))}
                </div>
                <button type="button" className="aw-garrow l" hidden={!edge.l} aria-label={t.prev} onClick={() => slide(-1)}><Icon n="left" s={18} /></button>
                <button type="button" className="aw-garrow r" hidden={!edge.r} aria-label={t.next} onClick={() => slide(1)}><Icon n="right" s={18} /></button>
              </div>
            </div>
          </ScanReveal>

          {/* ═════ achievement timeline ═════ */}
          <ScanReveal label="TIMELINE">
            <div>
              <div className="aw-sh">
                <Icon n="clock" s={22} />
                <h2>{t.timeline}</h2>
                <i className="aw-line" aria-hidden />
              </div>
              <div className="aw-tl">
                <ol className="aw-rail">
                  {MILESTONES.map((m, i) => (
                    <li key={m.year} className={"aw-node" + (i === MILESTONES.length - 1 ? " now" : "")} style={{ "--i": i } as CSSProperties}>
                      <span className="aw-yr">{m.year}</span>
                      <span className="aw-dot"><Icon n={m.icon} s={20} /></span>
                      <div className="aw-nt">
                        <strong>{m.title[lang]}</strong>
                        <span>{m.sub[lang]}</span>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="aw-tag">
                  <div>
                    <p>{t.tag1}<span>{t.tag2}</span></p>
                    <Icon n="chev" s={26} />
                  </div>
                </div>
              </div>
            </div>
          </ScanReveal>
        </div>
      </section>

      {open !== null && list[open] && (
        <CertModal list={list} index={open} lang={lang} t={t} vars={vars} onClose={close} onNav={nav} />
      )}
    </>
  );
}