import type { Lang } from "../components/useLang";

/* ───────── types ───────── */
export type L = { en: string; th: string };
const L = (en: string, th: string = en): L => ({ en, th });

export type CertCat = "frontend" | "backend" | "ai" | "others";
export type FilterKey = "all" | CertCat;

export interface Award {
  id: string;
  img: string;
  title: L;
  desc: L;
  date: L;
  type: L;
}
export interface Cert {
  id: string;
  img: string;
  cat: CertCat;
  title: L;
  desc: L;
}
export interface Milestone {
  year: string;
  icon: "trophy" | "briefcase" | "cap";
  title: L;
  sub: L;
}

/* ───────── featured awards ───────── */
export const AWARDS: Award[] = [
  {
    id: "clicknext",
    img: "https://res.cloudinary.com/dag73dhpl/image/upload/v1773244452/IMG_3239_xmjvrx.jpg",
    title: L("ClickNext — Full Stack Developer Internship", "ClickNext — ฝึกงานตำแหน่ง Full Stack Developer"),
    desc: L("Completed an internship in the Full Stack Development team.", "ฝึกงานในทีมพัฒนา Full Stack จนสำเร็จครบโครงการ"),
    date: L("May – Oct 2025", "พ.ค. – ต.ค. 2025"),
    type: L("Internship", "ฝึกงาน"),
  },
  {
    id: "hack-to-the-max",
    img: "https://res.cloudinary.com/dag73dhpl/image/upload/v1773245022/Screenshot_2026-03-11_225936_b7fnul.png",
    title: L(
      "Computer Science Students Win an Award at Hack to the Max",
      "นิสิตวิทยาการคอมพิวเตอร์ ศรีราชา คว้ารางวัลจากโครงการ Hack to the Max",
    ),
    desc: L(
      "Hack to the Max: Digital Infrastructure — a fraud-detection solution recognised as 1st runner-up.",
      "Hack to the Max: Digital Infrastructure — ระบบตรวจจับการทุจริตที่ได้รับรางวัลรองชนะเลิศอันดับ 1",
    ),
    date: L("Nov 2024", "พ.ย. 2024"),
    type: L("Hackathon", "แฮกกาธอน"),
  },
  {
    id: "itmx-fraud",
    img: "https://res.cloudinary.com/dag73dhpl/image/upload/v1773243732/Screenshot_2024-10-29_003709_rzxdrh.png",
    title: L("Fraud Monitoring — National ITMX Hackathon", "Fraud Monitoring — National ITMX Hackathon"),
    desc: L("Fraud monitoring project built for the National ITMX Hackathon.", "โปรเจกต์ระบบเฝ้าระวังการทุจริตสำหรับการแข่งขัน National ITMX Hackathon"),
    date: L("2024"),
    type: L("Hackathon", "แฮกกาธอน"),
  },
];

/* ───────── certificates ───────── */
const IMG = (p: string) => `https://res.cloudinary.com/dag73dhpl/image/upload/${p}`;

