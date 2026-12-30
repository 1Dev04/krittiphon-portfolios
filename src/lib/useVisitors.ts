import { useEffect, useState } from "react";
import { ref, get, update, increment, serverTimestamp, query, orderByKey, startAt, endAt } from "firebase/database";
import { db, ensureUser } from "./firebase";

export type Visitor = {
  id: string;
  day: string;
  t: number;
  dev: string;
  lang: string;
  from: string;
};

export type DayStat = {
  day: string;
  count: number;
  visitors: Visitor[];
};

export type VisitorStats = {
  today: number;
  total: number;
  days: DayStat[];
  recent: Visitor[];
};

const DAYS = 7;

const bkk = (back = 0): string => {
  const date = new Date(Date.now() - back * 86_400_000);

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
};

function describe() {
  const ua = navigator.userAgent;
  const dev = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  let from = "";
  try { from = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch { /* ignore */ }
  return {
    dev: `${dev} · ${br}`,
    ...(navigator.language ? { lang: navigator.language.slice(0, 12) } : {}),
    ...(from ? { from: from.slice(0, 40) } : {}),
  };
}

export function useVisitors() {
  const [stats, setStats] = useState<VisitorStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const user = await ensureUser();
      const today = bkk();
      const visitorPath = `daily/${today}/${user.uid}`;

      // เขียนพร้อมกันทั้งชุด: ถ้าเข้าซ้ำ Rules จะปฏิเสธ ยอดจึงไม่เพิ่ม
      try {
        await update(ref(db, "views"), {
          [visitorPath]: { t: serverTimestamp(), ...describe() },
          count: increment(1),
        });
      } catch (error) {
        // ถ้ามีรายการของวันนี้อยู่แล้ว แปลว่าเป็นการเข้าซ้ำตามปกติ
        const existing = await get(ref(db, `views/${visitorPath}`)).catch(() => null);
        if (!existing?.exists()) console.error("[Visitors] Write failed:", error);
      }

      const snap = await get(
        query(ref(db, "views/daily"), orderByKey(), startAt(bkk(DAYS - 1)), endAt(today))
      );

      const raw = (snap.val() ?? {}) as Record<string, Record<string, any>>;

      const days: DayStat[] = Array.from({ length: DAYS }, (_, i) => bkk(DAYS - 1 - i)).map((day) => {
        const visitors: Visitor[] = Object.entries(raw[day] ?? {})
          .map(([id, v]) => ({
            id,
            day,
            t: typeof v === "object" ? Number(v?.t) || 0 : 0,
            dev: v?.dev ?? "",
            lang: v?.lang ?? "",
            from: v?.from ?? "",
          }))
          .sort((a, b) => b.t - a.t);
        return { day, count: visitors.length, visitors };
      });

      const recent = days
        .flatMap((d) => d.visitors)
        .filter((v) => v.t)
        .sort((a, b) => b.t - a.t)
        .slice(0, 8);

      const counter = Number((await get(ref(db, "views/count"))).val()) || 0;
      const sum7 = days.reduce((a, d) => a + d.count, 0);

      if (cancelled) return;

      setStats({
        today: days[DAYS - 1].count,
        total: Math.max(counter, sum7),
        days,
        recent,
      });
    })().catch(console.error);

    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
}

export function sparkPoints(counts: number[]): [number, number][] {
  const c = counts.length > 1 ? counts : [0, 0];
  const max = Math.max(...c, 1);
  return c.map((v, i) => [2 + (i * 92) / (c.length - 1), 30 - (v / max) * 24]);
}