import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useLang } from "../components/useLang";

// เบอร์โทร (เว้นว่าง = ไม่แสดงปุ่มโทร)
const PHONE: string = "0928537178";
const EMAIL = "krittiphon.yoon@gmail.com";

const ICON = {
  github: "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z",
  linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  mail: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 8 8.5-6h-17z",
  phone: "M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z",
};

const LINKS = [
  { label: "GitHub", icon: ICON.github, href: "https://github.com/1Dev04" },
  { label: "LinkedIn", icon: ICON.linkedin, href: "https://www.linkedin.com/in/krittiphon-yoonaitham-a291482b1/" },
  { label: EMAIL, icon: ICON.mail, href: `mailto:${EMAIL}`, copy: EMAIL },
  ...(PHONE ? [{ label: PHONE, icon: ICON.phone, href: `tel:${PHONE.replace(/[^\d+]/g, "")}`, copy: PHONE }] : []),
];

// ข้อมูลเสริมเกี่ยวกับตัวผม
const ABOUT = [
  {
    id: "rotc", warn: false, icon: "M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5M22 9v6",
    en: "Completed ROTC (military science) training", th: "สำเร็จการฝึกวิชาทหาร (เรียน รด.)",
  },
  {
    id: "drive", warn: false, icon: "M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v3M17 16v3",
    en: "Can drive a car", th: "ขับรถยนต์ได้",
  },
  {
    id: "allergy", warn: true, icon: "M12 3 2 20h20zM12 10v4M12 17h.01",
    en: "Allergic to cow's milk, including creamer, butter and anything made or processed from milk",
    th: "แพ้นมวัว รวมถึงครีมเทียม เนย และทุกอย่างที่ทำจากนมหรือผ่านการผลิตจากนม",
  },
];

const vars = { "--g": "#2ee58a", "--bg": "#030a07" } as CSSProperties;

export default function ContactPage() {
  const [lang] = useLang();
  const say = (en: string, th: string) => (lang === "th" ? th : en);
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [copied, setCopied] = useState("");

  // เล่นแอนิเมชันเข้าฉากทุกครั้งที่เลื่อนมาถึง
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.2) setSeen(true);
      else if (!e.isIntersecting) setSeen(false);
    }, { threshold: [0, 0.2] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(""), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  // แสงไฟฉายตามเมาส์ (แก้ CSS var ตรง ๆ ไม่ re-render)
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => setCopied(text)).catch(() => {});
  };

  return (
    <section ref={ref} id="contact" onPointerMove={spot}
      className={"ct" + (lang === "th" ? " th" : "") + (seen ? " seen" : "")} style={vars}>
      <style>{CSS}</style>
      {/* เส้นขอบโค้งที่เลื่อนขึ้นมาปิด Q&A */}
      <svg className="ct-edge" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path className="fill" d="M0 60C180 5 320 70 620 62S1080 20 1440 70V90H0Z" />
        <path className="line" d="M0 60C180 5 320 70 620 62S1080 20 1440 70" />
      </svg>

      <div className="ct-spot" aria-hidden="true" />
      <div className="ct-rain" aria-hidden="true">
        {["</>", "{ }", "01", "#", "=>", ";", "( )", "&&"].map((g, i) => (
          <span key={g} style={{ "--i": i } as CSSProperties}>{g}</span>
        ))}
      </div>

      <div className="ct-in">
        <div>
          <p className="ct-eyebrow">{say("CONTACT", "ติดต่อ")}</p>
          <h2>{say("Let's build something ", "มาสร้างสิ่งดี ๆ ")}<em>{say("together.", "ด้วยกัน")}</em><i className="ct-caret" aria-hidden="true" /></h2>
          <p className="ct-sub">{say("Feel free to reach out. I'd love to connect with you!", "ติดต่อมาได้เลยครับ ยินดีพูดคุยเสมอ")}</p>
          <nav className="ct-links">
            {LINKS.map((l, i) => (
              <span key={l.href} className="ct-item" style={{ "--i": i } as CSSProperties}>
                <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={l.icon} /></svg>
                  {l.label}
                </a>
                {"copy" in l && l.copy && (
                  <button type="button" onClick={() => copy(l.copy!)} aria-label={say(`Copy ${l.label}`, `คัดลอก ${l.label}`)}>
                    {copied === l.copy ? say("✓ Copied", "✓ คัดลอกแล้ว") : "⧉"}
                  </button>
                )}
              </span>
            ))}
          </nav>
        </div>

        <aside className="ct-about">
          <h3>ⓘ {say("A little more about me", "รายละเอียดเพิ่มเติมเกี่ยวกับผม")}</h3>
          <ul>
            {ABOUT.map((a, i) => (
              <li key={a.id} className={a.warn ? "warn" : undefined} style={{ "--i": i } as CSSProperties}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={a.icon} /></svg>
                <span>{a[lang]}</span>
              </li>
            ))}
          </ul>
          <p className="ct-note">{say("Thanks for visiting!", "ขอบคุณที่แวะมาครับ!")}</p>
        </aside>
      </div>
    </section>
  );
}