export const CERTS: Cert[] = [
  /* Front-End */
  { id: "react", cat: "frontend", img: IMG("v1773285639/React_cjm6x6.png"), title: L("Basic React"),
    desc: L("React training to enhance digital skills.", "อบรม React เพื่อเสริมทักษะดิจิทัล") },
  { id: "powerbi", cat: "frontend", img: IMG("v1773285721/powerBi_rdluo7.jpg"), title: L("Power BI"),
    desc: L("Power BI basic training for data analysis.", "อบรมพื้นฐาน Power BI สำหรับการวิเคราะห์ข้อมูล") },
  { id: "cloudapi", cat: "frontend", img: IMG("v1773285725/GoogleC_ycotsm.png"), title: L("Cloud API"),
    desc: L("Google Cloud API integration training.", "อบรมการเชื่อมต่อ Google Cloud API") },

  /* Back-End */
  { id: "jenkins", cat: "backend", img: IMG("v1773285798/jenkins_qv0rqa.jpg"), title: L("Jenkins"),
    desc: L("Jenkins corporate CI/CD training program.", "หลักสูตรอบรม Jenkins CI/CD สำหรับองค์กร") },
  { id: "golang", cat: "backend", img: IMG("v1773285790/Golang_u37fgw.jpg"), title: L("Ultimate Golang"),
    desc: L("Complete Golang backend development — Udemy.", "พัฒนา Backend ด้วย Golang แบบครบวงจร — Udemy") },
  { id: "java", cat: "backend", img: IMG("v1773285803/Java_g0imtf.jpg"), title: L("Java Programming"),
    desc: L("Java with Born to Dev. Built CheeseCake_Cafe.", "เรียน Java กับ Born to Dev พร้อมสร้างโปรเจกต์ CheeseCake_Cafe") },
  { id: "c", cat: "backend", img: IMG("v1773285794/C_uxveew.jpg"), title: L("C Programming"),
    desc: L("Zero To One: C Programming — Built CakeCafe_C.", "Zero To One: เขียนโปรแกรมภาษา C พร้อมสร้างโปรเจกต์ CakeCafe_C") },

  /* Others */
  { id: "clicknext", cat: "others", img: IMG("v1773286121/IMG_3244_vs9z52.jpg"), title: L("Clicknext Internship", "ฝึกงาน Clicknext"),
    desc: L("Full Stack Developer internship certificate.", "ใบรับรองการฝึกงานตำแหน่ง Full Stack Developer") },
  { id: "icp", cat: "others", img: IMG("v1773285936/Fusion_rrfhil.jpg"), title: L("ICP Hubs Thailand"),
    desc: L("Chain Fusion Hacker House participation.", "เข้าร่วม Chain Fusion Hacker House") },
  { id: "itmx", cat: "others", img: IMG("v1773285949/Hack_o3svyr.png"), title: L("National ITMX"),
    desc: L("National ITMX Hackathon 2024.", "การแข่งขัน National ITMX Hackathon 2024") },
  { id: "ktb", cat: "others", img: IMG("v1773285927/KBTG_xadmrz.jpg"), title: L("Krung Thai Bank", "ธนาคารกรุงไทย"),
    desc: L("Krung Thai Bank — training completed.", "ธนาคารกรุงไทย | ผ่านการอบรม") },
  { id: "chula", cat: "others", img: IMG("v1773285954/A14_qvjsss.png"), title: L("Chula Mooc"),
    desc: L("Exploring Digital Technology Landscape.", "สำรวจภูมิทัศน์เทคโนโลยีดิจิทัล") },
  { id: "cabling", cat: "others", img: IMG("v1773285932/Link_mu0uhx.jpg"), title: L("Network Cabling", "การเดินสายเครือข่าย"),
    desc: L("Link American Standard: Network Cabling.", "Link American Standard: การเดินสายเครือข่าย") },

  /* AI & Technology */
  { id: "ai1", cat: "ai", img: IMG("v1773285856/A1_vctren.png"), title: L("GenAI & ChatGPT"), desc: L("อ. ดร.เอกพล ช่วงสุวนิช") },
  { id: "ai2", cat: "ai", img: IMG("v1773285861/A2_g295om.png"), title: L("ChatGPT for Research", "ChatGPT ช่วยทำวิจัย"), desc: L("รศ. ดร.วิโรจน์ อรุณมานะกุล") },
  { id: "ai3", cat: "ai", img: IMG("v1773285874/A3_tpd9xz.png"), title: L("Teaching Tactics in the AI Era", "แท็กติกการสอนยุค AI"), desc: L("ศ. ดร.จินตวีร์ คล้ายสังข์") },
  { id: "ai4", cat: "ai", img: IMG("v1773285869/A4_jowrst.png"), title: L("ChatGPT & the New Economy", "ChatGPT เศรษฐกิจยุคใหม่"), desc: L("ผศ. ดร.วรประภา นาควัชระ") },
  { id: "ai5", cat: "ai", img: IMG("v1773285884/A5_xod5ou.png"), title: L("Coding with AI", "เขียนโค้ดคู่ AI"), desc: L("ผศ. ดร.ฑิตยา หวานวารี") },
  { id: "ai6", cat: "ai", img: IMG("v1773285879/A6_nz3eur.png"), title: L("Python with ChatGPT", "Python กับ ChatGPT"), desc: L("ผศ. ดร.สุกรี สินธุภิญโญ") },
  { id: "ai7", cat: "ai", img: IMG("v1773285895/A7_pm2kwu.png"), title: L("Microsoft x GPT4"), desc: L("คุณโอม ศิวะดิตถ์") },
  { id: "ai8", cat: "ai", img: IMG("v1773285890/A8_wznvwk.png"), title: L("Teaching in the AI Era", "การสอนในยุค AI"), desc: L("Dr.Virot 'TA' Chiraphadhanakul") },
  { id: "ai9", cat: "ai", img: IMG("v1773285906/A9_h8kk67.png"), title: L("Visual Storytelling AI"), desc: L("ตุลย์ เล็กอุทัย , อ.วรรษยุต คงจันทร์") },
  { id: "ai10", cat: "ai", img: IMG("v1773285911/A10_zua3sh.png"), title: L("ChatGPT Ethics", "จริยธรรม ChatGPT"), desc: L("รศ. ดร.ศิรประภา ชวะนะญาณ") },
  { id: "ai11", cat: "ai", img: IMG("v1773285901/A11_khuqa4.png"), title: L("Finance with AI", "การเงินกับ AI"), desc: L("รศ. ดร.คณิสร์ แสงโชติ") },
  { id: "ai12", cat: "ai", img: IMG("v1773285940/A12_awz3ri.png"), title: L("AI & Marketing 6.0", "AI กับการตลาด 6.0"), desc: L("ผศ. ดร.เอกก์ ภทรธนกุล") },
  { id: "ai13", cat: "ai", img: IMG("v1773285944/A13_e1ogec.png"), title: L("Adapting to GenAI", "ปรับตัวใช้ GenAI"), desc: L("ดร.อวิรุทธ์ ฉัตรมาลาทอง") },
];

