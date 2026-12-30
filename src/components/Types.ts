export type Txt = { en: string; th: string };
export type ModuleIcon = "database" | "chart" | "gear" | "link" | "rocket";
export type ExpModule = { id: string; icon: ModuleIcon; title: Txt; desc: Txt; tasks: Txt[] };

export type ExpLink = { label: Txt; url: string };

export type Experience = {
  id: string;
  company: string;
  brandColor: string;
  role: Txt;
  type: Txt;
  period: Txt;
  summary: Txt;
  Logo: string;
  photo?: string | Txt; // URL รูป (ใช้ Txt ถ้ารูปแยกตามภาษา)
  links?: ExpLink[]; // ปุ่มลิงก์ (ว่าง = ไม่แสดง)
  architecture?: Txt;
  stats: { value: string; label: Txt; sub: Txt }[];
  modules: ExpModule[];
  tech: { label: string; cat: string; color: string }[];
  result?: { text: Txt; value: string; suffix: Txt };
};