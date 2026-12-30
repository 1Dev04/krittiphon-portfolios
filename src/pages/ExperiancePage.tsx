import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { MOON } from "../components/themeContext";
import ScanReveal from "../components/ScanReveal";
import { useLang } from "../components/useLang";
import { EXPERIENCES } from "../Index";
import type { ModuleIcon, Txt } from "../Index";

const STEP_MS = 1100; // เวลาที่ไฟอยู่บนแต่ละข้อความ (มาก = ช้าลง)

const ICONS: Record<ModuleIcon | "trophy" | "stack" | "case" | "cube", string> = {
  database: "M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4zM7 6h.01M7 12h.01M7 18h.01",
  chart: "M3 4h18v12H3zM8 20h8M12 16v4M7 12l3-3 3 2 4-4",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  rocket: "M5 15c-1 1-2 5-2 5s4-1 5-2M9 15l-3-3c2-5 7-9 15-9 0 8-4 13-9 15zM15 9h.01",
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4a4 4 0 0 0 4 4M16 6h4a4 4 0 0 1-4 4M12 14v4M8 20h8",
  stack: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  case: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
};

function Icon({ name, size = 22 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function ExperiancePage() {
  const [lang] = useLang();
  const t = (x: Txt) => x[lang];
  const say = (en: string, th: string) => (lang === "th" ? th : en);

  const [expIndex, setExpIndex] = useState(0);
  const [modIndex, setModIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const [step, setStep] = useState(0); // ข้อความที่ไฟกำลังส่องตอน Auto Play
  const [hold, setHold] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const exp = EXPERIENCES[expIndex];
  const count = exp.modules.length;
  const mod = exp.modules[modIndex];
  const photo = typeof exp.photo === "object" ? t(exp.photo) : exp.photo;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // เลือก module (กดเอง = หยุด Auto Play)
  const pickModule = (i: number) => { setModIndex(i); setStep(0); setAuto(false); };

  // Auto Play: ไฟไล่ทีละข้อความ → ครบแล้วไป module ถัดไป → ครบทุก module แล้วไป experience ถัดไป
  useEffect(() => {
    if (!auto || hold || !inView) return;
    const id = window.setTimeout(() => {
      if (step < mod.tasks.length - 1) { setStep(step + 1); return; }
      setStep(0);
      if (modIndex < count - 1) { setModIndex(modIndex + 1); return; }
      setModIndex(0);
      setExpIndex((expIndex + 1) % EXPERIENCES.length);
    }, STEP_MS);
    return () => clearTimeout(id);
  }, [auto, hold, inView, step, modIndex, expIndex, count, mod]);

  // มือถือ: เลื่อนแถบ module ให้เห็นอันที่กำลังเล่น (เลื่อนแนวนอนอย่างเดียว)
  useEffect(() => {
    const box = strip.current, card = box?.children[modIndex] as HTMLElement | undefined;
    if (!box || !card || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: card.offsetLeft - (box.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
  }, [modIndex]);

  const vars = {
    "--bg": MOON.awBg, "--surface": MOON.awSurface, "--glass": MOON.pfGlass,
    "--line": MOON.pfGlassBorder, "--ac": MOON.pfAccent, "--ac-text": MOON.pfAccentText,
    "--glow": MOON.pfGlow, "--text": MOON.textActive, "--muted": MOON.textNormal,
    "--shadow": MOON.awShadow, "--media": MOON.awMedia, "--brand": exp.brandColor,
  } as CSSProperties;

  return (
    <section id="experiances" ref={root} className="ex" style={vars}>
      <style>{CSS}</style>
      <ScanReveal label="EXPERIENCES">
        <div className="ex-wrap">
          <header className="ex-head">
            <div>
              <p className="ex-eyebrow"><Icon name="trophy" /> {say("EXPERIENCE", "ประสบการณ์")}</p>
              <h2>{say("My ", "")}<em>{say("Experiences", "ประสบการณ์ของผม")}</em></h2>
              <p className="ex-muted">{say("Explore my professional journey and achievements.", "เส้นทางการทำงานและผลงานของผม")}</p>
            </div>

            {/* ตัวเลือก experience */}
            <div className="ex-picker">
              {EXPERIENCES.map((e, i) => (
                <button key={e.id} className="ex-pick" aria-pressed={i === expIndex}
                  onClick={() => { setExpIndex(i); pickModule(0); }}>
                  {i === expIndex && <span className="ex-badge">{say("Selected", "กำลังดู")}</span>}
                  <span className="ex-logo" style={{ color: e.brandColor }}>{<img src={e.Logo} style={{ width: '40px', height: '40px', objectFit: 'contain' }}  alt={e.company} />}</span>
                  <span className="ex-pick-text">
                    <b>{e.company}</b><span>{t(e.role)}</span><small>{t(e.period)}</small>
                  </span>
                </button>
              ))}
            </div>
          </header>

          <div key={exp.id} className="ex-panel ex-in">
            <div className="ex-top">
              <div className="ex-main">
                <div className="ex-company"><span className="ex-logo" style={{ color: exp.brandColor }}>{<img src={exp.Logo} style={{ width: '40px', height: '40px', objectFit: 'contain' }}  alt={exp.company} />}</span>
                  <b>{exp.company}</b><span className="ex-tag">{t(exp.type)}</span></div>
                <h3>{t(exp.role)}</h3>
                <p className="ex-muted ex-summary">{t(exp.summary)}</p>

                <div className="ex-bar">
                  <h4><Icon name="cube" /> {say("My Tasks Journey", "เส้นทางงานของผม")}<button className="ex-auto" role="switch" aria-checked={auto} onClick={() => { setStep(0); setAuto(a => !a); }}>
                    ▶ Auto Play <i />
                  </button></h4>
                  
                    {exp.links && (
                    <div className="ex-links">
                      {exp.links.map(l => (
                        <a key={l.url} className="ex-full" href={l.url} target="_blank" rel="noreferrer">🔗 {t(l.label)}</a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ex-mods" ref={strip}>
                  {exp.modules.map((m, i) => (
                    <button key={m.id} className="ex-mod" aria-pressed={i === modIndex}
                      onClick={() => pickModule(i)}>
                      <span className="ex-num">{String(i + 1).padStart(2, "0")}</span>
                      <Icon name={m.icon} size={28} />
                      <b>{t(m.title)}</b>
                      <small>{t(m.desc)}</small>
                      {auto && i === modIndex && <span className="ex-progress" style={{ transform: `scaleX(${(step + 1) / m.tasks.length})` }} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ex-side">
                <figure className="ex-photo">
                  {photo
                    ? <a href={photo} target="_blank" rel="noreferrer" title={say("Open full size", "เปิดรูปขนาดเต็ม")}>
                      <img src={photo} alt={`${exp.company} structure diagram`} loading="lazy" />
                    </a>
                    : <figcaption><Icon name="case" size={40} />{say("No image", "ไม่มีรูป")}</figcaption>}
                </figure>
                
              </div>
            </div>

            {/* รายละเอียดของ module ที่เลือก */}
            <div key={mod.id} className="ex-detail ex-in"
              onPointerEnter={e => { if (e.pointerType === "mouse") setHold(true); }} onPointerLeave={() => setHold(false)}>
              <div className="ex-detail-head">
                <button className="ex-arrow" onClick={() => pickModule((modIndex - 1 + count) % count)}
                  aria-label={say("Previous", "ก่อนหน้า")}>←</button>
                <b>{t(mod.title)}</b>
                <span className="ex-muted">{mod.tasks.length} {say("tasks", "งาน")}</span>
                <button className="ex-arrow" onClick={() => pickModule((modIndex + 1) % count)}
                  aria-label={say("Next", "ถัดไป")}>→</button>
              </div>
              <ul className={auto ? "ex-playing" : undefined}>
                {mod.tasks.map((task, i) => (
                  <li key={task.en} className={auto ? (i === step ? "now" : i < step ? "done" : undefined) : undefined}
                    aria-current={auto && i === step ? "step" : undefined}>{t(task)}</li>
                ))}
                
              </ul>
            </div>

            <div className="ex-stats">
              {exp.stats.map(s => (
                <div key={s.value + s.label.en}><strong>{s.value}</strong><span><b>{t(s.label)}</b><small>{t(s.sub)}</small></span></div>
              ))}
            </div>

            {exp.architecture && (
              <p className="ex-muted ex-arch"><b>{say("Architecture:", "สถาปัตยกรรม:")}</b> {t(exp.architecture)}</p>
            )}

            <div className="ex-bottom">
              <div>
                <h4><Icon name="stack" /> Tech Stack</h4>
                <div className="ex-tech">
                  {exp.tech.map(x => <span key={x.label} title={x.cat}><i style={{ backgroundColor: x.color }} />{x.label}</span>)}
                </div>
              </div>
              {exp.result && (
                <div className="ex-result">
                  <h4><Icon name="trophy" /> {say("Achievement Result", "ผลลัพธ์")}</h4>
                  <p className="ex-muted">{t(exp.result.text)} <strong>{exp.result.value}</strong> {t(exp.result.suffix)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScanReveal>
    </section>
  );
}

const CSS = `
.ex { position:relative; min-height:100vh; padding:96px clamp(14px,4vw,48px) 120px; background-color:var(--bg); color:var(--text); font-family:'Inter','Sarabun',sans-serif;
  background-image:radial-gradient(ellipse at 0% 30%, var(--glow), transparent 45%), radial-gradient(ellipse at 100% 80%, var(--glow), transparent 40%); }
.ex *, .ex *::before { box-sizing:border-box; }
.ex h2, .ex h3, .ex h4, .ex p, .ex ul, .ex figure { margin:0; padding:0; }
.ex button { font-family:inherit; color:inherit; cursor:pointer; }
.ex-wrap { max-width:1280px; margin:0 auto; }
.ex-muted { color:var(--muted); }
.ex-head { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:24px; margin-bottom:26px; }
.ex-eyebrow { display:flex; align-items:center; gap:10px; color:var(--ac); font-size:13px; font-weight:700; letter-spacing:.3em; }
.ex h2 { font-size:clamp(34px,5vw,62px); line-height:1.15; margin:6px 0; }
.ex h2 em { font-style:normal; background:linear-gradient(180deg, color-mix(in srgb, var(--ac) 45%, var(--text)) 0%, var(--ac) 80%); -webkit-background-clip:text; background-clip:text; color:transparent; text-shadow:none; }
.ex-picker { display:flex; flex-wrap:wrap; gap:14px; }
.ex-pick { position:relative; display:flex; align-items:center; gap:12px; min-width:260px; padding:14px 18px; text-align:left; border-radius:18px; border:1px solid var(--line); background-color:var(--glass); transition:transform .25s, box-shadow .25s, border-color .25s; }
button.ex-pick:hover { transform:translateY(-3px); }
.ex-pick[aria-pressed="true"] { border-color:var(--ac); box-shadow:0 0 24px var(--glow); }
.ex-badge { position:absolute; top:-10px; right:36px; padding:2px 12px; border-radius:999px; font-size:11px; font-weight:700; background-color:var(--ac); color:var(--ac-text); }
.ex-logo { display:grid; place-items:center; flex:none; width:46px; height:46px; border-radius:50%; border:1px solid var(--line); background-color:var(--surface); color:var(--ac); font-size:28px; font-weight:800; }
.ex-pick-text { display:flex; flex-direction:column; gap:2px; font-size:13px; }
.ex-pick-text b { font-size:16px; } .ex-pick-text small { color:var(--muted); }
.ex-panel { padding:clamp(16px,2.6vw,32px); border-radius:28px; border:1px solid var(--line); background-color:var(--glass); box-shadow:0 20px 60px var(--shadow); }
.ex-top { display:grid; grid-template-columns:minmax(0,2.3fr) minmax(0,1fr); gap:28px; }
.ex-company { display:flex; align-items:center; gap:10px; font-size:22px; }
.ex-company b { color:var(--brand); }
.ex-tag { padding:4px 14px; border-radius:999px; border:1px solid var(--line); color:var(--ac); font-size:12px; font-weight:700; }
.ex h3 { font-size:clamp(22px,2.6vw,32px); margin-top:10px; }
.ex-summary { max-width:70ch; line-height:1.8; margin-top:10px !important; white-space:pre-line; }
.ex h4 { display:flex; align-items:center; gap:10px; font-size:15px; color:var(--text); }
.ex h4 svg { color:var(--ac); }
.ex-links { display:flex; flex-wrap:wrap; gap:8px; }
.ex-arch { margin-top:20px !important; font-size:12.5px; line-height:1.7; }
.ex-arch b { color:var(--ac); }
.ex-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin:20px 0 22px; padding-bottom:10px; border-bottom:1px solid var(--line); }
.ex-auto { display:flex; align-items:center; gap:10px; padding:7px 10px 7px 16px; border-radius:999px; border:1px solid var(--line); background-color:var(--surface); font-size:12px; font-weight:700; }
.ex-auto i { position:relative; width:34px; height:18px; border-radius:999px; background-color:var(--line); }
.ex-auto i::after { content:""; position:absolute; top:2px; left:2px; width:14px; height:14px; border-radius:50%; background-color:var(--text); transition:transform .25s; }
.ex-auto[aria-checked="true"] i { background-color:var(--ac); }
.ex-auto[aria-checked="true"] i::after { transform:translateX(16px); }
.ex-mods { position:relative; display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:18px; }
.ex-mod { position:relative; display:flex; flex-direction:column; align-items:center; gap:9px; padding:22px 8px 14px; border-radius:14px; border:1px solid var(--line); background-color:var(--surface); text-align:center; transition:transform .25s, border-color .25s, box-shadow .25s; }
.ex-mod > svg { color:var(--ac); }
.ex-mod b { font-size:13px; } .ex-mod small { font-size:11px; line-height:1.55; color:var(--muted); }
.ex-mod:hover, .ex-mod[aria-pressed="true"] { transform:translateY(-4px); }
.ex-mod[aria-pressed="true"] { border-color:var(--ac); box-shadow:0 0 22px var(--glow); }
.ex-mod:not(:last-child)::after { content:"›"; position:absolute; right:-14px; top:50%; transform:translateY(-50%); color:var(--ac); font-size:24px; font-weight:700; }
.ex-num { position:absolute; top:-11px; display:grid; place-items:center; width:24px; height:24px; border-radius:50%; background-color:var(--ac); color:var(--ac-text); font-size:10px; font-weight:800; }
.ex-photo { display:grid; place-items:center; min-height:260px; overflow:hidden; border-radius:22px; border:1px solid var(--ac); background-color:var(--media); box-shadow:0 0 30px var(--glow); }
.ex-photo a { display:block; width:100%; height:100%; padding:10px; cursor:zoom-in; }
.ex-photo img { display:block; width:100%; height:100%; object-fit:contain; }
.ex-side { display:flex; flex-direction:column; gap:12px; min-width:0; }
.ex-side .ex-photo { flex:1; }
.ex-full { display:block; padding:12px 18px; border-radius:999px; border:1px solid var(--ac); background-color:var(--surface); color:var(--text); text-align:center; text-decoration:none; font-size:13px; font-weight:700; transition:background-color .25s, color .25s; }
.ex-full:hover { background-color:var(--ac); color:var(--ac-text); }
.ex-photo figcaption { display:flex; flex-direction:column; align-items:center; gap:10px; color:var(--muted); font-size:13px; }
.ex-detail { margin-top:20px; padding:16px; border-radius:16px; border:1px solid var(--line); background-color:var(--surface); }
.ex-detail-head { display:flex; align-items:center; gap:12px; margin-bottom:12px; }
.ex-detail-head .ex-arrow:last-child { margin-left:auto; }
.ex-detail-head span { font-size:12px; }
.ex-arrow { width:34px; height:34px; border-radius:50%; border:1px solid var(--line); background-color:transparent; }
.ex-detail ul { list-style:none; display:grid; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); gap:7px 22px; }
.ex-detail li { position:relative; padding-left:16px !important; font-size:12.5px; line-height:1.6; color:var(--muted); }
.ex-detail li::before { content:""; position:absolute; left:0; top:7px; width:6px; height:6px; border-radius:50%; background-color:var(--ac); }
.ex-detail li { transition:color .3s, text-shadow .3s; }
.ex-playing li { opacity:.55; }
.ex-playing li.done { opacity:1; color:var(--text); }
.ex-playing li.now { opacity:1; color:var(--ac); text-shadow:0 0 12px var(--ac); }
.ex-playing li.now::before { box-shadow:0 0 10px 3px var(--ac); }
.ex-progress { position:absolute; left:10px; right:10px; bottom:5px; height:3px; border-radius:3px; background-color:var(--ac); box-shadow:0 0 8px var(--ac); transform-origin:left; transition:transform .3s; }
.ex-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-top:20px; }
.ex-stats > div { display:flex; align-items:center; gap:14px; padding:12px 16px; border-radius:14px; border:1px solid var(--line); }
.ex-stats strong { font-size:32px; color:var(--ac); }
.ex-stats span { display:flex; flex-direction:column; font-size:13px; } .ex-stats small { color:var(--muted); font-size:11px; }
.ex-bottom { display:flex; flex-wrap:wrap; gap:28px; margin-top:22px; padding-top:20px; border-top:1px solid var(--line); }
.ex-bottom > div:first-child { flex:2 1 420px; }
.ex-tech { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
.ex-tech span { display:flex; align-items:center; gap:7px; padding:6px 13px; border-radius:999px; border:1px solid var(--line); background-color:var(--surface); font-size:12px; font-weight:600; }
.ex-tech i { width:8px; height:8px; border-radius:50%; }
.ex-result { flex:1 1 260px; }
.ex-result p { margin-top:12px; font-size:13px; } .ex-result strong { font-size:28px; color:var(--ac); margin:0 4px; }
.ex-in { animation:exIn .4s ease-out both; }
@keyframes exIn { from { opacity:0; transform:translateY(12px) } }
@media (max-width:1023px) {
  .ex-top { grid-template-columns:minmax(0,1fr); }
  .ex-mods { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; padding:16px 12px 14px; scroll-padding-inline:12px; scrollbar-width:thin; scrollbar-color:var(--ac) transparent; }
  .ex-mod { flex:0 0 150px; scroll-snap-align:start; }
  .ex-bar { margin-bottom:1px; }
}
@media (max-width:640px) {
  .ex-pick { min-width:100%; }
  .ex-stats { grid-template-columns:1fr; }
  .ex-detail ul { grid-template-columns:1fr; }
  }
@media (prefers-reduced-motion:reduce) { .ex-in { animation:none; } }
`;