import { usePauseOffscreen } from "./usePauseOffscreen";

// Static and slow ink shapes for the sections. Decorative only: aria-hidden everywhere.

const drip = (x: number, len: number) =>
  `L${x - 22} 20 C${x - 8} 22 ${x - 10} ${len - 14} ${x - 10} ${len - 6} A10 10 0 0 0 ${x + 10} ${len - 6} C${x + 10} ${len - 14} ${x + 8} 22 ${x + 22} 20`;

/** Thick drips hanging from the top edge of a section. */
export function DripEdge() {
  const d = `M0 0 V20 ${[
    [120, 70],
    [380, 40],
    [520, 100],
    [860, 55],
    [1100, 85],
    [1320, 35],
  ]
    .map(([x, l]) => drip(x, l))
    .join(" ")} L1440 20 V0 Z`;
  return (
    <svg className="drip-edge" aria-hidden="true" viewBox="0 0 1440 110" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ink-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset=".75" stopColor="#0d0d0d" />
          <stop offset="1" stopColor="#303030" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#ink-edge)" />
    </svg>
  );
}

/** Drips sliding down over the top of the portrait. */
export function PortraitDrips() {
  return (
    <svg className="portrait-drips" aria-hidden="true" viewBox="0 0 520 160">
      <defs>
        <linearGradient id="ink-drip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050505" />
          <stop offset=".8" stopColor="#121212" />
          <stop offset="1" stopColor="#2a2a2a" />
        </linearGradient>
      </defs>
      <rect width="520" height="18" fill="url(#ink-drip)" />
      <path
        className="drip"
        d="M60 0 C60 60 66 92 66 104 A10 10 0 0 0 86 104 C86 92 92 60 92 0 Z"
        fill="url(#ink-drip)"
      />
      <path
        className="drip d2"
        d="M170 0 C172 30 176 44 176 52 A8 8 0 0 0 192 52 C192 44 196 30 198 0 Z"
        fill="url(#ink-drip)"
      />
      <path
        className="drip d3"
        d="M300 0 C300 80 308 128 308 140 A11 11 0 0 0 330 140 C330 128 338 80 338 0 Z"
        fill="url(#ink-drip)"
      />
      <path
        className="drip"
        d="M430 0 C432 40 436 62 436 70 A8 8 0 0 0 452 70 C452 62 456 40 458 0 Z"
        fill="url(#ink-drip)"
      />
    </svg>
  );
}

const poolWave =
  "M-480 90 c80 -30 160 -30 240 -6 s160 30 240 6 c80 -30 160 -30 240 -6 s160 30 240 6 c80 -30 160 -30 240 -6 s160 30 240 6 c80 -30 160 -30 240 -6 s160 30 240 6 c80 -30 160 -30 240 -6 s160 30 240 6";

/** The pool of ink the contact section ends in. */
export function InkPool() {
  const ref = usePauseOffscreen<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      className="ink-pool"
      aria-hidden="true"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="ink-pool" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="200">
          <stop offset="0" stopColor="#7d7d7d" />
          <stop offset=".07" stopColor="#262626" />
          <stop offset=".4" stopColor="#0b0b0b" />
          <stop offset="1" stopColor="#151515" />
        </linearGradient>
        <filter id="ink-goo" x="-5%" y="-60%" width="110%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </defs>
      <rect y="130" width="1440" height="70" fill="url(#ink-pool)" />
      <g filter="url(#ink-goo)">
        <path className="pool-wave" d={`${poolWave} V150 H-480 Z`} fill="url(#ink-pool)" />
        <circle className="ink-bob" cx="220" cy="112" r="30" fill="url(#ink-pool)" />
        <circle className="ink-bob b2" cx="640" cy="116" r="40" fill="url(#ink-pool)" />
        <circle className="ink-bob b3" cx="1010" cy="110" r="26" fill="url(#ink-pool)" />
        <circle className="ink-bob b2" cx="1300" cy="114" r="34" fill="url(#ink-pool)" />
      </g>
      <path
        className="pool-wave"
        d={poolWave}
        fill="none"
        stroke="#d9d9d9"
        strokeWidth="1.5"
        opacity=".55"
      />
    </svg>
  );
}
