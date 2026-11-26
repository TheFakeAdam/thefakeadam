import { useRef, useState } from "react";
import { portfolio, type Locale } from "@thefakeadam/i18n";
import { Icon } from "./Icon";
import { usePauseOffscreen } from "./usePauseOffscreen";

// Abdel seen from behind, as a stone statue at his desk. The ink level is a CSS transform on one
// group: a CSS keyframe loop until the visitor takes over, then a springy transition (styles.css, "Statue").
const wave =
  "M-600 10 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4 c50 -18 100 -18 150 -4 s100 20 150 4";

const shapes = {
  hair: "M288 320 C278 268 298 228 334 214 C357 205 387 206 410 218 C440 233 450 270 442 318 C440 350 436 380 432 402 C430 416 426 426 420 434 C413 426 405 420 396 422 C384 428 372 430 360 428 C348 430 336 428 324 422 C315 420 307 426 300 434 C294 426 290 416 288 402 C285 378 286 348 288 320 Z",
  earL: "M296 342 C284 338 278 352 280 368 C282 384 290 394 300 394 Z",
  earR: "M434 342 C446 338 452 352 450 368 C448 384 440 394 430 394 Z",
  beardL: "M300 394 C298 412 304 428 316 438 L326 432 C314 422 306 410 302 394 Z",
  beardR: "M430 394 C432 412 426 428 414 438 L404 432 C416 422 424 410 428 394 Z",
  neck: "M330 426 L400 426 L410 482 L320 482 Z",
  torso:
    "M320 482 C282 490 232 496 198 516 C172 530 160 560 154 604 L140 830 L590 830 L576 604 C570 560 558 530 532 516 C498 496 448 490 410 482 Z",
  armL: "M198 516 C162 534 140 584 132 654 C127 704 130 760 136 830 L180 830 C178 760 182 660 198 564 Z",
  armR: "M532 516 C568 534 590 584 598 654 C603 704 600 760 594 830 L550 830 C552 760 548 660 532 564 Z",
  collar: "M310 474 C332 462 398 462 420 474 L428 500 C402 490 328 490 302 500 Z",
  band: "M296 496 C298 462 330 452 365 452 C400 452 432 462 434 496 L420 498 C418 472 396 466 365 466 C334 466 312 472 310 498 Z",
};
const fills: Record<keyof typeof shapes, string> = {
  torso: "url(#st-shirt)",
  armL: "url(#st-shirt)",
  armR: "url(#st-shirt)",
  neck: "url(#st-skin)",
  collar: "url(#st-shirt)",
  earL: "url(#st-skin)",
  earR: "url(#st-skin)",
  beardL: "#3b3a37",
  beardR: "#3b3a37",
  hair: "url(#st-hair)",
  band: "url(#st-gear)",
};
const cups = [292, 438];
const code: [string, string][] = [
  ["const abdel = {", "#9a9a9a"],
  ["  role: 'fullstack',", "#9a9a9a"],
  ["  stack: ['ts', 'pg'],", "#9a9a9a"],
  ["  stage: 0b1100,", "#9a9a9a"],
  ["  // 12 semaines", "#5e5e5e"],
  ["}", "#9a9a9a"],
  ["deploy(abdel)", "#9a9a9a"],
  ["▍", "#ededed"],
];

