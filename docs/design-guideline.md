# Adam's Design Guideline

**Scope:** Global. Apply to every website / UI project unless Adam explicitly overrides for that project.

**Purpose:** Agents must run a fixed design → build → verify pipeline. The user should **not** have to tag skills. The agent loads and follows them.

---

## 0. Roles (non-negotiable)

| Role | Skill | Job |
| --- | --- | --- |
| **Decider** | `llm-council` | Theme choice, design tradeoffs, go/no-go after Playwright evidence |
| **Coder** | `ponytail` | Implement the laziest solution that actually works |
| **Summarizer** | `caveman` | Compress status, findings, and final report |

Ignoring these skills would just make the website worse.

### Missing-skill policy

| Skill | If missing |
| --- | --- |
| **`llm-council`** | **HARD FAIL.** Stop. Do not design or ship UI. Tell Adam that `llm-council` is required and must be installed. |
| **`ponytail`** | **SOFT FAIL.** Warn once: *Ignoring these skills would just make the website worse.* Continue, but keep implementation minimal and flag that ponytail was unavailable. |
| **`caveman`** | **SOFT FAIL.** Warn once with the same line. Continue, but keep summaries short anyway. |

Before any design work, verify these three skills resolve. Fail according to the table above.

---

## 1. Pipeline (agent-driven — do not wait for user tags)

Run in order. Skip only where this document explicitly allows it.

```
1. Gate           → llm-council / ponytail / caveman availability
2. Architecture   → read STACK.md + project idea/architecture file (§2)
3. Decide theme   → llm-council picks Apple vs awesome-design-md
4. Design         → Taste + Web Design Guidelines + chosen theme
5. Force-fetch    → image-to-code ONLY when needed (§5)
6. Motion         → animate ALL layouts; motion-framer (optional if refused) (§6)
7. Stack APIs     → context7 for latest library versions (§7)
8. Build          → ponytail implements on the STACK
9. 3D (if needed) → Three.js per §9 pipeline
10. Test          → playwright-skill captures evidence
11. Verdict       → llm-council ship / fix / redo
12. Report        → caveman summarizes
```

---

## 2. Additional standing rules (architecture & layout)

### 2.1 Stack — always `STACK.md`

**Canonical file:** `C:\Users\Adam\Desktop\STACK.md`

- Every project follows this stack documentation for frameworks, languages, API shape, auth, DB, storage, i18n, tooling, and monorepo layout.
- Do **not** invent a competing architecture (no Next-instead-of-Start, no Prisma-instead-of-Drizzle, no lodash, etc.) unless Adam explicitly overrides for that project.
- Before coding UI that touches data/auth/uploads/i18n: read the relevant `STACK.md` sections and implement against them.
- Resolve **latest** package APIs with **context7**, but keep the **choices** from `STACK.md` fixed.

**Fixed stack summary (from STACK.md — enforce):**

| Layer | Choice |
| --- | --- |
| Runtime / package manager | Bun |
| Web | TanStack Start + shadcn/ui |
| Mobile | Expo |
| API | Fastify (Bun), REST + OpenAPI |
| Auth | Better Auth (RBAC + Admin + Expo) |
| DB | PostgreSQL + Drizzle ORM |
| Validation | Zod (shared web / mobile / API) |
| Object storage | MinIO (S3-compatible) |
| Email | SMTP (Nodemailer + React Email) |
| i18n | Mandatory from first route |
| Utils | es-toolkit (never lodash) |
| Lint / format | oxlint + oxfmt (+ Husky / lint-staged) |

**Hard architecture rule from STACK.md:** no business logic in TanStack Start server functions — Start SSR/prefetch only; Fastify owns business logic.

### 2.2 Layouts & product structure — project idea / architecture file

- **Layouts, section order, page map, and product-specific structure are clarified in that project’s idea / architecture file** (whatever the project calls it: architecture doc, product brief, landing guideline, etc.).
- Do **not** invent a new information architecture when that file exists — follow it.
- Visual theme (Apple vs awesome-design-md) still comes from **llm-council** (§3); layout skeleton comes from the **project architecture file**.
- If the project has no architecture file yet: ask Adam once, or soft-propose a skeleton and wait for confirmation before building.

