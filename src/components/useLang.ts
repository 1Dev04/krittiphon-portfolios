import { useCallback, useEffect, useState } from "react";

export type Lang = "en" | "th";

const KEY = "portfolio-lang";
const EVT = "portfolio-lang-change";

const read = (): Lang => {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "th" || v === "en") return v;
  } catch { /* storage ถูกปิด → ใช้ค่าเริ่มต้น */ }
  return "en";
};

/**
 * ภาษาของพอร์ตโฟลิโอ (EN/TH) — จำค่าไว้ใน localStorage และซิงก์ข้ามคอมโพเนนต์/แท็บ
 * ถ้าอยากให้หน้า Profile สลับภาษาพร้อมกัน ให้เปลี่ยน
 *   const [lang, setLang] = useState<"en" | "th">("en");
 * เป็น
 *   const [lang, setLang] = useLang();
 * (ไม่จำเป็นต้องแก้ ถ้าไม่ต้องการให้ซิงก์กัน)
 */
export function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLangState] = useState<Lang>("en"); // เริ่มที่ en เพื่อไม่ให้ SSR/hydration ไม่ตรงกัน

  useEffect(() => {
    setLangState(read());
    const sync = () => setLangState(read());
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setLang = useCallback((l: Lang) => {
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
    setLangState(l);
    window.dispatchEvent(new Event(EVT));
  }, []);

  return [lang, setLang];
}