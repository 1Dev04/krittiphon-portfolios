import { useEffect, useState } from "react";

/**
 * บอกว่าตอนนี้เลื่อนถึง section ไหน ใช้ไฮไลต์เมนูใน Navbar
 * ids ต้องเรียงตามลำดับบนหน้าเว็บ (บนลงล่าง)
 * เลือกตัวล่างสุดที่ขอบบนเลยกลางจอค่อนบนแล้ว จึงใช้กับ sticky overlap (Q&A → Contact) ได้
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|");
    let raf = 0;
    const check = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let found = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      setActive(found);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [key]);

  return active;
}