"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import ContactPage from "./contactPage";
import { useLang } from "../components/useLang";
import ScanReveal from "../components/ScanReveal";

type Lang = "en" | "th";
type T = Record<Lang, string>;

const BG = "https://res.cloudinary.com/dag73dhpl/image/upload/v1798556583/d30e1d25-21b5-4a12-94f9-3ffea61d765b_bjdvwh.png";

const FAQS: { icon: string; q: T; a: T }[] = [
  {
    icon: "</>",
    q: { en: "What are my technical strengths?", th: "จุดแข็งด้านเทคนิคของผมคืออะไร?" },
    a: {
      en: "Full-stack development with Flutter, FastAPI and PostgreSQL. I also work with AI integration, CI/CD with Jenkins, and containers with Podman.",
      th: "พัฒนา Full-stack ด้วย Flutter, FastAPI และ PostgreSQL รวมถึงการเชื่อมต่อ AI, CI/CD ด้วย Jenkins และ container ด้วย Podman",
    },
  },
  {
    icon: "👋",
    q: { en: "Who am I?", th: "ผมคือใคร?" },
    a: {
      en: "I'm Krittiphon, a full-stack developer who builds mobile apps and the backend behind them.",
      th: "ผมกฤติพล เป็น Full-stack Developer ที่ทำทั้งแอปมือถือและระบบหลังบ้าน",
    },
  },
  {
    icon: "💼",
    q: { en: "Do I have work experience?", th: "ผมมีประสบการณ์ทำงานไหม?" },
    a: {
      en: "Yes. I was a Full-Stack Developer Intern at ClickNext, where I built internal systems, APIs and monitoring tools, and joined deployment workflows.",
      th: "มีครับ ผมเคยเป็น Full-Stack Developer Intern ที่ ClickNext ทำระบบภายใน, API, ระบบ monitor และมีส่วนร่วมในการ deploy",
    },
  },
  {
    icon: "🐱",
    q: { en: "What projects have I built?", th: "ผมเคยทำโปรเจกต์อะไรบ้าง?" },
    a: {
      en: "ABCat Shop, a mobile app that uses AI to recommend cat clothing sizes. It validates the photo, analyses size, and runs on a FastAPI backend with CI/CD and cloud deployment.",
      th: "ABCat Shop แอปมือถือที่ใช้ AI แนะนำขนาดเสื้อแมว มีขั้นตอนตรวจภาพและวิเคราะห์ขนาด ใช้ Backend FastAPI พร้อม CI/CD และ deploy บน Cloud",
    },
  },
  {
    icon: "📍",
    q: { en: "Am I open to relocation?", th: "ผมย้ายที่ทำงานได้ไหม?" },
    // TODO: ใส่คำตอบจริงของคุณ
    a: { en: "Let's talk about it. Send me the location and work style of the role.", th: "คุยกันได้ครับ ส่งสถานที่และรูปแบบการทำงานของตำแหน่งมาได้เลย" },
  },
  {
    icon: "🎯",
    q: { en: "What am I looking for?", th: "ผมกำลังมองหาอะไร?" },
    a: {
      en: "Full-time roles and freelance work where I can build and ship real products.",
      th: "งานประจำหรือ freelance ที่ได้สร้างและส่งมอบ product จริง",
    },
  },
];

// ตำแหน่งการ์ดบนจอใหญ่ ช่องแรกคือใบกลาง: [x%, y%, scale, องศา]
const SLOTS = [
  [48, 50, 1.08, 4],
  [12, 36, 0.64, -9],
  [87, 24, 0.66, 6],
  [89, 70, 0.62, 8],
  [15, 80, 0.56, 5],
  [55, 93, 0.5, -4],
];

const vars = {
  "--g": "#2ee58a",
  "--bg-img": `url(${BG})`,
} as CSSProperties;

const clamp = (n: number, m: number) => Math.max(-m, Math.min(m, n));

