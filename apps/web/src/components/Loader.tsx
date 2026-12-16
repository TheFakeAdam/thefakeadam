import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { rememberPreference } from "../lib/consent";

// The whole intro runs in CSS (styles.css, "Loader"), so it plays and leaves even without JS.
// JS only drives the binary counter, the skip button and unmounting. It plays once per session
// (sessionStorage), or once per 6 months with consent; the inline script in __root hides it before paint.
const letters = [
  { c: "A", x: 120, byte: "01000001" },
  { c: "B", x: 340, byte: "01000010" },
  { c: "D", x: 565, byte: "01000100" },
  { c: "E", x: 785, byte: "01000101" },
  { c: "L", x: 975, byte: "01001100" },
];
let played = false;
const noop = () => () => {};
// Set by the inline script in __root before first paint, and stable for the page's life.
const seenBefore = () => document.documentElement.dataset.intro === "seen";

export function Loader() {
  const { t } = useTranslation();
  const [show, setShow] = useState(!played);
  const seen = useSyncExternalStore(noop, seenBefore, () => false);
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!show || seen) return;
    played = true;
    try {
      sessionStorage.setItem("intro", "1");
    } catch {}
    rememberPreference("intro", "1");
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
  }, [show, seen]);

  if (!show || seen) return null;
  return (
    <div
      ref={root}
      className="loader"
      onAnimationEnd={(e) => e.animationName === "ld-out" && setShow(false)}
    >
      <div className="loader-top">
        <span className="mono muted">thefakeadam.fr</span>
        <button type="button" className="pill" onClick={() => setShow(false)}>
          {t("loader.skip")}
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
        </defs>
        <g className="loader-shell">
          {letters.map((l) => (
            <text key={l.x} x={l.x} y="300">
              {l.c}
            </text>
          ))}
        </g>
        <g clipPath="url(#ld-letters)">
          <rect className="ld-level" width="1100" height="400" />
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
          {[...t("loader.lines", { returnObjects: true }), t("loader.loading")].map((line, i) => (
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
          <span className="mono muted">{t("loader.counter")}</span>
          <span className="loader-bar" />
        </div>
      </div>
    </div>
  );
}
