import { useEffect, useRef, useState } from "react";
import { portfolio, type Locale } from "@thefakeadam/i18n";

// The whole intro runs in CSS (styles.css, "Loader"), so it plays and leaves even without JS.
// JS only drives the binary counter, the skip button and unmounting.
const letters = [
  { c: "A", x: 120, byte: "01000001" },
  { c: "B", x: 340, byte: "01000010" },
  { c: "D", x: 565, byte: "01000100" },
  { c: "E", x: 785, byte: "01000101" },
  { c: "L", x: 975, byte: "01001100" },
];
const wave =
  "M-600 12 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4";

let played = false;

export function Loader({ locale }: { locale: Locale }) {
  const t = portfolio[locale].loader;
  const [show, setShow] = useState(!played);
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!show) return;
    played = true;
    const fill = root.current
      ?.getAnimations({ subtree: true })
      .find((a) => (a as CSSAnimation).animationName === "ld-fill");
    let raf = 0;
    const tick = () => {
      const time = Number(fill?.currentTime ?? 0);
      const total = Number(fill?.effect?.getComputedTiming().duration ?? 1);
      const p = Math.min(100, Math.round((time / total) * 100));
      if (counter.current) counter.current.textContent = p.toString(2).padStart(7, "0");
      if (p < 100 && fill?.playState === "running") raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show]);

  if (!show) return null;
  return (
    <div
      ref={root}
      className="loader"
      onAnimationEnd={(e) => e.animationName === "ld-out" && setShow(false)}
    >
      <div className="loader-top">
        <span className="mono muted">thefakeadam.fr</span>
        <button type="button" className="pill" onClick={() => setShow(false)}>
          {t.skip}
        </button>
      </div>
      <svg className="loader-word" viewBox="0 0 1100 400" role="img" aria-label="ABDEL">
        <defs>
          <clipPath id="ld-letters">
            {letters.map((l) => (
              <text key={l.x} x={l.x} y="300">
                {l.c}
              </text>
            ))}
          </clipPath>
          <linearGradient id="ld-ink" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d6d6d6" />
            <stop offset=".04" stopColor="#6a6a6a" />
            <stop offset=".3" stopColor="#2b2b2b" />
            <stop offset=".6" stopColor="#4a4a4a" />
            <stop offset="1" stopColor="#1c1c1c" />
          </linearGradient>
        </defs>
        <g className="loader-shell">
          {letters.map((l) => (
            <text key={l.x} x={l.x} y="300">
              {l.c}
            </text>
          ))}
        </g>
        <g clipPath="url(#ld-letters)">
          <g className="ld-level">
            <path className="ld-wave" d={`${wave} V420 H-600 Z`} fill="url(#ld-ink)" />
            <path
              className="ld-wave"
              d={wave}
              fill="none"
              stroke="#d6d6d6"
              strokeWidth="2.5"
              opacity=".75"
            />
          </g>
        </g>
        <g className="loader-bytes">
          {letters.map((l, i) => (
            <text key={l.x} x={l.x} y="358" style={{ animationDelay: `${0.15 + i * 0.22}s` }}>
              {l.byte}
            </text>
          ))}
        </g>
      </svg>
      <div className="loader-foot">
        <ol className="loader-lines mono">
          {[...t.lines, t.loading].map((line, i) => (
            <li key={line} style={{ animationDelay: `${0.05 + i * 0.28}s` }}>
              <span aria-hidden="true">&gt; </span>
              {line}
            </li>
          ))}
        </ol>
        <div className="loader-count" dir="ltr">
          <span ref={counter} className="mono">
            0000000
          </span>
          <span className="mono muted">{t.counter}</span>
          <span className="loader-bar" />
        </div>
      </div>
    </div>
  );
}