function Card({ faq, lang, slot, main, open, onPick }: {
  faq: (typeof FAQS)[number]; lang: Lang; slot: number[];
  main: boolean; open: boolean; onPick: () => void;
}) {
  const [drag, setDrag] = useState({ x: 0, y: 0, tilt: 0, on: false });
  const start = useRef({ x: 0, y: 0, lastX: 0, moved: false, down: false });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false, down: true };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const s = start.current;
    if (!s.down) return;
    const x = e.clientX - s.x, y = e.clientY - s.y;
    if (!s.moved && Math.hypot(x, y) < 6) return; // ขยับนิดเดียวถือว่าเป็นคลิก
    s.moved = true;
    const tilt = clamp((e.clientX - s.lastX) * 0.9 + x * 0.03, 14);
    s.lastX = e.clientX;
    setDrag({ x, y, tilt, on: true });
  };
  const end = (cancelled: boolean) => {
    const s = start.current;
    if (!s.down) return;
    s.down = false;
    setDrag({ x: 0, y: 0, tilt: 0, on: false }); // snap back
    if (!s.moved && !cancelled) onPick();
  };

  const style = {
    "--x": `${slot[0]}%`, "--y": `${slot[1]}%`, "--s": slot[2], "--r": `${slot[3]}deg`,
    "--dx": `${drag.x}px`, "--dy": `${drag.y}px`, "--t": `${drag.tilt}deg`,
  } as CSSProperties;

  return (
    <div
      className={`qa-card${main ? " main" : ""}${open ? " open" : ""}${drag.on ? " drag" : ""}`}
      style={style}
      role="button" tabIndex={0} aria-expanded={open}
      onPointerDown={down} onPointerMove={move}
      onPointerUp={() => end(false)} onPointerCancel={() => end(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(); }
      }}
    >
      <div className="qa-flip">
        <div className="qa-face" aria-hidden={open}>
          <div className="qa-top"><b>Q</b><span>{faq.icon}</span></div>
          <h3>{faq.q[lang]}</h3>
          <span className="qa-more">{lang === "en" ? "Read more" : "อ่านคำตอบ"} →</span>
        </div>
        <div className="qa-face qa-back" aria-hidden={!open}>
          <h4>{faq.q[lang]}</h4>
          <p>{faq.a[lang]}</p>
          <span className="qa-more">{lang === "en" ? "Flip back" : "พลิกกลับ"}</span>
        </div>
      </div>
    </div>
  );
}

