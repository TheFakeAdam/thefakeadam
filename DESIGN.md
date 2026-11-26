# Portfolio design direction

- **Source of truth:** the design canvas "thefakeadam — Portfolio Design Canvas" (claude.ai artifact): loader, statue, desktop landing, mobile hero, legal page.
- **System (llm-council, unanimous):** Vercel-style restraint. Black `#000` / `#0a0a0a`, grays, 1px hairlines at ~10% white, Geist + Geist Mono (self-hosted via `@fontsource-variable`), mono section indices (`01 / Projets`), no shadows, no blur. Runner-up: Linear.
- **One expressive element:** thick dark-gray ink. It is the only thing that curves or moves a lot: loader word, statue fill/drain, portrait drips, section drip edge, contact pool. UI motion stays short ease-out; one spring (`--spring`) for the statue.
- **Loader:** "ABDEL" fills with ink while each letter's ASCII byte lights up; a binary counter and three intro lines. Pure CSS timeline (~1.8 s), skippable, plays once per visit, hidden for `prefers-reduced-motion`.
- **Statue:** Abdel seen from behind at his desk (swept-back wavy hair, beard edges, headphones round the neck, black shirt), hand-drawn SVG, no 3D. Loops until the visitor presses fill/drain.
- **Portrait:** the approved black-and-white photo (`public/art/portrait.webp`). Never use Adam's reference selfies.
- **Names:** "Adam" is only a username. Use Abdelrahman, or Abdel where space is short.
- **Languages:** French (default), English, Arabic (RTL, Noto Sans Arabic, no negative tracking).
- **Privacy:** no cookies, no trackers, no third-party requests. Before launch, fill the host details and log retention in `packages/i18n/src/legal.ts`.
