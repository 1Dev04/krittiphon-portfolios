import { useState } from "react";
import type { Visitor, VisitorStats } from "./useVisitors";

const ADJ = ["Curious", "Swift", "Calm", "Bright", "Brave", "Quiet", "Lucky", "Witty"];
const ANI = ["Fox", "Otter", "Panda", "Owl", "Koala", "Falcon", "Tiger", "Whale"];
const hash = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const alias = (id: string) => { const h = hash(id); return `${ADJ[h % ADJ.length]} ${ANI[(h >> 3) % ANI.length]}`; };
const hhmm = (t: number) =>
  t ? new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" }) : "–";

const ago = (t: number, th: boolean) => {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return th ? "เมื่อสักครู่" : "just now";
  if (m < 60) return th ? `${m} นาทีที่แล้ว` : `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return th ? `${h} ชม.ที่แล้ว` : `${h} h ago`;
  const d = Math.floor(h / 24);
  return th ? `${d} วันที่แล้ว` : `${d} d ago`;
};

const dayLabel = (day: string) => {
  const d = new Date(`${day}T00:00:00+07:00`);
  return {
    wd: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Asia/Bangkok" }),
    dm: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Bangkok" }),
  };
};

/** จุดสำหรับกราฟเส้นเล็กในแถบสถิติ (viewBox 96x34) */
export function sparkPoints(counts: number[]): [number, number][] {
  const c = counts.length > 1 ? counts : [0, 0];
  const max = Math.max(...c, 1);
  return c.map((v, i) => [2 + (i * 92) / (c.length - 1), 30 - (v / max) * 24]);
}

const T = {
  en: { title: "Visitors", sub: "Last 7 days · tap a bar to see who came", latest: "Latest visitors",
        on: "Visitors on", none: "No visits yet", anon: "Names are anonymous aliases" },
  th: { title: "ผู้เข้าชม", sub: "7 วันล่าสุด · แตะแท่งกราฟเพื่อดูว่าใครเข้ามา", latest: "ผู้เข้าชมล่าสุด",
        on: "ผู้เข้าชมวันที่", none: "ยังไม่มีผู้เข้าชม", anon: "ชื่อเป็นนามแฝงที่สุ่มจาก uid" },
};

function Row({ v, right }: { v: Visitor; right: string }) {
  const name = alias(v.id);
  const meta = [v.dev, v.lang, v.from && `via ${v.from}`].filter(Boolean).join(" · ") || "—";
  return (
    <li className="vp-row">
      <span className="vp-av" style={{ background: `hsl(${hash(v.id) % 360} 70% 58%)` }} aria-hidden>{name[0]}</span>
      <div><b>{name}</b><small>{meta}</small></div>
      <time>{right}</time>
    </li>
  );
}

export default function VisitorsPanel({ stats, lang = "en" }: { stats: VisitorStats | null; lang?: "en" | "th" }) {
  const t = T[lang];
  const [picked, setPicked] = useState<number | null>(null);
  const days = stats?.days ?? [];
  const sel = picked ?? days.length - 1;
  const max = Math.max(...days.map(d => d.count), 1);
  const cur = days[sel];

  return (
    <div className="pf-in vp">
      <style>{`
        .vp { padding-top:clamp(28px,5vw,56px); }
        .vp-head h2 { margin:0; font-size:clamp(17px,1.8vw,21px); font-weight:700; }
        .vp-head p { margin:4px 0 16px; font-size:12px; color:var(--muted); }
        .vp-grid { display:grid; grid-template-columns:minmax(0,1.5fr) minmax(0,1fr); gap:14px; }
        .vp-card { padding:18px; border-radius:16px; background:var(--glass); border:1px solid var(--glass-b);
          backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
        .vp-card h3 { margin:0 0 12px; font-size:13px; font-weight:700; }
        .vp-chart { display:flex; align-items:flex-end; gap:8px; height:170px; margin-bottom:16px; }
        .vp-col { flex:1; min-width:0; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:4px;
          background:none; border:0; padding:0; cursor:pointer; color:var(--muted); font-family:inherit; }
        .vp-n { font-size:11px; font-weight:700; color:var(--text); }
        .vp-bar { width:100%; max-width:44px; border-radius:8px 8px 3px 3px; background:var(--glass-b); transition:height .4s ease, background .2s; }
        .vp-col:hover .vp-bar { background:var(--ac); opacity:.7; }
        .vp-col.on .vp-bar { background:var(--ac); opacity:1; box-shadow:0 0 14px var(--glow); }
        .vp-d { font-size:10px; line-height:1.25; text-align:center; }
        .vp-d b { display:block; font-size:10.5px; color:var(--text); }
        .vp-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px; max-height:300px; overflow-y:auto; }
        .vp-row { display:flex; align-items:center; gap:10px; }
        .vp-row > div { flex:1; min-width:0; }
        .vp-row b { display:block; font-size:12.5px; font-weight:600; }
        .vp-row small { display:block; font-size:11px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .vp-row time { font-size:11px; color:var(--muted); white-space:nowrap; }
        .vp-av { width:30px; height:30px; flex-shrink:0; border-radius:50%; display:grid; place-items:center; font-size:12px; font-weight:800; color:#06110a; }
        .vp-empty { margin:0; font-size:12px; color:var(--muted); }
        .vp-note { margin:12px 0 0; font-size:10.5px; color:var(--muted); }
        @media (max-width:820px) { .vp-grid { grid-template-columns:1fr; } }
        @media (prefers-reduced-motion:reduce) { .vp-bar { transition:none; } }
      `}</style>

      <div className="vp-head"><h2>{t.title}</h2><p>{t.sub}</p></div>

      <div className="vp-grid">
        <div className="vp-card">
          <div className="vp-chart" role="group" aria-label={t.title}>
            {days.map((d, i) => {
              const l = dayLabel(d.day);
              return (
                <button key={d.day} type="button" className={"vp-col" + (i === sel ? " on" : "")}
                  aria-pressed={i === sel} onClick={() => setPicked(i)}>
                  <span className="vp-n">{d.count}</span>
                  <span className="vp-bar" style={{ height: d.count ? Math.max(8, Math.round((d.count / max) * 110)) : 3 }} />
                  <span className="vp-d"><b>{l.wd}</b>{l.dm}</span>
                </button>
              );
            })}
          </div>

          {cur && (
            <>
              <h3>{t.on} {dayLabel(cur.day).dm} ({cur.count})</h3>
              {cur.visitors.length ? (
                <ul className="vp-list">
                  {cur.visitors.map(v => <Row key={v.id} v={v} right={hhmm(v.t)} />)}
                </ul>
              ) : <p className="vp-empty">{t.none}</p>}
            </>
          )}
        </div>

        <div className="vp-card">
          <h3>{t.latest}</h3>
          {stats?.recent.length ? (
            <ul className="vp-list">
              {stats.recent.map(v => <Row key={v.day + v.id} v={v} right={ago(v.t, lang === "th")} />)}
            </ul>
          ) : <p className="vp-empty">{t.none}</p>}
          <p className="vp-note">{t.anon}</p>
        </div>
      </div>
    </div>
  );
}