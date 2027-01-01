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
        icon: "💪",
        q: {
            en: "What are your strengths and weaknesses?",
            th: "จุดแข็งและจุดอ่อนของคุณคืออะไร?"
        },
        a: {
            en: "My strength is being able to work under pressure and tight deadlines. During my internship, I learned to think carefully, consider different perspectives, and understand what the team needed before taking action. | My weakness is that I sometimes overthink and worry about things that haven't happened yet because I want things to turn out well. To improve, I try to stay calm, listen to others, and think carefully before making decisions.",

            th: "จุดแข็งของผมคือสามารถทำงานภายใต้แรงกดดันและเวลาที่จำกัดได้ จากประสบการณ์ฝึกงาน ผมเรียนรู้ที่จะคิดให้รอบคอบ มองหลายมุม และทำความเข้าใจสิ่งที่ทีมต้องการก่อนลงมือทำ | ส่วนจุดอ่อนคือบางครั้งผมคิดมากและกังวลกับสิ่งที่ยังไม่เกิดขึ้น เพราะอยากให้งานออกมาดี วิธีแก้ไขของผมคือการตั้งสติ ใจเย็น รับฟังความคิดเห็นของผู้อื่น และค่อย ๆ คิดก่อนตัดสินใจ"
        }
    },

    {
        icon: "👋",
        q: {
            en: "Who are you?",
            th: "คุณคือใคร?"
        },
        a: {
            en: "I'm Moss, 23 years old. I love designing ideas and turning them into real, practical things that people can actually use. I'm always curious to explore new things and improve myself, believing that becoming just 1% better every day still makes a difference. I'm not someone who gives up easily. If one way doesn't work, I'll find another way to make it happen.",
            th: "ผมชื่อมอส อายุ 23 ปี เป็นคนที่ชื่นชอบการออกแบบและเปลี่ยนไอเดียให้กลายเป็นสิ่งที่เกิดขึ้นจริงและใช้งานได้จริง ผมสนุกกับการเรียนรู้สิ่งใหม่ ๆ และพัฒนาตัวเองอยู่เสมอ แม้จะดีขึ้นเพียงวันละ 1% ก็ถือว่ามีความหมาย ผมเป็นคนที่ไม่ยอมแพ้ง่าย ๆ ถ้าวิธีหนึ่งไม่ได้ผล ผมจะหาวิธีใหม่เพื่อทำให้มันสำเร็จ"
        },
    },
    {
        icon: "💼",
        q: {
            en: "Do you have work experience?",
            th: "คุณมีประสบการณ์ทำงานไหม?"
        },
        a: {
            en: "Yes. I worked as a Full-Stack Developer Intern at ClickNext, where I contributed to the SMSMKT platform. My work included developing internal BackOffice systems, REST APIs, monitoring tools, and supporting testing and deployment processes.",

            th: "มีครับ ผมเคยฝึกงานในตำแหน่ง Full-Stack Developer ที่ ClickNext โดยมีส่วนร่วมในการพัฒนาแพลตฟอร์ม SMSMKT ทั้งระบบ BackOffice สำหรับใช้งานภายในองค์กร, REST API และระบบ Monitoring รวมถึงการทดสอบและกระบวนการ Deploy"
        }
    }, 
   
