import type { Experience } from "../components/Types";

export const abcatShop: Experience = {
  id: "abcat-shop",
  company: "ABCat Shop",
  brandColor: "#a78bfa",
  Logo: "https://res.cloudinary.com/dag73dhpl/image/upload/v1773817546/image-removebg-preview_n5i6gx.png",
  role: { en: "Capstone Project", th: "โปรเจกต์จบการศึกษา" },
  type: { en: "Capstone Project", th: "โปรเจกต์จบ" },
  period: { en: "January – March 2026", th: "มกราคม – มีนาคม 2569" },
  summary: {
    en:
      "ABCat Shop – AI Smart Sizing Feature is a mobile application that uses AI to analyze cat photos and recommend suitable clothing sizes based on the cat's size and breed.\n\n" +
      "Users can view recommendations, save their favorite items, and access previous analysis results.\n\n" +
      "I was responsible for designing and developing the overall system, including the mobile application, backend, database structure, and API integration. My teammate was responsible for system testing and preparing the presentation slides.",
    th:
      "ABCat Shop – AI Smart Sizing Feature เป็นแอปพลิเคชันบนมือถือที่ใช้ AI วิเคราะห์ภาพแมวและแนะนำขนาดเสื้อผ้าที่เหมาะสมตามขนาดตัวและสายพันธุ์ของแมว\n\n" +
      "ผู้ใช้สามารถดูผลการแนะนำ บันทึกสินค้าที่ชื่นชอบ และเรียกดูผลการวิเคราะห์ย้อนหลังได้\n\n" +
      "ผมรับผิดชอบการออกแบบและพัฒนาระบบทั้งหมด ครอบคลุมทั้งแอปพลิเคชันบนมือถือ ระบบ Backend โครงสร้างฐานข้อมูล และการเชื่อมต่อ API ส่วนเพื่อนร่วมทีมรับผิดชอบการทดสอบระบบและจัดทำสไลด์สำหรับนำเสนอโครงงาน",
  },
  photo: {
    en: "https://res.cloudinary.com/dag73dhpl/image/upload/v1775974809/%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2_3_h6ixzp.png",
    th: "https://res.cloudinary.com/dag73dhpl/image/upload/v1775975888/%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2_5_irq5ar.png",
  },
  links: [
    {
      label: { en: "Visit app", th: "เปิดแอป" },
      url: "https://abcat-shop.netlify.app/",
    },
    {
      label: { en: "Video", th: "วิดีโอ" },
      url: "https://youtu.be/nYeDC6I-XfQ",
    },
    {
      label: {
        en: "AI Artist & Pet Product Design",
        th: "AI Artist & Pet Product Design",
      },
      url: "https://abcat-brand.netlify.app",
    },
  ],
 
  stats: [
    {
      value: "70+",
      label: { en: "Dev Days", th: "วันพัฒนา" },
      sub: { en: "Jan – Mar 2026", th: "ม.ค. – มี.ค. 2569" },
    },
    {
      value: "12",
      label: { en: "App Pages", th: "หน้าแอป" },
      sub: {
        en: "Home, Shop, Meow Size…",
        th: "Home, Shop, Basket, Meow Size ฯลฯ",
      },
    },
    {
      value: "3",
      label: { en: "AI Models", th: "AI Models" },
      sub: {
        en: "YOLO · Gemini · GPT-4.1",
        th: "YOLO · Gemini 2.5 Flash · GPT-4.1 mini",
      },
    },
  ],
  modules: [
    {
      id: "jan",
      icon: "gear",
      title: { en: "January", th: "มกราคม" },
      desc: {
        en: "Train YOLO and build app structure",
        th: "เทรน YOLO และวางโครงสร้างแอป",
      },
      tasks: [
        {
          en: "13–15 Jan — Train AI Model Python + YOLO (Round 1–3)",
          th: "13–15 ม.ค. — เทรน AI Model ด้วย Python + YOLO (รอบ 1–3)",
        },
        {
          en: "16–23 Jan — Design & build Frontend + Backend structure",
          th: "16–23 ม.ค. — ออกแบบ & ลงมือทำ Structure 8 วัน",
        },
        {
          en: "24–25 Jan — Update ER Diagram & Planning Structure",
          th: "24–25 ม.ค. — อัพเดต ER Diagram & Planning",
        },
        {
          en: "26 Jan — Mock data Home page",
          th: "26 ม.ค. — Mock data หน้า Home",
        },
        {
          en: "27 Jan — Mock data Shop, Flutter folders",
          th: "27 ม.ค. — Mock data Shop + แยก Section",
        },
        {
          en: "28 Jan — Gemini AI poster, Mock data Coupon",
          th: "28 ม.ค. — Generate AI Poster ด้วย Gemini",
        },
        {
          en: "29 Jan — Mock data Notification, Coupon, History, Order",
          th: "29 ม.ค. — Mock data Notification, Coupon, History, Order",
        },
        {
          en: "30–31 Jan — Train AI YOLO Round 4–5",
          th: "30–31 ม.ค. — เทรน YOLO รอบ 4–5",
        },
      ],
    },
    {
      id: "feb-early",
      icon: "link",
      title: { en: "February (Early)", th: "กุมภาพันธ์ (ต้น)" },
      desc: {
        en: "Connect Backend to all pages",
        th: "เชื่อมต่อ Backend ทุกหน้า",
      },
      tasks: [
        {
          en: "1–7 Feb — Connect Backend all pages + Custom Snackbar + DB v1–v4",
          th: "1–7 ก.พ. — เชื่อม Backend ทุกหน้า + Custom Snackbar + DB v1–v4",
        },
        {
          en: "8 Feb — Build path transfer Backend → Frontend callback",
          th: "8 ก.พ. — สร้าง path ส่งข้อมูล Backend → Frontend callback",
        },
        {
          en: "9 Feb — Fix VARCHAR → TEXT to prevent icon issues",
          th: "9 ก.พ. — แก้ VARCHAR → TEXT ป้องกันปัญหา icon",
        },
        {
          en: "10 Feb — Update Learn More to icon on Notification",
          th: "10 ก.พ. — เปลี่ยน Learn More เป็น icon ในหน้า Notification",
        },
        {
          en: "11 Feb — Fix X button Search Page → Homepage",
          th: "11 ก.พ. — แก้ปุ่ม X หน้า Search → Homepage",
        },
        {
          en: "12 Feb — Update Frontend V4.2",
          th: "12 ก.พ. — อัปเดต Frontend V4.2",
        },
      ],
    },
    {
      id: "feb-late",
      icon: "chart",
      title: { en: "February (Late)", th: "กุมภาพันธ์ (ปลาย)" },
      desc: {
        en: "Diagrams, Meow Size and deploy",
        th: "Diagram, หน้า Meow Size และ Deploy",
      },
      tasks: [
        {
          en: "13 Feb — Flow Diagram, Use Case, update Backend Home + Search",
          th: "13 ก.พ. — Flow Diagram, Use Case, อัปเดต Backend หน้า Home + Search",
        },
        {
          en: "14 Feb — Update Backend Shop, Notification",
          th: "14 ก.พ. — อัปเดต Backend หน้า Shop, Notification",
        },
        {
          en: "15 Feb — Meow Size Page, research OpenAI & Jenkins",
          th: "15 ก.พ. — หน้า Meow Size, ศึกษา OpenAI และ Jenkins",
        },
        {
          en: "16 Feb — Meeting with advisor, improve Favourite + Basket",
          th: "16 ก.พ. — ประชุมกับอาจารย์ที่ปรึกษา ปรับปรุง Favourite + Basket",
        },
        {
          en: "17 Feb — Setup Jenkins Sleep Time Automation",
          th: "17 ก.พ. — ตั้งค่า Jenkins Sleep Time Automation",
        },
        {
          en: "18–22 Feb — Improve Meow Size, Favourite, Basket + Sequence Diagram",
          th: "18–22 ก.พ. — ปรับปรุง Meow Size, Favourite, Basket + Sequence Diagram",
        },
        {
          en: "23 Feb — Fix Alert Text, discover Gemini API",
          th: "23 ก.พ. — แก้ Alert Text, ค้นพบ Gemini API",
        },
        {
          en: "24–28 Feb — Fix Meow Size, add History Page, Deploy, Google AI Studio V1–V5",
          th: "24–28 ก.พ. — แก้ Meow Size, เพิ่มหน้า History, Deploy, Google AI Studio V1–V5",
        },
      ],
    },
    {
      id: "mar-early",
      icon: "database",
      title: { en: "March (Early)", th: "มีนาคม (ต้น)" },
      desc: {
        en: "Gemini API and recommendation cards",
        th: "Gemini API และ Recommendation Card",
      },
      tasks: [
        {
          en: "1 Mar — Connect Google AI Studio V6",
          th: "1 มี.ค. — เชื่อมต่อ Google AI Studio V6",
        },
        {
          en: "2 Mar — Fix API Cat, ✅ Success Call Gemini 2.5 Flash",
          th: "2 มี.ค. — แก้ API Cat ✅ เรียก Gemini 2.5 Flash สำเร็จ",
        },
        {
          en: "3 Mar — Fix History Edit, Meow Size Recommendation Scan",
          th: "3 มี.ค. — แก้ History Edit, Meow Size Recommendation Scan",
        },
        {
          en: "4–5 Mar — Fix Meow Size Recommendation Card",
          th: "4–5 มี.ค. — แก้ Meow Size Recommendation Card",
        },
        {
          en: "6 Mar — Recommendation Card V2",
          th: "6 มี.ค. — Recommendation Card V2",
        },
        {
          en: "7 Mar — Recommendation Card V3",
          th: "7 มี.ค. — Recommendation Card V3",
        },
      ],
    },
    {
      id: "mar-late",
      icon: "rocket",
      title: { en: "March (Late) — Done!", th: "มีนาคม (ปลาย) — สำเร็จ!" },
      desc: {
        en: "Switch to GPT-4.1 mini and finish",
        th: "เปลี่ยนเป็น GPT-4.1 mini และปิดโปรเจกต์",
      },
      tasks: [
        {
          en: "8 Mar — Edit Meow Size (Recommend, Edit Cat, Backend CRUD)",
          th: "8 มี.ค. — แก้ Meow Size (Recommend, Edit Cat, Backend CRUD)",
        },
        {
          en: "9 Mar — Switch to OpenAI GPT-4.1 mini",
          th: "9 มี.ค. — เปลี่ยนมาใช้ OpenAI GPT-4.1 mini",
        },
        {
          en: "10 Mar — Edit Meow Size (History Analysis Cat)",
          th: "10 มี.ค. — แก้ Meow Size (History Analysis Cat)",
        },
        {
          en: "🎉 11 Mar — SUCCESS PROJECT ABCat Shop",
          th: "🎉 11 มี.ค. — ABCat Shop เสร็จสมบูรณ์",
        },
      ],
    },
  ],
    result: {
    text: { en: "The project received grade", th: "โปรเจกต์ได้รับเกรด" },
    value: "A",
    suffix: {
      en: "and a committee lecturer expressed interest in investing as a partner if it is developed further into a full system.",
      th: "และอาจารย์กรรมการสนใจร่วมลงทุนเป็นหุ้นส่วน หากนำไปพัฒนาต่อเป็นระบบใช้งานจริง",
    },
  },
  tech: [
    { label: "Flutter", cat: "Frontend", color: "#38bdf8" },
    { label: "Dart", cat: "Frontend", color: "#06b6d4" },
    { label: "Python", cat: "AI/ML", color: "#facc15" },
    { label: "YOLO", cat: "AI/ML", color: "#f97316" },
    { label: "Gemini 2.5 Flash", cat: "AI/ML", color: "#a78bfa" },
    { label: "GPT-4.1 mini", cat: "AI/ML", color: "#10b981" },
    { label: "OpenAI API", cat: "API", color: "#22c55e" },
    { label: "FastAPI", cat: "Backend", color: "#34d399" },
    { label: "PostgreSQL", cat: "Database", color: "#38bdf8" },
    { label: "DBeaver", cat: "Universal DB", color: "#84cc16" },
    { label: "Cloudinary", cat: "Storage", color: "#60a5fa" },
    { label: "Jenkins", cat: "DevOps", color: "#ef4444" },
    { label: "Render", cat: "Deploy", color: "#a78bfa" },
    { label: "Podman", cat: "Container", color: "#38bdf8" },
    { label: "Firebase", cat: "Auth", color: "#fbbf24" },
    { label: "Google AI Studio", cat: "API", color: "#34d399" },
    { label: "Git", cat: "Tools", color: "#f97316" },
  ],
};