const CSS = `
.ct { position:relative; z-index:10; min-height:100vh; min-height:100svh; display:flex; align-items:center; padding:110px clamp(20px,6vw,80px) 100px; color:#f2f7f4;
  background-color:var(--bg); background-image:radial-gradient(ellipse at 100% 100%, #2ee58a1f, transparent 50%), linear-gradient(#2ee58a0a 1px,transparent 1px), linear-gradient(90deg,#2ee58a0a 1px,transparent 1px); background-size:auto,64px 64px,64px 64px; }
.ct .ct-edge { position:absolute; left:0; bottom:calc(100% - 1px); width:100%; height:90px; pointer-events:none; }
.ct-edge .fill { fill:var(--bg); }
.ct-edge .line { fill:none; stroke:var(--g); stroke-width:2; vector-effect:non-scaling-stroke; filter:drop-shadow(0 0 8px var(--g)); }
.ct .ct-in { display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:clamp(28px,4vw,56px); width:100%; max-width:1240px; margin:0 auto; }
.ct .ct-eyebrow { color:var(--g); font-size:13px; font-weight:700; letter-spacing:.25em; }
.ct h2 { font-size:clamp(30px,3.8vw,50px); line-height:1.2; margin:10px 0; }
.ct h2 em { font-style:normal; color:var(--g); }
.ct.th h2 { line-height:1.45; }
.ct.th .ct-eyebrow { letter-spacing:0; }
.ct .ct-sub { color:#c3cfc9; font-size:16px; }
.ct .ct-links { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
.ct .ct-links a { display:flex; align-items:center; gap:10px; padding:12px 22px; border-radius:99px; border:1px solid #2ee58a55; background:#0b1a13; color:#fff; font-size:14px; font-weight:600; text-decoration:none; overflow-wrap:anywhere; transition:transform .2s, border-color .2s, box-shadow .2s; }
.ct .ct-links a:hover, .ct .ct-links a:focus-visible { transform:translateY(-3px); border-color:var(--g); box-shadow:0 0 20px #2ee58a44; }
.ct .ct-about { border-left:1px solid #2ee58a33; padding-left:clamp(20px,3vw,40px); }
.ct h3 { font-size:17px; margin-bottom:14px; }
.ct ul { list-style:none; display:flex; flex-direction:column; gap:10px; }
.ct li { display:flex; align-items:center; gap:14px; padding:13px 16px; border-radius:14px; border:1px solid #ffffff1c; background:#0b1a13cc; font-size:14px; line-height:1.6; }
.ct li svg { flex:none; color:var(--g); }
.ct li.warn { border-color:#fbbf2466; }
.ct li.warn svg { color:#fbbf24; }
.ct .ct-spot { position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .4s; background:radial-gradient(340px circle at var(--mx,50%) var(--my,50%), #2ee58a1c, transparent 70%); }
.ct:hover .ct-spot { opacity:1; }
.ct .ct-rain { position:absolute; inset:0; overflow:hidden; pointer-events:none; font:700 18px ui-monospace,Menlo,Consolas,monospace; color:var(--g); }
.ct .ct-rain span { position:absolute; left:calc(var(--i) * 12.5% + 4%); bottom:-30px; opacity:0; }
.ct.seen .ct-rain span { animation:ctRise 9s linear infinite; animation-delay:calc(var(--i) * -1.3s); }
.ct .ct-in { position:relative; }
.ct .ct-caret { display:inline-block; width:4px; height:.85em; margin-left:6px; vertical-align:-.08em; background:var(--g); animation:ctBlink 1s steps(1) infinite; }
.ct .ct-item { display:inline-flex; align-items:center; gap:6px; max-width:100%; }
.ct .ct-item a { position:relative; overflow:hidden; min-width:0; }
.ct .ct-item a::after { content:""; position:absolute; top:0; bottom:0; left:-60%; width:40%; transform:skewX(-20deg); background:linear-gradient(90deg,transparent,#2ee58a55,transparent); transition:left .5s; }
.ct .ct-item a:hover::after, .ct .ct-item a:focus-visible::after { left:130%; }
.ct .ct-item a:hover svg { animation:ctWiggle .5s ease; }
.ct .ct-item button { flex:none; min-width:40px; height:40px; padding:0 10px; border-radius:99px; border:1px solid #2ee58a55; background:#0b1a13; color:var(--g); font:700 13px inherit; font-family:inherit; cursor:pointer; }
.ct .ct-item button:hover, .ct .ct-item button:focus-visible { border-color:var(--g); box-shadow:0 0 14px #2ee58a55; }
.ct .ct-about li { transition:border-color .2s, box-shadow .2s; }
.ct .ct-about li:hover { border-color:var(--g); box-shadow:0 0 18px #2ee58a33; }
.ct .ct-about li.warn:hover { border-color:#fbbf24; box-shadow:0 0 18px #fbbf2433; }
.ct .ct-item, .ct .ct-about li { opacity:0; }
.ct.seen .ct-item { animation:ctIn .6s cubic-bezier(.2,1.3,.4,1) both; animation-delay:calc(var(--i) * .1s); }
.ct.seen .ct-about li { animation:ctSide .6s cubic-bezier(.2,1.2,.4,1) both; animation-delay:calc(.2s + var(--i) * .14s); }
.ct .ct-item:focus-within, .ct .ct-about li:focus-within { opacity:1; }
@keyframes ctIn { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:none } }
@keyframes ctSide { from { opacity:0; transform:translateX(40px) } to { opacity:1; transform:none } }
@keyframes ctRise { 10%,60% { opacity:.3 } 100% { opacity:0; transform:translateY(-70vh) rotate(25deg) } }
@keyframes ctBlink { 50% { opacity:0 } }
@keyframes ctWiggle { 25% { transform:rotate(-14deg) scale(1.15) } 70% { transform:rotate(12deg) scale(1.1) } }
@media (prefers-reduced-motion:reduce) {
  .ct .ct-item, .ct .ct-about li { opacity:1; animation:none !important; }
  .ct .ct-rain { display:none; }
  .ct .ct-caret, .ct .ct-item a:hover svg { animation:none; }
}
.ct .ct-note { margin-top:18px; text-align:right; font-family:Caveat,'Noto Sans Thai',cursive; font-size:28px; color:var(--g); rotate:-5deg; }
@media (max-width:900px) {
  .ct .ct-in { grid-template-columns:minmax(0,1fr); }
  .ct .ct-about { border-left:0; padding-left:0; border-top:1px solid #2ee58a33; padding-top:24px; }
}
`;