{
    icon: "🚀",
    q: {
        en: "What are your featured projects?",
        th: "โปรเจกต์เด่นของคุณมีอะไรบ้าง?"
    },
    a: {
        en: "My featured projects include ABCat Shop, SmartRFQ, and my contributions to SMSMKT. These projects have given me experience in different areas of software development, including mobile applications, web systems, AI integration, and backend development.",

        th: "โปรเจกต์เด่นของผม ได้แก่ ABCat Shop, SmartRFQ และงานพัฒนาระบบ SMSMKT ซึ่งทำให้ผมได้เรียนรู้และมีประสบการณ์ในการพัฒนาซอฟต์แวร์หลายด้าน ทั้ง Mobile Application, Web Application, AI Integration และ Backend Development"
    }
},
    {
        icon: "🛠️",
        q: {
            en: "What challenges have you faced?",
            th: "คุณเคยเจอปัญหาอะไรบ้าง?"
        },
        a: {
            en: "I've faced challenges with balancing AI performance, cost, and rate limits, as well as integrating Microsoft OAuth when different system versions caused middleware errors. I also worked on ensuring frontend and backend data compatibility through consistent API specifications, JSON responses, and data validation. I addressed these issues by adjusting models, designing fallback strategies, and checking system compatibility.",

            th: "ผมเคยเจอปัญหาการจัดสมดุลระหว่างประสิทธิภาพ ต้นทุน และ Rate Limit ของ AI รวมถึงการเชื่อมต่อ Microsoft OAuth ที่เกิดปัญหาจากเวอร์ชันของแต่ละระบบไม่ตรงกัน ทำให้ Middleware เกิดข้อผิดพลาด นอกจากนี้ยังมีเรื่องการกำหนดรูปแบบข้อมูลระหว่าง Frontend และ Backend ให้ตรงกัน ทั้ง API, JSON และการ Validate ข้อมูล โดยแก้ไขด้วยการปรับเปลี่ยน Model ออกแบบ Fallback Strategy และตรวจสอบความเข้ากันได้ของระบบ"
        }
    },

    {
        icon: "🎯",
        q: {
            en: "What are you looking for?",
            th: "คุณกำลังมองหาอะไร?"
        },
        a: {
            en: "I'm looking for opportunities to apply my skills, gain real-world experience, and grow as a developer. I'm open to full-time positions and freelance projects where I can contribute, learn, and build useful solutions.",
            th: "ผมกำลังมองหาโอกาสในการนำทักษะที่มีมาใช้งานจริง เรียนรู้จากประสบการณ์ และเติบโตในสายงาน Developer เปิดรับทั้งงานประจำและ Freelance ที่สามารถนำความรู้มาสร้างผลงานและมีส่วนร่วมกับทีมได้"
        }
    },


    {
        icon: "🤖",
        q: {
            en: "How did you integrate AI into your project?",
            th: "คุณนำ AI มาใช้ในโปรเจกต์อย่างไร?"
        },
        a: {
            en: "In ABCat Shop, I developed an AI-powered Scan Sizing feature that analyzes cat photos to recommend clothing sizes. I experimented with different AI models, including YOLOv8, Gemini, and GPT-4.1 mini. Through hands-on testing, I compared their accuracy, performance, and cost to find the most suitable approach for the project.",

            th: "ในโปรเจกต์ ABCat Shop ผมพัฒนาฟีเจอร์ AI Scan Sizing สำหรับวิเคราะห์ภาพแมวและแนะนำขนาดเสื้อผ้า โดยทดลองใช้ AI หลายโมเดล เช่น YOLOv8, Gemini และ GPT-4.1 mini ผ่านการทดสอบใช้งานจริง เพื่อเปรียบเทียบความแม่นยำ ประสิทธิภาพ และต้นทุน ก่อนเลือกแนวทางที่เหมาะสมกับโปรเจกต์"
        }
    }





];

// ตำแหน่งการ์ดบนจอใหญ่ ช่องแรกคือใบกลาง: [x%, y%, scale, องศา]
// เพิ่มคำถามใน FAQS เมื่อไร ให้เพิ่มพิกัดที่นี่ 1 บรรทัดด้วย
const SLOTS = [
    [50, 50, 1.08, 0],   // กลาง ตั้งตรง
    [15, 31, 0.62, -5],  // ซ้ายบน
    [85, 31, 0.62, 5],   // ขวาบน
    [85, 73, 0.62, -5],  // ขวาล่าง
    [15, 73, 0.62, 5],   // ซ้ายล่าง
    [50, 92, 0.5, 0],    // ล่างกลาง
    [50, 8, 0.5, 0],     // บนกลาง
];

const vars = {
    "--g": "#2ee58a",
    "--bg-img": `url(${BG})`,
} as CSSProperties;

const clamp = (n: number, m: number) => Math.max(-m, Math.min(m, n));
// ลากวางได้เฉพาะจอใหญ่ (จอเล็กการ์ดเรียงเป็นตาราง ปล่อยแล้วเด้งกลับ)
const isDesktop = () => window.matchMedia("(min-width:1024px)").matches;

