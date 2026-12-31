import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { MOON } from "../components/themeContext";
import ScanReveal from "../components/ScanReveal";
import { useLang } from "../components/useLang";
import { PROJECTS, TECH_ICONS } from "../data/projectsData";
import { OPEN_PROJECT, takePendingProject } from "../lib/openProject";
import type { Category, Project, Txt } from "../data/projectsData";

const AUTO_MS = 4500; // ความเร็วการหมุนการ์ดอัตโนมัติ (มาก = ช้าลง)

const FILTERS: { id: Category | "all"; label: Txt }[] = [
  { id: "all", label: { en: "All", th: "ทั้งหมด" } },
  { id: "web", label: { en: "Web", th: "เว็บ" } },
  { id: "mobile", label: { en: "Mobile", th: "มือถือ" } },
  { id: "ai", label: { en: "AI / Data", th: "AI / Data" } },
  { id: "game", label: { en: "Game", th: "เกม" } },
];

const ORBIT_S = 16; // วินาทีต่อการวน 1 รอบ (มาก = ช้าลง)

// ไอคอนสไลด์เข้าจากซ้าย แล้ววนเป็นวงรี (ใช้แค่ transform จึงลื่น)
function Orbit({ names, className }: { names: string[]; className: string }) {
const icons = names.filter(x => TECH_ICONS[x]).slice(0, 8);
  return (
    <div className={`pj-orb ${className}`} aria-hidden>
      {icons.map((name, i) => {
        const d = -(i * ORBIT_S) / icons.length;
        return (
          <span key={name} className="pj-in" style={{ animationDelay: `${i * 0.09}s` }}>
            <span className="pj-x" style={{ animationDelay: `${d}s` }}>
              <span className="pj-y" style={{ animationDelay: `${d - ORBIT_S / 4}s` }}>
                <span className="pj-tile" title={name}><img src={TECH_ICONS[name]} alt="" draggable={false} /></span>
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

export default function ProjectPage() {
  const [lang] = useLang();
  const t = (x: Txt) => x[lang];
  const say = (en: string, th: string) => (lang === "th" ? th : en);

  const [filter, setFilter] = useState<Category | "all">("all");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false); // true = ผู้ใช้กำลังดูรายละเอียด
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false); // ค้างการ์ดไว้ เมื่อมาจากหน้าอื่น
  const stage = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const downX = useRef(0);
  const swiped = useRef(false);

  const list = filter === "all" ? PROJECTS : PROJECTS.filter(p => p.categories.includes(filter));
  const n = list.length;
  const current: Project = list[active] ?? list[0];

  // เลื่อนการ์ด (ปิดรายละเอียด แล้วกลับไป auto)
  const go = (i: number) => { setActive((i + n) % n); setOpen(false); setPinned(false); };

  // กดจากหน้าอื่น → เลือกการ์ดนั้น แล้วเลื่อนมาที่การ์ด
  useEffect(() => {
    const show = () => {
      const id = takePendingProject();
      const i = PROJECTS.findIndex(p => p.id === id);
      if (i < 0) return;
      setFilter("all"); setActive(i); setOpen(false); setPinned(true);
      requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    };
    show();
    window.addEventListener(OPEN_PROJECT, show);
    return () => window.removeEventListener(OPEN_PROJECT, show);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (open || pinned || hover || !inView || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setActive(a => (a + 1) % n), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, open, pinned, hover, inView, n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }); // เลื่อนไปที่รายละเอียด
    return () => window.removeEventListener("keydown", onKey);
  }, [open, active]);

  const swipeStart = (e: PointerEvent) => { downX.current = e.clientX; swiped.current = false; };
  const swipeEnd = (e: PointerEvent) => {
    const dx = e.clientX - downX.current;
    if (Math.abs(dx) < 40) return;
    swiped.current = true;
    go(active + (dx < 0 ? 1 : -1));
  };

  const vars = {
    "--bg": MOON.awBg, "--surface": MOON.awSurface, "--line": MOON.pfGlassBorder,
    "--ac": MOON.pfAccent, "--ac-text": MOON.pfAccentText, "--glow": MOON.pfGlow,
    "--text": MOON.textActive, "--muted": MOON.textNormal,
  } as CSSProperties;

  const external = current.link || current.github || current.youtube;

  return (
    <section id="projects-reference" ref={root} className={inView ? "pj" : "pj pj-paused"} style={vars}>
      <style>{CSS}</style>
      <ScanReveal label="PROJECTS">
      <div className="pj-wrap">
        <header className="pj-head">
          <div>
            <p className="pj-eyebrow">{say("MY WORKS", "ผลงานของผม")}</p>
            <h2><span aria-hidden></span> {say("Projects", "ผลงาน")}</h2>
            <p className="pj-muted">{say("Selected projects that showcase my skills and creativity.", "โปรเจกต์ที่แสดงทักษะและความคิดสร้างสรรค์ของผม")}</p>
          </div>
          <div className="pj-dock">
            {!open && <Orbit key={current.id} names={current.tech} className="pj-orb-hero" />}
          </div>
        </header>

        <nav className="pj-filters">
          {FILTERS.map(f => (
            <button key={f.id} aria-pressed={filter === f.id}
              onClick={() => { setFilter(f.id); setActive(0); setOpen(false); setPinned(false); }}>{t(f.label)}</button>
          ))}
        </nav>

        <div className="pj-stage" ref={stage} onPointerDown={swipeStart} onPointerUp={swipeEnd}
          onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }} onPointerLeave={() => setHover(false)}>
          {list.map((p, i) => {
            let d = i - active;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const center = d === 0;
            const shown = Math.abs(d) <= 2;
            return (
              <article key={p.id} className={center ? "pj-card on" : "pj-card"} aria-hidden={!shown}
                style={{
                  transform: `translateX(calc(-50% + ${d} * var(--gap))) scale(${center ? 1 : Math.abs(d) === 1 ? 0.86 : 0.72})`,
                  opacity: center ? 1 : Math.abs(d) === 1 ? 0.75 : shown ? 0.3 : 0,
                  zIndex: 10 - Math.abs(d),
                  pointerEvents: shown ? "auto" : "none",
                }}
                onClick={() => { if (swiped.current) return; if (center) setOpen(o => !o); else go(i); }}>
                <img className="pj-bg" src={p.img} alt="" loading="lazy" draggable={false} />
                <span className="pj-badge">{t(p.badge)}</span>
                <div className="pj-brand">
                  {p.logo && <img src={p.logo} alt="" draggable={false} />}
                  <b>{p.name}</b>
                </div>
                <h3>{t(p.headline)}</h3>
                <p>{t(p.summary)}</p>
                <div className="pj-chips">{p.tech.slice(0, 4).map(x => <span key={x}>{x}</span>)}</div>
                <button className="pj-btn" tabIndex={center ? 0 : -1} aria-expanded={center && open}
                  onClick={e => { e.stopPropagation(); if (center) setOpen(o => !o); else go(i); }}>
                  {center && open ? say("Hide details", "ซ่อนรายละเอียด") : say("View Project", "ดูโปรเจกต์")} →
                </button>
              </article>
            );
          })}
        </div>

        <div className="pj-nav">
          <button onClick={() => go(active - 1)} aria-label={say("Previous", "ก่อนหน้า")}>‹</button>
          <div>
            {list.map((p, i) => (
              <button key={p.id} className="pj-dot" aria-label={p.name} aria-current={i === active} onClick={() => go(i)} />
            ))}
          </div>
          <button onClick={() => go(active + 1)} aria-label={say("Next", "ถัดไป")}>›</button>
        </div>

        {open && (
          <div key={current.id} ref={panel} className="pj-panel">
            <button className="pj-close" onClick={() => setOpen(false)} aria-label={say("Close", "ปิด")}>✕</button>
            <div className="pj-p-brand">
              <Orbit names={current.tech} className="pj-orb-panel" />
              <img src={current.logo ?? current.img} alt="" />
              <b>{current.name}</b>
            </div>
            <div className="pj-p-main">
              <span className="pj-badge">{t(current.badge)}</span>
              <h3>{t(current.title)}</h3>
              <small>{t(current.year)}</small>
              <ul>
                {current.head.map((h, i) => (
                  <li key={h.en}><b>{t(h)}</b>{current.desc[i] && <p>{t(current.desc[i])}</p>}</li>
                ))}
              </ul>
            </div>
            <div className="pj-p-side">
              {current.tech.length > 0 && <>
                <h4>{say("Technologies", "เทคโนโลยี")}</h4>
                <div className="pj-chips">{current.tech.map(x => <span key={x}>{x}</span>)}</div>
              </>}
              <h4>{say("Timeline", "ระยะเวลา")}</h4>
              <p>{t(current.year)}</p>
              {current.company && <><h4>{say("Company", "บริษัท")}</h4><p>{current.company}</p></>}
              {external && (
                <div className="pj-links">
                  {current.link && <a className="pj-btn" href={current.link} target="_blank" rel="noreferrer">{say("View Project", "ดูโปรเจกต์")} →</a>}
                  {current.youtube && <a className="pj-btn" href={current.youtube} target="_blank" rel="noreferrer">{say("Video", "วิดีโอ")} →</a>}
                  {current.github && <a className="pj-btn" href={current.github} target="_blank" rel="noreferrer">GitHub →</a>}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
      </ScanReveal>
    </section>
  );
}

const CSS = `
.pj { min-height:100vh; padding:96px clamp(14px,4vw,48px) 72px; overflow-x:clip; background-color:var(--bg); color:var(--text); font-family:'Inter','Sarabun',sans-serif;
  background-image:radial-gradient(ellipse at 80% 0%, var(--glow), transparent 45%), radial-gradient(ellipse at 0% 90%, var(--glow), transparent 40%); }
.pj *, .pj *::before { box-sizing:border-box; }
.pj h2, .pj h3, .pj h4, .pj p, .pj ul { margin:0; padding:0; }
.pj button { font-family:inherit; color:inherit; cursor:pointer; }
.pj-wrap { max-width:1280px; margin:0 auto; }
.pj-muted { color:var(--muted); }
.pj-head { display:flex; justify-content:space-between; align-items:center; gap:24px; }
.pj-eyebrow { color:var(--ac); font-size:13px; font-weight:700; letter-spacing:.2em; }
.pj h2 { font-size:clamp(36px,6vw,68px); font-weight:900; line-height:1.15; margin:6px 0; }
.pj h2 span { color:var(--ac); font-style:normal; }
.pj-tile { position:absolute; left:-34px; top:-34px; display:grid; place-items:center; width:68px; height:68px; }
.pj-tile img { width:56px; height:56px; filter:drop-shadow(0 0 2px var(--glow)) drop-shadow(0 0 6px var(--glow)); }
.pj-tile img[src*="nextjs"] { filter:invert(1) drop-shadow(0 0 4px #fff); }
.pj-tile img[src*="mysql"], .pj-tile img[src*="postgresql"], .pj-tile img[src*="lua"] { filter:brightness(1.9) drop-shadow(0 0 2px var(--glow)) drop-shadow(0 0 6px var(--glow)); }
.pj-filters { display:flex; gap:12px; margin:20px 0 8px; padding:6px 2px; overflow-x:auto; scrollbar-width:none; }
.pj-filters button { flex:none; padding:11px 24px; border-radius:999px; border:1px solid var(--line); background:var(--surface); font-size:14px; }
.pj-filters button[aria-pressed="true"] { border-color:var(--ac); box-shadow:0 0 16px var(--glow); font-weight:700; }
.pj-stage { --w:min(340px,76vw); --gap:calc(var(--w) * .86); position:relative; height:330px; width:var(--w); margin:24px auto 0; touch-action:pan-y; user-select:none; }
.pj-card { position:absolute; left:50%; top:0; width:var(--w); height:312px; display:flex; flex-direction:column; align-items:flex-start; gap:8px; padding:16px 20px; overflow:hidden; border-radius:20px; border:1px solid var(--line); background:linear-gradient(var(--surface),var(--surface)), var(--bg); cursor:pointer; transition:transform .55s cubic-bezier(.22,.8,.3,1), opacity .55s; }
.pj-card.on { border-color:var(--ac); box-shadow:0 0 34px var(--glow); }
.pj-card::after { content:""; position:absolute; top:-20%; bottom:-20%; left:0; width:35%; background:linear-gradient(90deg,transparent,var(--glow),transparent); transform:translateX(-160%) skewX(-20deg); pointer-events:none; }
.pj-card.on::after { animation:pjSweep .9s ease-out .25s both; }
@keyframes pjSweep { to { transform:translateX(420%) skewX(-20deg) } }
.pj-card > *:not(.pj-bg) { position:relative; }
.pj-bg { position:absolute; inset:0 0 0 auto; width:65%; height:100%; object-fit:cover; opacity:.22; filter:brightness(.55) saturate(.8); -webkit-mask-image:linear-gradient(90deg,transparent,#000 60%); mask-image:linear-gradient(90deg,transparent,#000 60%); }
.pj-badge { align-self:flex-start; padding:4px 12px; border-radius:999px; border:1px solid var(--line); background:var(--surface); font-size:11px; }
.pj-badge::before { content:""; display:inline-block; width:8px; height:8px; margin-right:7px; border-radius:50%; background:var(--ac); }
.pj-brand { display:flex; align-items:center; gap:10px; min-height:36px; font-size:21px; }
.pj-brand img { width:34px; height:34px; object-fit:contain; }
.pj-card h3 { font-size:16px; line-height:1.3; }
.pj-card p { font-size:12px; line-height:1.5; color:var(--muted); max-width:34ch; }
.pj-chips { display:flex; flex-wrap:wrap; gap:8px; }
.pj-chips span { padding:5px 12px; border-radius:999px; border:1px solid var(--line); background:var(--surface); font-size:11px; }
.pj-btn { display:inline-block; padding:9px 20px; border-radius:999px; border:1px solid var(--ac); background:var(--surface); color:var(--text); font-size:13px; font-weight:700; text-decoration:none; }
.pj-card .pj-btn { flex:none; margin-top:auto; padding:7px 16px; font-size:12px; }
.pj-card .pj-chips { gap:6px; }
.pj-card .pj-chips span { padding:3px 10px; }
.pj-btn:hover { background:var(--ac); color:var(--ac-text); }
.pj-dock { flex:0 1 640px; min-width:0; height:200px; }
.pj-orb { position:absolute; inset:0; pointer-events:none; }
.pj-orb-hero { position:relative; height:100%; --rx:220px; --ry:58px; }
.pj-orb-panel { --rx:136px; --ry:124px; }
.pj-in, .pj-x, .pj-y { position:absolute; left:50%; top:50%; width:0; height:0; }
.pj-x, .pj-y { left:0; top:0; }
.pj-in { animation:pjEnter 1s cubic-bezier(.16,1,.3,1) both; }
.pj-x { animation:pjX 8s cubic-bezier(.37,0,.63,1) infinite alternate; will-change:transform; }
.pj-y { animation:pjY 8s cubic-bezier(.37,0,.63,1) infinite alternate; will-change:transform; }
@keyframes pjEnter { from { opacity:0; transform:translate3d(-280px,0,0) } }
@keyframes pjX { from { transform:translateX(calc(var(--rx) * -1)) } to { transform:translateX(var(--rx)) } }
@keyframes pjY { from { transform:translateY(calc(var(--ry) * -1)) } to { transform:translateY(var(--ry)) } }
.pj-paused .pj-x, .pj-paused .pj-y { animation-play-state:paused; }
.pj-nav { display:flex; justify-content:center; align-items:center; gap:22px; }
.pj-nav > button { width:42px; height:42px; border-radius:50%; border:1px solid var(--line); background:var(--surface); font-size:22px; }
.pj-nav > div { display:flex; gap:2px; }
.pj-dot { width:20px; height:20px; padding:0; border:0; background:none; }
.pj-dot::before { content:""; display:block; width:8px; height:8px; margin:auto; border-radius:50%; background:var(--line); }
.pj-dot[aria-current="true"]::before { background:var(--ac); box-shadow:0 0 10px var(--ac); }
.pj-panel { scroll-margin-top:100px; overflow:hidden; position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,1.1fr); gap:28px; margin-top:22px; padding:28px; border-radius:22px; border:1px solid var(--ac); background:var(--surface); box-shadow:0 0 30px var(--glow); animation:pjIn .55s cubic-bezier(.16,1,.3,1) both; }
@keyframes pjIn { from { opacity:0; transform:translate3d(0,40px,0) scale(.92) } }
.pj-close { position:absolute; top:12px; right:12px; width:34px; height:34px; border-radius:50%; border:1px solid var(--line); background:none; }
.pj-p-brand { position:relative; min-height:350px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; font-size:26px; text-align:center; }
.pj-p-brand > img { max-width:120px; max-height:90px; object-fit:contain; border-radius:12px; }
.pj-p-main { display:flex; flex-direction:column; gap:8px; padding:0 24px; border-inline:1px solid var(--line); }
.pj-p-main h3 { font-size:19px; color:var(--ac); }
.pj-p-main small { color:var(--ac); }
.pj-p-main ul { list-style:none; display:flex; flex-direction:column; gap:8px; margin-top:6px; }
.pj-p-main li { font-size:13px; } .pj-p-main li p { color:var(--muted); line-height:1.6; }
.pj-p-side { display:flex; flex-direction:column; align-items:flex-start; gap:8px; font-size:13px; }
.pj-p-side h4 { margin-top:8px; color:var(--ac); font-size:13px; }
.pj-links { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
@media (max-width:1023px) {
  .pj-head { flex-direction:column; align-items:flex-start; gap:0; }
  .pj-dock { flex:none; width:100%; height:150px; }
  .pj-orb-hero { --rx:min(36vw,220px); --ry:36px; }
  .pj-panel { grid-template-columns:minmax(0,1fr); }
  .pj-p-main { padding:16px 0; border-inline:0; border-block:1px solid var(--line); }
}
@media (max-width:640px) {
  .pj-orb-panel { --rx:118px; }
  .pj-tile { left:-27px; top:-27px; width:54px; height:54px; }
  .pj-tile img { width:44px; height:44px; }
  .pj-card { padding:14px 16px; }
}
@media (prefers-reduced-motion:reduce) { .pj-in, .pj-card.on::after, .pj-panel { animation:none; } .pj-x, .pj-y { animation-play-state:paused; } .pj-card { transition:none; } }
`;