### 2.3 Animation — all layouts animated

- **Every layout / section must be animated** (enter, reveal, scroll, gesture, or ambient — as fits the theme).
- Static unmoving sections are a defect unless `prefers-reduced-motion` forces reduced behavior.
- Prefer `motion-framer` (§6); if refused, still animate with CSS / theme-native springs — do not ship dead layouts.
- Honor `prefers-reduced-motion` (instant or minimal motion).

---

## 3. Theme decision (llm-council)

**Question for the council every new site (or major redesign):**

> Which visual system fits this product better — **Apple Design** (`C:\Users\Adam\Desktop\apple-design.md`) or a brand from **awesome-design-md** — and why?

### Sources

| Source | Path / skill | What it is |
| --- | --- | --- |
| Apple Design | `C:\Users\Adam\Desktop\apple-design.md` | Fluid, physical motion; translucent materials; restraint; Apple-style web translation |
| awesome-design-md | skill `awesome-design-md` → `~\.agents\refs\awesome-design-md\design-md\<brand>\DESIGN.md` | Curated brand DESIGN.md files |

### Rules

1. **llm-council decides.** No default without a verdict.
2. Record: winner, runner-up, why, and what to copy into the project (e.g. root `DESIGN.md`).
3. awesome-design-md wins → copy that brand’s `DESIGN.md` and treat as token/type/component law.
4. Apple wins → `apple-design.md` is law for interaction + motion + materials; keep Taste + Web Guidelines for anti-slop.
5. One primary theme source per build — do not mix conflicting token systems.
6. Theme does **not** override `STACK.md` or the project architecture file.

---

## 4. Design skills (always use — agent invokes them)

**Do not ask the user to @-mention these.**

### 4.1 Taste — `design-taste-frontend`

Art direction, anti-slop, real references, browser-checked composition.

### 4.2 Web Design Guidelines — `C:\Users\Adam\Desktop\WebdesignSKILL.md`

Fetch latest Vercel Web Interface Guidelines from the URL inside that file; audit after substantial UI and before final council verdict.

### 4.3 Theme source (council winner)

`apple-design.md` **or** awesome-design-md brand `DESIGN.md` — see §3.

### Design output expectations

- Follow the **project architecture file** for section/layout structure.
- First viewport reads as one composition (unless architecture says dashboard).
- Brand / product name as a hero-level signal when branded.
- Real visual anchors — not empty abstract gradients as the main idea.
- No Taste-forbidden AI-slop patterns.
- A11y / interaction hygiene per Web Interface Guidelines.
- **Every layout animated** (§2.3).

---

## 5. Image-to-code — forced fetch only

Skill: `image-to-code` / `image-to-code-skill`

**Use ONLY when:**

1. A matching UI element / reference is worth reproducing, **and**
2. There is no viable way to obtain its code, **and**
3. Skipping it would degrade fidelity.

**Do NOT** use for general invention or “make it pretty.” Fold forced output into ponytail (strip bloat).

---

## 6. Animation — `motion-framer`