function Card({ faq, lang, slot, main, open, target, onPick, onDrag, onDrop }: {
    faq: (typeof FAQS)[number]; lang: Lang; slot: number[];
    main: boolean; open: boolean; target: boolean; onPick: () => void;
    onDrag: (dx: number, dy: number) => void;
    onDrop: (dx: number, dy: number, card: HTMLElement) => void;
}) {
    const [drag, setDrag] = useState({ x: 0, y: 0, tilt: 0, on: false });
    const start = useRef({ x: 0, y: 0, lastX: 0, moved: false, down: false });

    const down = (e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        const el = e.target as HTMLElement;
        if (el.classList.contains("qa-back") && e.nativeEvent.offsetX > el.clientWidth) return; // กดที่แถบเลื่อน ไม่ลากการ์ด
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
        onDrag(x, y);
    };
    const end = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
        const s = start.current;
        if (!s.down) return;
        s.down = false;
        setDrag({ x: 0, y: 0, tilt: 0, on: false });
        if (s.moved) onDrop(cancelled ? 0 : e.clientX - s.x, cancelled ? 0 : e.clientY - s.y, e.currentTarget);
        else if (!cancelled) onPick();
    };

    const style = {
        "--x": `${slot[0]}%`, "--y": `${slot[1]}%`, "--s": slot[2], "--r": `${slot[3]}deg`,
        "--dx": `${drag.x}px`, "--dy": `${drag.y}px`, "--t": `${drag.tilt}deg`,
    } as CSSProperties;

    return (
        <div
            className={`qa-card${main ? " main" : ""}${open ? " open" : ""}${drag.on ? " drag" : ""}${target ? " target" : ""}`}
            style={style}
            role="button" tabIndex={0} aria-expanded={open}
            onPointerDown={down} onPointerMove={move}
            onPointerUp={(e) => end(e, false)} onPointerCancel={(e) => end(e, true)}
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
                    <p>{faq.a[lang].replace(/\s*\|\s*/g, "\n\n")}</p>
                    <span className="qa-more">{lang === "en" ? "Flip back" : "พลิกกลับ"}</span>
                </div>
            </div>
        </div>
    );
}