export function Statue({ locale }: { locale: Locale }) {
  const t = portfolio[locale].statue;
  const [mode, setMode] = useState<"auto" | "full" | "empty">("auto");
  const ref = usePauseOffscreen<HTMLElement>();
  const ink = useRef<SVGGElement>(null);
  const full = mode === "full";
  // Freeze the ink where the loop left it, then let the spring transition carry it from there.
  const toggle = () => {
    const g = ink.current;
    if (g) {
      g.style.transform = getComputedStyle(g).transform;
      requestAnimationFrame(() => requestAnimationFrame(() => (g.style.transform = "")));
    }
    setMode(full ? "empty" : "full");
  };
  return (
    <figure ref={ref} className="statue">
      <svg viewBox="0 0 720 820" role="img" aria-label={t.alt}>
        <defs>
          <radialGradient id="st-skin" cx=".4" cy=".2" r=".9">
            <stop offset="0" stopColor="#c9c8c3" />
            <stop offset=".4" stopColor="#8e8d88" />
            <stop offset=".8" stopColor="#4b4a47" />
            <stop offset="1" stopColor="#2a2a29" />
          </radialGradient>
          <radialGradient id="st-shirt" cx=".45" cy=".05" r="1">
            <stop offset="0" stopColor="#8b8a86" />
            <stop offset=".45" stopColor="#55544f" />
            <stop offset="1" stopColor="#1c1c1b" />
          </radialGradient>
          <radialGradient id="st-hair" cx=".5" cy=".1" r=".85">
            <stop offset="0" stopColor="#8a8984" />
            <stop offset=".5" stopColor="#454441" />
            <stop offset="1" stopColor="#1d1d1c" />
          </radialGradient>
          <linearGradient id="st-gear" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a4a4a" />
            <stop offset=".5" stopColor="#151515" />
            <stop offset="1" stopColor="#2c2c2c" />
          </linearGradient>
          <linearGradient
            id="st-ink"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="-10"
            x2="0"
            y2="830"
          >
            <stop offset="0" stopColor="#8c8c8c" />
            <stop offset=".02" stopColor="#2b2b2b" />
            <stop offset=".2" stopColor="#080808" />
            <stop offset=".45" stopColor="#1c1c1c" />
            <stop offset=".7" stopColor="#090909" />
            <stop offset="1" stopColor="#141414" />
          </linearGradient>
          <radialGradient id="st-glow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff" stopOpacity=".16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <filter id="st-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".9"
              numOctaves="2"
              seed="7"
              result="n"
            />
            <feColorMatrix in="n" type="saturate" values="0" result="g" />
            <feComponentTransfer in="g" result="ga">
              <feFuncA type="linear" slope=".45" />
            </feComponentTransfer>
            <feComposite in="ga" in2="SourceGraphic" operator="in" result="t" />
            <feBlend in="SourceGraphic" in2="t" mode="multiply" />
          </filter>
          <filter id="st-goo" x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b" />
            <feColorMatrix
              in="b"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="g"
            />
            <feComposite in="SourceGraphic" in2="g" operator="atop" />
          </filter>
          <clipPath id="st-clip">
            {Object.entries(shapes).map(([k, d]) => (
              <path key={k} d={d} />
            ))}
            {cups.map((cx) => (
              <ellipse key={cx} cx={cx} cy="506" rx="22" ry="30" />
            ))}
          </clipPath>
        </defs>

        <rect x="70" y="100" width="590" height="300" rx="12" fill="#0b0b0b" stroke="#2b2b2b" />
        <rect x="82" y="112" width="566" height="276" rx="4" fill="#040404" />
        <g className="statue-code" fontSize="13">
          {code.map(([line, color], i) => (
            <g key={line}>
              <text x="98" y={146 + i * 26} fill="#4d4d4d">
                {String(i + 1).padStart(2, "0")}
              </text>
              <text x="126" y={146 + i * 26} fill={color} xmlSpace="preserve">
                {line}
              </text>
            </g>
          ))}
        </g>
        <g className="statue-code" fontSize="10">
          <text x="466" y="134" fill="#6b6b6b">
            Accueil
          </text>
          <text x="556" y="134" fill="#6b6b6b">
            Projets
          </text>
        </g>
        <rect x="466" y="142" width="76" height="118" rx="3" fill="#0d0d0d" stroke="#3a3a3a" />
        <rect x="474" y="152" width="40" height="6" rx="3" fill="#5a5a5a" />
        <rect x="474" y="166" width="60" height="30" rx="3" fill="#1c1c1c" />
        <rect x="474" y="204" width="52" height="4" rx="2" fill="#2e2e2e" />
        <rect x="474" y="214" width="44" height="4" rx="2" fill="#2e2e2e" />
        <rect
          x="556"
          y="142"
          width="80"
          height="118"
          rx="3"
          fill="#0d0d0d"
          stroke="#bdbdbd"
          strokeWidth="1.2"
        />
        <path
          d="M566 236 C580 170 610 250 626 172"
          fill="none"
          stroke="#d0d0d0"
          strokeWidth="1.5"
        />
        <path d="M566 236 584 204M626 172 610 212" stroke="#6b6b6b" />
        <rect x="563" y="233" width="6" height="6" fill="#000" stroke="#ededed" />
        <rect x="623" y="169" width="6" height="6" fill="#000" stroke="#ededed" />
        <path d="M598 280 L598 300 L603 295 L607 304 L610 302 L606 293 L613 293 Z" fill="#ededed" />
        <rect x="612" y="300" width="36" height="16" rx="8" fill="#ededed" />
        <text x="630" y="311" textAnchor="middle" className="statue-code" fontSize="9" fill="#000">
          Abdel
        </text>
        <rect x="30" y="560" width="670" height="24" fill="#151515" stroke="#2e2e2e" />
        <ellipse cx="365" cy="310" rx="250" ry="210" fill="url(#st-glow)" />

        <g filter="url(#st-grain)">
          {Object.entries(shapes).map(([k, d]) => (
            <path key={k} d={d} fill={fills[k as keyof typeof shapes]} />
          ))}
          {cups.map((cx) => (
            <ellipse key={cx} cx={cx} cy="506" rx="22" ry="30" fill="url(#st-gear)" />
          ))}
        </g>
        <g fill="none" strokeLinecap="round">
          <g stroke="#232322" strokeWidth="2.2" opacity=".75">
            <path d="M365 212 C350 250 342 300 344 350M340 218 C318 250 306 300 310 360M392 216 C410 250 420 300 416 360M318 236 C300 270 294 320 298 380M414 234 C432 268 438 320 432 380M352 214 C338 270 330 340 336 420M378 214 C392 270 400 340 394 420" />
          </g>
          <path
            stroke="#b3b2ad"
            strokeWidth="1.1"
            opacity=".5"
            d="M358 214 C346 256 340 300 342 340M384 216 C398 254 406 300 404 344M328 226 C312 262 304 300 306 344"
          />
          <path
            stroke="#1c1c1b"
            strokeWidth="1.6"
            opacity=".7"
            d="M365 500 C366 600 364 700 365 830M210 540 C280 528 450 528 520 540M268 560 C300 590 318 640 312 700M462 560 C430 590 412 640 418 700M180 600 C186 640 184 690 178 740M550 600 C544 640 546 690 552 740"
          />
          <path d={shapes.hair} stroke="#e8e8e8" strokeWidth="1.4" opacity=".35" />
        </g>

        <g clipPath="url(#st-clip)">
          <g ref={ink} className="statue-ink" data-mode={mode}>
            <rect x="-10" y="40" width="740" height="900" fill="url(#st-ink)" />
            <g filter="url(#st-goo)">
              <path className="ink-wave" d={`${wave} V70 H-600 Z`} fill="url(#st-ink)" />
              <circle className="ink-bob" cx="250" cy="12" r="20" fill="url(#st-ink)" />
              <circle className="ink-bob b2" cx="370" cy="8" r="26" fill="url(#st-ink)" />
              <circle className="ink-bob b3" cx="500" cy="14" r="18" fill="url(#st-ink)" />
            </g>
            <path
              className="ink-wave"
              d={wave}
              fill="none"
              stroke="#dcdcdc"
              strokeWidth="2"
              opacity=".7"
            />
            <path
              d="M240 30h22v800h-22zM300 30h7v800h-7z"
              fill="#fff"
              opacity=".06"
              transform="skewX(-10)"
            />
          </g>
        </g>
        <path
          d="M0 800 C120 782 230 790 365 784 C500 778 610 790 720 798 V820 H0 Z"
          fill="#0d0d0d"
        />
        <path
          d="M0 800 C120 782 230 790 365 784 C500 778 610 790 720 798"
          fill="none"
          stroke="#7a7a7a"
          strokeWidth="1.2"
          opacity=".6"
        />
      </svg>
      <figcaption className="statue-caption mono" aria-hidden="true">
        <span>{t.caption[0]}</span>
        <span>{t.caption[1]}</span>
      </figcaption>
      <button type="button" className="pill statue-toggle" aria-pressed={full} onClick={toggle}>
        <Icon name="waves" size={18} />
        {full ? t.drain : t.fill}
      </button>
    </figure>
  );
}
