# Portfolio design direction

- **Source of truth:** the design canvas "thefakeadam — Portfolio Design Canvas" (claude.ai artifact): loader, statue, desktop landing, mobile hero, legal page.
- **System (llm-council, unanimous):** Vercel-style restraint. Black `#000` / `#0a0a0a`, grays, 1px hairlines at ~10% white, Geist + Geist Mono (self-hosted via `@fontsource-variable`), mono section indices (`01 / Projets`), no shadows, no blur. Runner-up: Linear.
- **No ink (Dec 2026):** the dark liquid (statue fill/drain, portrait drips, drip edge, contact pool, loader wave) was removed at Adam's request. Sections flow into each other with no dividers; backgrounds blend with gradients. UI motion stays short ease-out.
- **Loader:** "ABDEL" fills with a flat light-gray rise while each letter's ASCII byte lights up; a binary counter and three intro lines. Pure CSS timeline (~1.8 s), skippable, plays once per session (sessionStorage; with consent, once per 6 months), hidden for `prefers-reduced-motion`.
- **Hero:** three centred layers: the statue drawing (Abdel seen from behind at his desk, hand-drawn SVG, no 3D, slow breathing + blinking cursor), a low-opacity black scrim, then status, title, lede and CTAs centred on top.
- **Tools band:** two identical groups sliding by exactly one group, so it loops with no end or seam.
- **Portrait:** the approved black-and-white photo (`public/art/portrait.webp`). Never use Adam's reference selfies.
- **Names:** "Adam" is only a username. Use Abdelrahman, or Abdel where space is short.
- **Languages:** French (default), English, Arabic (RTL, Noto Sans Arabic, no negative tracking).
- **Privacy:** no trackers, no third-party requests. Consent banner (accept / refuse, identical buttons, non-blocking, re-askable from the footer): `consent` cookie (necessary, 6 months); with consent only, `lang` (drives the `/` redirect) and `intro` cookies (6 months). Security and cache headers in `apps/web/vite.config.ts`. Before launch, fill the host details and log retention in `packages/i18n/src/legal.ts`.
