import { useEffect, useState } from "react";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Odometer({ value }: { value?: number | null }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (value == null) { setReady(false); return; }
    if (reduced()) { setReady(true); return; }
    // รอ 1 เฟรมให้เลข 0 วาดก่อน แล้วค่อยหมุนไปค่าจริง
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, [value]);

  if (value == null) return <>—</>;

  const chars = value.toLocaleString("en-US").split("");

  return (
    <span className="od" aria-label={value.toLocaleString()}>
      <style>{`
        .od { display:inline-flex; font-variant-numeric:tabular-nums; }
        .od-d { display:inline-block; height:1.2em; overflow:hidden; }
        .od-s { display:flex; flex-direction:column; transition:transform 1.2s cubic-bezier(.2,.8,.2,1); }
        .od-s i { display:block; height:1.2em; line-height:1.2em; font-style:normal; }
        .od-c { line-height:1.2em; }
        @media (prefers-reduced-motion:reduce) { .od-s { transition:none; } }
      `}</style>
      {chars.map((ch, i) => {
        const fromRight = chars.length - 1 - i;
        if (!/\d/.test(ch)) return <span key={`c${fromRight}`} className="od-c" aria-hidden>{ch}</span>;
        const d = ready ? Number(ch) : 0;
        return (
          <span key={`d${fromRight}`} className="od-d" aria-hidden>
            <span className="od-s" style={{ transform: `translateY(-${d * 10}%)`, transitionDelay: `${fromRight * 90}ms` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <i key={n}>{n}</i>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}