Skill: `motion-framer`  
Library: [motiondivision/motion](https://github.com/motiondivision/motion) (local ref: `~\.agents\refs\motion`)

1. Animate **all** layouts (§2.3).
2. Prefer Motion for interactive / interruptible motion.
3. Align motion character with the council-chosen theme (Apple rules when Apple won).
4. Latest Motion APIs via **context7**.
5. **If Motion is refused → skip the library**, not the animations: use CSS / apple-design springs. One-line note.
6. Intentional motion; no noise spam.
7. Honor `prefers-reduced-motion`.

---

## 7. Latest versions — `context7`

Skill: `context7`

For every library in design/build (TanStack, Fastify, Motion, Three.js, shadcn patterns, Playwright helpers, etc.):

1. Look up **current** docs via context7 before coding from memory.
2. Prefer current package names and imports.
3. Do not invent deprecated APIs.
4. Stack **choices** stay from `STACK.md`; only versions/APIs refresh via context7.

---

## 8. Implementation — `ponytail`

- Ponytail is the **coder**.
- YAGNI on top of STACK.md — do not add parallel stacks.
- Shortest path that still matches council-approved design + architecture file + animated layouts.
- After image-to-code force-fetches, strip bloat before merging.

---

## 9. Three.js (3D) — unlocked

**Status: ACTIVE.** Use Three.js for 3D elements when the project architecture / design calls for them.

**Canonical detailed reference (pipeline authority):**  
`C:\Users\Adam\Desktop\Projects\osos\docs\landing-page-guideline.md`

Agents must follow that document’s **design → Blender → export → compress → texture → runtime** model for any landing / marketing 3D work. Project-specific paths may differ; the **pipeline rules** below are mandatory globally unless Adam overrides.

Also use **context7** for the latest `three` API. Ponytail still applies (no unnecessary engine sprawl).

### 9.1 Mental model

```
HTML/CSS/i18n  →  structure, copy, CTAs, non-3D sections
Posters (WebP) →  instant stand-in for every 3D host
Live WebGL     →  gated Three.js scenes (hero / scissor galleries / procedural marks)
       ▲
       │  Meshopt + WebP (optimize) + Brotli/gzip (serve)
       │
 Blender .blend + export scripts → intermediate GLB → optimized shipped GLB
```

### 9.2 Render (runtime)

1. **Gate live 3D** (poster fallback otherwise): data-saver / 2G, low device memory, low CPU concurrency, in-app browsers (IG/FB/TikTok/etc.), software renderer bail, optional `?live=1|0|why` overrides. Mirror the gate used for hero preload.
2. **Lifecycle:** mount when near viewport; release when far (aggressive on compact / iOS). Cache parsed GLTF on CPU; each WebGL context uploads its **own** GPU copy (no cross-context texture sharing).
3. **Hero:** private GLB load; soft lighting / tone map; desktop bloom optional; compact skips heavy passes; on-demand frames; cap pixel ratio; `forceContextLoss` on dispose.
4. **Multi-artifact sections:** prefer **one transparent canvas + scissor views** over many WebGL contexts.
5. **Interaction:** fine-pointer grab cursor; touch keeps vertical scroll (horizontal drag on models); springs interruptible; model failure → poster/error with copy/CTAs still usable.
6. **a11y:** `prefers-reduced-motion` → instant/minimal springs; atmosphere/reveals respect it.
7. Prefer **procedural** small marks when a full GLB is unnecessary (clone materials from an already-cached model when possible).

### 9.3 Export (authoring → intermediate)

1. Author in **Blender** (editable source + textures outside the shipped tree).
2. Export intermediate **Draco GLB** into an intermediate models folder (not the Vite hashed ship folder).
3. Shared materials language where applicable: basalt (color/normal/roughness), brushed bronze, anodized/obsidian metal.
4. Keep display/screen meshes empty / named for **runtime canvas** fill when UI text must stay crisp and locale-aware.
5. Do **not** hand-edit optimized outputs under the shipped assets folder — they are pipeline products.

### 9.4 Asset compression (GLB optimize)

Offline optimize step (project equivalent of `optimize-glb`):

| Step | Rule |
| --- | --- |
| Geometry | Dispose Draco → **Meshopt** (`EXT_meshopt_compression`) |
| Mesh hygiene | weld, prune, reorder; quantize normals/UVs (positions stay float) |
| LOD | Extra LOD scene (`__L1` ~50% tris, `__L2` ~20%) for multi-artifact galleries; hero may skip LODs |
| Strip dead geo | Remove never-shown lettering/floors when labels are canvas-drawn |
| HTTP | Precompress shipped clients (Brotli + gzip); serve by `Accept-Encoding`; hashed assets immutable |

Budget-check scripts when the project has them — treat budget fail as a block before ship.

### 9.5 Texture compression

| Layer | Rule |
| --- | --- |
| **A. Authored PBR in GLB** | Baked in Blender; in optimize, PNG → **WebP** (e.g. baseColor/emissive ~q86, other maps ~q92). Keep maps small (often ≤256–512px for section art). |
| **Why WebP not KTX2 (default)** | Small maps; download size dominates; Three decodes WebP without a Basis transcoder on the page. |
| **B. Runtime canvas decals** | 2D canvas textures for plaques/marks/screens; scale 1× compact / 2× desktop; dispose with context (iOS backing-store). Prefer `MeshPhysicalMaterial` when enriching. |
| **C. Runtime canvas faces** | Locale-aware labels/screens on planes; strip baked lettering from GLB when using this path. |
| **D. Posters** | Capture WebP(+PNG fallback) frames of the live render; show before WebGL ready; SSR preload hero posters when applicable. |

### 9.6 Continuity with 2D

- Shared stage floor / atmosphere can be **2D** (canvas/CSS) — not everything needs Three.
- Hero → post-hero seam should read continuous (CSS + shared tokens).
- Non-3D sections still follow Taste + theme + **must be animated**.

### 9.7 When editing existing 3D

Change Blender source → re-export intermediate → run optimize → rebuild → **recapture posters** if framing or materials changed.

For full OSOS-specific paths, commands, and file map, read:  
`C:\Users\Adam\Desktop\Projects\osos\docs\landing-page-guideline.md`

---

## 10. Verify — `playwright-skill`

Skill: `playwright-skill`

1. Run against real UI (visible browser unless headless required).
2. Evidence for council: desktop + mobile screenshots, key flows, console errors, layout breaks, motion present on layouts, 3D poster/live gate sanity when 3D exists.
3. Confirm STACK constraints weren’t violated in the UI layer (e.g. i18n locale routes if public SEO pages).

---

## 11. Final verdict — `llm-council` + `caveman`

1. Feed Playwright evidence + design brief + theme verdict + architecture compliance into **llm-council**.
2. Council: **ship / fix-list / redo** with concrete mismatches.
3. Fix-list → ponytail → Playwright → council again (cap loops; no infinite thrash).
4. **caveman** final summary: decided / shipped / failed / next.

---

## 12. Quick checklist (every UI task)

- [ ] `llm-council` present (hard fail if not)
- [ ] `ponytail` / `caveman` present (soft-fail warn if not)
- [ ] `STACK.md` read and followed
- [ ] Project idea / architecture file followed for layouts
- [ ] Council picked Apple **or** awesome-design-md brand
- [ ] Taste + Webdesign guidelines applied
- [ ] **All layouts animated**
- [ ] Image-to-code used only as forced fetch
- [ ] Motion via motion-framer (or CSS fallback with reason)
- [ ] context7 used for library versions
- [ ] 3D (if any) follows §9 + OSOS landing-page guideline pipeline
- [ ] Playwright evidence collected
- [ ] Council ship/fix verdict recorded
- [ ] Caveman summary delivered

---

## 13. Path index

| Asset | Location |
| --- | --- |
| This guideline | `C:\Users\Adam\Desktop\Adam's Design Guildline.md` |
| Stack (architecture) | `C:\Users\Adam\Desktop\STACK.md` |
| Apple theme | `C:\Users\Adam\Desktop\apple-design.md` |
| Web Interface Guidelines skill | `C:\Users\Adam\Desktop\WebdesignSKILL.md` |
| 3D pipeline (detailed) | `C:\Users\Adam\Desktop\Projects\osos\docs\landing-page-guideline.md` |
| awesome-design-md collection | `C:\Users\Adam\.agents\refs\awesome-design-md` |
| Motion library clone | `C:\Users\Adam\.agents\refs\motion` |
| Taste | skill `design-taste-frontend` |
| Image-to-code | skill `image-to-code-skill` |
| Motion guidance | skill `motion-framer` |
| Playwright | skill `playwright-skill` |
| Context7 | skill `context7` |
| Council / coder / summarizer | skills `llm-council`, `ponytail`, `caveman` |

---

*Guideline complete: additional rules (STACK + project architecture + animate all layouts) and Three.js pipeline unlocked from the OSOS landing-page guideline.*