export default function ActivitiePage() {
  const [lang] = useLang(); // ใช้ภาษาจากปุ่ม EN/TH บน Navbar
  const [order, setOrder] = useState([0, 1, 2, 3, 4, 5]); // order[ช่อง] = การ์ด
  const [open, setOpen] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);

  const pick = (i: number) => {
    if (order[0] === i) return setOpen(open === i ? null : i);
    setOrder((o) => {
      const next = [...o];
      const at = next.indexOf(i);
      [next[0], next[at]] = [next[at], next[0]];
      return next;
    });
    setOpen(i); // เปิดทีละข้อ
  };

  return (
    <ScanReveal label="Q&A">
      {/* ห้ามใส่ overflow:hidden ที่ div นี้หรือ parent ไม่งั้น sticky จะไม่ทำงาน */}
      <div id="other-activities" className="qa-root">
        <style>{CSS}</style>

        <section ref={ref} id="qa" className={"qa" + (lang === "th" ? " th" : "")} style={vars}>
          <header>
            <small>Q&amp;A</small>
            <h2>{lang === "en" ? "Got " : "มี"}<em>{lang === "en" ? "Questions?" : "คำถามไหม?"}</em></h2>
            <p>{lang === "en" ? "Common questions about me and my work." : "คำถามที่พบบ่อยเกี่ยวกับผมและงานของผม"}</p>
            <span className="qa-hint">{lang === "en" ? "Pick one, drag it around!" : "หยิบการ์ดสักใบ ลากเล่นได้!"}</span>
          </header>

          <div className="qa-stage">
            {/* render ตามลำดับเดิมเสมอ เพื่อให้ transition ไม่กระโดด */}
            {FAQS.map((faq, i) => {
              const s = order.indexOf(i);
              return <Card key={i} faq={faq} lang={lang} slot={SLOTS[s]} main={s === 0} open={open === i} onPick={() => pick(i)} />;
            })}
          </div>
        </section>

        <ContactPage />
      </div>
    </ScanReveal>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Noto+Sans+Thai:wght@400;600;700&family=Caveat:wght@500&display=swap');
html,body{margin:0;padding:0;background:#030a07}
.qa-root{font-family:Figtree,'Noto Sans Thai',sans-serif;color:#f2f7f4;background:#030a07}
.qa-root *{box-sizing:border-box;margin:0;padding:0}
.qa{position:sticky;top:0;height:100vh;height:100svh;min-height:620px;background-image:linear-gradient(90deg,rgba(2,9,6,.55),rgba(2,9,6,.2)),var(--bg-img);background-size:cover;background-position:center;overflow:hidden}
.qa header{position:absolute;left:11%;top:14%;max-width:420px;z-index:2;pointer-events:none}
.qa small{font-size:14px;letter-spacing:.2em}
.qa h2{font-size:clamp(36px,4vw,60px);line-height:1.15;margin:14px 0}
.qa h2 em,.ct h2 em{font-style:normal;color:var(--g)}
.qa header p{color:#c3cfc9;font-size:17px;line-height:1.5;max-width:320px}
.qa-hint{display:block;margin:40px 0 0 160px;font:500 22px Caveat,'Noto Sans Thai',cursive;color:var(--g);rotate:-8deg}
.qa-stage{position:absolute;left:32%;right:2%;top:12%;bottom:12%}
.qa-card{position:absolute;left:var(--x);top:var(--y);width:340px;height:260px;perspective:1100px;cursor:grab;touch-action:pan-y;user-select:none;z-index:1;opacity:.82;filter:blur(.6px);
 transform:translate(-50%,-50%) translate(var(--dx),var(--dy)) rotate(calc(var(--r) + var(--t))) scale(var(--s));
 transition:transform .6s cubic-bezier(.2,1.4,.35,1),left .6s,top .6s,opacity .3s,filter .3s}
.qa-card:hover,.qa-card:focus-visible{opacity:1;filter:none}
.qa-card.main{opacity:1;filter:none;z-index:3}
.qa-card.drag{cursor:grabbing;z-index:5;opacity:1;filter:none;--s:1.08!important;transition:transform .08s linear}
.qa-flip{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.3,.8,.3,1)}
.qa-card.open .qa-flip{transform:rotateY(180deg)}
.qa-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:22px!important;border-radius:20px;border:1px solid #ffffff22;background:linear-gradient(145deg,#10201af2,#07120df2);backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 14px 30px #0008;transition:box-shadow .3s,border-color .3s}
.qa-card.main .qa-face{border-color:var(--g);background:linear-gradient(145deg,#0d241af5,#134a32f5);box-shadow:0 0 30px #2ee58a40,0 24px 50px #000a}
.qa-card.drag .qa-face{box-shadow:0 0 34px #2ee58a55,0 50px 70px #000c}
.qa-back{transform:rotateY(180deg);overflow:auto}
.qa-top{display:flex;justify-content:space-between;width:100%;font-size:20px}
.qa-top b{width:30px;height:30px;border-radius:50%;background:var(--g);color:#032012;display:grid;place-items:center;font-size:16px}
.qa h3{font-size:23px;line-height:1.35}
.qa h4{font-size:15px;color:var(--g)}
.qa-back p{font-size:15px;line-height:1.65}
.qa-more{margin-top:auto;font-size:13px;border:1px solid #ffffff33;border-radius:99px;padding:6px 14px!important}
.qa.th h2,.qa.th h3{line-height:1.5}
.qa.th small{letter-spacing:0}
@media (max-width:1023px){
 .qa{position:relative;height:auto;padding:90px 20px 140px!important}
 .qa header{position:static;margin-bottom:30px!important}
 .qa-hint{margin:16px 0 0}
 .qa-stage{position:static;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:20px}
 .qa-card{position:relative;left:auto;top:auto;width:100%;height:280px;opacity:1;filter:none;transform:translate(var(--dx),var(--dy)) rotate(var(--t))}
}
@media (prefers-reduced-motion:reduce){.qa-card,.qa-flip{transition:none!important}}
`;