export default function ActivitiePage() {
    const [lang] = useLang(); // ใช้ภาษาจากปุ่ม EN/TH บน Navbar
    const [order, setOrder] = useState(() => FAQS.map((_, i) => i)); // order[ช่อง] = การ์ด (ยาวเท่า FAQS เสมอ)
    const [open, setOpen] = useState<number | null>(null);
    const ref = useRef<HTMLElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const [slots, setSlots] = useState(SLOTS); // ตำแหน่งปัจจุบัน (เปลี่ยนได้เมื่อลากวาง)
    const [target, setTarget] = useState<number | null>(null); // การ์ดที่กำลังจะสลับด้วย
    const moved = slots !== SLOTS || order.some((c, s) => c !== s);

    const slotOf = (s: number) => slots[s] ?? slots[slots.length - 1];

    // จุดกลางการ์ดหลังลาก (พิกัด px ภายใน stage)
    const dropPoint = (i: number, dx: number, dy: number) => {
        const r = stage.current!.getBoundingClientRect();
        const [x, y] = slotOf(order.indexOf(i));
        return { r, x: (x / 100) * r.width + dx, y: (y / 100) * r.height + dy };
    };

    // มีการ์ดใบอื่นอยู่ใกล้จุดนั้นไหม (ใบกลางใหญ่กว่า จึงมีระยะรับกว้างกว่า)
    const findTarget = (i: number, dx: number, dy: number) => {
        const p = dropPoint(i, dx, dy);
        let found: number | null = null, best = 1;
        order.forEach((card, s) => {
            if (card === i) return;
            const [x, y] = slotOf(s);
            const d = Math.hypot((x / 100) * p.r.width - p.x, (y / 100) * p.r.height - p.y) / (s === 0 ? 150 : 90);
            if (d < best) { best = d; found = card; }
        });
        return found as number | null;
    };

    const dragging = (i: number, dx: number, dy: number) => {
        if (isDesktop()) setTarget(findTarget(i, dx, dy));
    };

    const drop = (i: number, dx: number, dy: number) => {
        setTarget(null);
        if (!isDesktop() || Math.hypot(dx, dy) < 6) return;
        const other = findTarget(i, dx, dy);
        if (other !== null) { // ปล่อยทับใบอื่น = สลับที่
            setOrder((o) => o.map((c) => (c === i ? other : c === other ? i : c)));
            setOpen(null);
            return;
        }
        // ปล่อยที่ว่าง = วางตรงนั้น (ไม่ให้หลุดออกนอก section)
        const p = dropPoint(i, dx, dy);
        const sec = ref.current!.getBoundingClientRect();
        const px = Math.max(sec.left - p.r.left + 80, Math.min(sec.right - p.r.left - 80, p.x));
        const py = Math.max(sec.top - p.r.top + 80, Math.min(sec.bottom - p.r.top - 60, p.y));
        const at = order.indexOf(i);
        setSlots((list) => list.map((sl, s) => (s === at ? [(px / p.r.width) * 100, (py / p.r.height) * 100, sl[2], sl[3]] : sl)));
    };

    const reset = () => { setSlots(SLOTS); setOrder(FAQS.map((_, i) => i)); setOpen(null); };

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
                        <span className="qa-hint">{lang === "en" ? "Pick one, drag it anywhere!" : "หยิบการ์ดสักใบ ลากวางได้!"}</span>
                        {moved && (
                            <button type="button" className="qa-reset" onClick={reset}>
                                ↺ {lang === "en" ? "Reset layout" : "จัดตำแหน่งใหม่"}
                            </button>
                        )}
                    </header>

                    <div ref={stage} className="qa-stage">
                        {/* render ตามลำดับเดิมเสมอ เพื่อให้ transition ไม่กระโดด */}
                        {FAQS.map((faq, i) => {
                            const s = order.indexOf(i);
                            return <Card key={i} faq={faq} lang={lang} slot={slotOf(s)} main={s === 0} open={open === i} target={target === i}
                                onPick={() => pick(i)}
                                onDrag={(dx, dy) => dragging(i, dx, dy)}
                                onDrop={(dx, dy) => drop(i, dx, dy)} />;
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
 transition:transform .55s cubic-bezier(.2,1.2,.35,1),left .55s cubic-bezier(.2,1.2,.35,1),top .55s cubic-bezier(.2,1.2,.35,1),opacity .3s,filter .3s}
.qa-card:hover,.qa-card:focus-visible{opacity:1;filter:none}
.qa-card.main{opacity:1;filter:none;z-index:3}
.qa-card.drag{cursor:grabbing;z-index:5;opacity:1;filter:none;--s:1.08!important;transition:transform .08s linear}
.qa-card:hover{z-index:4}
.qa-card.target{z-index:4;opacity:1;filter:none}
.qa-card.target .qa-face{border:1px dashed var(--g);box-shadow:0 0 44px #2ee58a88}
.qa .qa-reset{pointer-events:auto;margin-top:18px!important;padding:8px 16px!important;border-radius:99px;border:1px solid #2ee58a66;background:#0b1a13cc;color:var(--g);font:600 13px inherit;font-family:inherit;cursor:pointer}
.qa .qa-reset:hover{border-color:var(--g);box-shadow:0 0 14px #2ee58a55}
.qa-flip{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.3,.8,.3,1)}
.qa-card.open .qa-flip{transform:rotateY(180deg)}
.qa-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:22px!important;border-radius:20px;border:1px solid #ffffff22;background:linear-gradient(145deg,#10201af2,#07120df2);backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 14px 30px #0008;transition:box-shadow .3s,border-color .3s}
.qa-card.main .qa-face{border-color:var(--g);background:linear-gradient(145deg,#0d241af5,#134a32f5);box-shadow:0 0 30px #2ee58a40,0 24px 50px #000a}
.qa-card.drag .qa-face{box-shadow:0 0 34px #2ee58a55,0 50px 70px #000c}
.qa-back{transform:rotateY(180deg);overflow:auto}
.qa-back::-webkit-scrollbar{width:8px}
.qa-back::-webkit-scrollbar-track{background:transparent;margin:16px 0}
.qa-back::-webkit-scrollbar-thumb{background:linear-gradient(var(--g),#12824a);border-radius:99px;box-shadow:0 0 8px var(--g)}
.qa-back::-webkit-scrollbar-thumb:hover{background:#7dffba}
@supports not selector(::-webkit-scrollbar){.qa-back{scrollbar-width:thin;scrollbar-color:var(--g) transparent}}
.qa-top{display:flex;justify-content:space-between;width:100%;font-size:20px}
.qa-top b{width:30px;height:30px;border-radius:50%;background:var(--g);color:#032012;display:grid;place-items:center;font-size:16px}
.qa h3{font-size:23px;line-height:1.35}
.qa h4{font-size:15px;color:var(--g)}
.qa-back p{font-size:15px;line-height:1.65;white-space:pre-line}
.qa-more{margin-top:auto;font-size:13px;border:1px solid #ffffff33;border-radius:99px;padding:6px 14px!important}
.qa.th h2,.qa.th h3{line-height:1.5}
.qa.th small{letter-spacing:0}
@media (max-width:1023px){
 .qa{position:relative;height:auto;padding:90px 20px 140px!important}
 .qa header{position:static;margin-bottom:30px!important}
 .qa-hint{margin:16px 0 0}
 .qa .qa-reset{display:none}
 .qa-stage{position:static;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:20px}
 .qa-card{position:relative;left:auto;top:auto;width:100%;height:280px;opacity:1;filter:none;transform:translate(var(--dx),var(--dy)) rotate(var(--t))}
}
@media (prefers-reduced-motion:reduce){.qa-card,.qa-flip{transition:none!important}}
`;