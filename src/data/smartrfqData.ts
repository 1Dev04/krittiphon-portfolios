import type { Experience } from "../components/Types";

export const smartRfq: Experience = {
  id: "smart-rfq",
  company: "SmartRFQ",
  brandColor: "#1d8fe1",
  Logo: "https://res.cloudinary.com/dag73dhpl/image/upload/v1798473966/Screenshot_2026-12-28_223435_qxrone.png",
   role: { en: "RFQ Personal Project (BETA)", th: "RFQ Personal Project (BETA)" },
  type: { en: "Personal Project", th: "โปรเจกต์ส่วนตัว" },
  period: { en: "June – September 2026", th: "มิถุนายน – กันยายน 2569" },
  summary: {
    en: "A multilingual, AI-assisted Request for Quotation (RFQ) platform built with Vue.js, ASP.NET Core (C#/.NET) and Gemini API.",
    th: "แพลตฟอร์มขอใบเสนอราคา (RFQ) รองรับหลายภาษาและมี AI ช่วยทำงาน พัฒนาด้วย Vue.js, ASP.NET Core (C#/.NET) และ Gemini API",
  },
  photo: "https://res.cloudinary.com/dag73dhpl/image/upload/v1798473608/FlowStructureSmartRFQ_w8ub5g.png",
  links: [
    { label: { en: "How to use", th: "วิธีใช้งาน" }, url: "https://drive.google.com/file/d/1RcKmaNF7ZSPUwW6vg_mybwMdTW9OQZdO/view?usp=sharing" },
    { label: { en: "Source code", th: "ซอร์สโค้ด" }, url: "https://github.com/1Dev04/smart-rfq-frontend.git" },
  ],
  stats: [],
  modules: [
    {
      id: "fullstack-ai", icon: "gear",
      title: { en: "Full-Stack & AI", th: "Full-Stack และ AI" },
      desc: { en: "Vue.js, ASP.NET Core and Gemini API", th: "Vue.js, ASP.NET Core และ Gemini API" },
      tasks: [
        { en: "Designed a multilingual, AI-assisted RFQ platform", th: "ออกแบบแพลตฟอร์ม RFQ รองรับหลายภาษาและมี AI ช่วยทำงาน" },
        { en: "Built with Vue.js, ASP.NET Core (C#/.NET) and Gemini API", th: "ใช้ Vue.js, ASP.NET Core (C#/.NET) และ Gemini API" },
        { en: "Planned next: use OpenAI", th: "แผนต่อไป: ใช้ OpenAI" },
      ],
    },
    {
      id: "data", icon: "database",
      title: { en: "Data Architecture", th: "โครงสร้างข้อมูล" },
      desc: { en: "SQL Server and Neon PostgreSQL", th: "SQL Server และ Neon PostgreSQL" },
      tasks: [
        { en: "Engineered and managed dual-database environments with SQL Server and Neon PostgreSQL", th: "สร้างและดูแลระบบฐานข้อมูลสองชุดด้วย SQL Server และ Neon PostgreSQL" },
      ],
    },
    {
      id: "cloud-security", icon: "link",
      title: { en: "Cloud & Security", th: "Cloud และความปลอดภัย" },
      desc: { en: "Azure, Entra ID and API docs", th: "Azure, Entra ID และเอกสาร API" },
      tasks: [
        { en: "Managed Azure cloud infrastructure", th: "ดูแลโครงสร้างพื้นฐานบน Azure Cloud" },
        { en: "Integrated Microsoft Entra ID and secure Cookie Authentication", th: "เชื่อมต่อ Microsoft Entra ID และ Cookie Authentication ที่ปลอดภัย" },
        { en: "Set up Swagger UI for API documentation", th: "ใช้ Swagger UI จัดทำเอกสาร API" },
      ],
    },
  ],
  tech: [
    { label: "Vue.js", cat: "Frontend", color: "#22c55e" },
    { label: "ASP.NET Core", cat: "Backend", color: "#7c3aed" },
    { label: "C#", cat: "Backend", color: "#8b5cf6" },
    { label: "SQL Server", cat: "Database", color: "#ef4444" },
    { label: "Neon PostgreSQL", cat: "Database", color: "#34d399" },
    { label: "Cloudinary", cat: "Storage", color: "#60a5fa" },
    { label: "Microsoft Azure", cat: "Cloud", color: "#0078d4" },
    { label: "Microsoft Entra ID", cat: "Auth", color: "#06b6d4" },
    { label: "Cookie Authentication", cat: "Auth", color: "#f97316" },
    { label: "Gemini API", cat: "AI", color: "#3b82f6" },
    { label: "Swagger UI", cat: "API", color: "#84cc16" },
  ],
};