/* ───────── achievement timeline ───────── */
export const MILESTONES: Milestone[] = [
  { year: "2024", icon: "trophy", title: L("National ITMX Hack to the Max"),
    sub: L("1st runner-up — fraud detection system", "รองชนะเลิศอันดับ 1 — ระบบตรวจจับการทุจริต") },
  { year: "2025", icon: "briefcase", title: L("ClickNext Internship", "ฝึกงานที่ ClickNext"),
    sub: L("Full Stack Developer Intern", "นักศึกษาฝึกงาน Full Stack Developer") },
  { year: "2026", icon: "cap", title: L("Computer Science Graduation", "สำเร็จการศึกษาวิทยาการคอมพิวเตอร์"),
    sub: L("Kasetsart University", "มหาวิทยาลัยเกษตรศาสตร์") },
];

/* ───────── UI copy (EN / TH) ───────── */
export interface AwardsCopy {
  eyebrow: string; h1a: string; h1b: string; sub: string;
  featured: string; certs: string; certBadge: string; view: string;
  filters: Record<FilterKey, string>;
  timeline: string; tag1: string; tag2: string;
  prev: string; next: string; close: string; goTo: string; filterLabel: string; langLabel: string;
  of: string; category: string;
}

export const COPY: Record<Lang, AwardsCopy> = {
  en: {
    eyebrow: "Awards & Recognition", h1a: "Awards &", h1b: "Certificates",
    sub: "Moments that represent my achievements and continuous learning.",
    featured: "Featured Award", certs: "Certificates", certBadge: "Certificate", view: "View Certificate",
    filters: { all: "All", frontend: "Frontend", backend: "Backend", ai: "AI & Technology", others: "Others" },
    timeline: "Achievement Timeline", tag1: "Keep Learning.", tag2: "Keep Building.",
    prev: "Previous", next: "Next", close: "Close", goTo: "Go to slide", filterLabel: "Filter certificates", langLabel: "Language",
    of: "of", category: "Category",
  },
  th: {
    eyebrow: "รางวัลและความสำเร็จ", h1a: "รางวัลและ", h1b: "ใบรับรอง",
    sub: "ช่วงเวลาที่สะท้อนความสำเร็จและการเรียนรู้อย่างต่อเนื่องของผม",
    featured: "รางวัลเด่น", certs: "ใบรับรอง", certBadge: "ใบรับรอง", view: "ดูใบรับรอง",
    filters: { all: "ทั้งหมด", frontend: "ฟรอนต์เอนด์", backend: "แบ็กเอนด์", ai: "AI และเทคโนโลยี", others: "อื่นๆ" },
    timeline: "เส้นทางความสำเร็จ", tag1: "เรียนรู้ต่อไป", tag2: "สร้างต่อไป",
    prev: "ก่อนหน้า", next: "ถัดไป", close: "ปิด", goTo: "ไปที่สไลด์", filterLabel: "กรองใบรับรอง", langLabel: "ภาษา",
    of: "จาก", category: "หมวดหมู่",
  },
};

export const FILTER_ORDER: FilterKey[] = ["all", "frontend", "backend", "ai", "others"];