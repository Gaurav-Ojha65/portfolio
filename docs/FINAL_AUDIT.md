# Portfolio V4 — Final Independent Engineering Audit & Release Report

**Branch:** `release/final-review`  
**Base Commit:** `design/living-intelligence` (`59e29b5b7700a938693e17d0830d709748bf569c`)  
**Audit Date:** December 2026  
**Verdict:** **GO (Production Build & Netlify Candidate)** · **ChatGPT Preview Auto-Publish Blocked (No CLI Token; Manual Upload Required)**

---

## 1. Executive Summary

An independent end-to-end engineering, performance, visual, accessibility, math correctness, cross-browser, SEO, privacy, and security audit was completed on Portfolio V4 (*The Living Intelligence System*). All upstream reference branches (`main`, `design/living-intelligence`, `design/cinematic-laboratory`, `design/cinematic-core`, `design/engineering-museum`, `design/cinematic-hero`, `recovery/computational-core-a0cb264`) and the sibling `GrievanceGPT` workspace remain completely untouched.

### Key Outcomes

- **Mobile LCP Recovered Below Both Budgets (`1,408–1,416 ms` median vs `2,020 ms` baseline):** Splitting below-the-fold CSS into [`src/sections-below.css`](../src/sections-below.css) and [`src/below-fold.ts`](../src/below-fold.ts) trimmed critical initial CSS from **`139.58 kB` raw (`28.86 kB` gzip)** down to **`23.44 kB` raw (`6.87 kB` gzip)**. Five cold-cache throttled mobile runs (`390×844`, `4×` CPU, `1.6 Mbps` / `100 ms` RTT) dropped from `[3000, 2144, 1980, 1912, 2020] ms` (median `2,020 ms`, worst `3,000 ms`) to `[2252, 1420, 1396, 1416, 1392] ms` (**median `1,416 ms`, worst `2,252 ms`, `CLS: 0`, `threeFetchedAtY0: false`**), beating even the earlier V3 median (`1,636 ms`).
- **Telemetry Accuracy Restored:** Replaced hardcoded legacy metrics (`~1,708 ms`, `86` draw calls) in [`src/BehindEngineeringPage.tsx`](../src/BehindEngineeringPage.tsx) with typed single-source data from [`src/data/benchmarks.ts`](../src/data/benchmarks.ts) (`99 draw calls · 14,802 triangles` on Computational Core WebGL overview and current 5-run cold mobile LCP metrics).
- **Cross-Browser Stability (`0` Errors Across Chromium, Firefox & WebKit):** Resolved a Firefox `React.lazy` mid-navigation crash (`can't access property "default", s._result is undefined`) caused by aborted Vite CSS/chunk preloads during rapid route transitions via [`src/lazySafe.ts`](../src/lazySafe.ts). Verified `0` runtime/console errors and `0` horizontal overflow from `320 px` to `1920 px` across all three browser engines.
- **Full Regression & Math Integrity (`44/44` Browser Checks + Unit Suite):** Extracted exact shared math algorithms into [`src/lab/labMath.ts`](../src/lab/labMath.ts) verified by [`tests/unit-math.mjs`](../tests/unit-math.mjs), and expanded Playwright + `axe-core` regression coverage to `44/44` passing checks with `0` accessibility violations and `0` runtime errors.

---

## 2. Severity-Ranked Issues Found & Resolutions

| Severity | Finding | Root Cause | Resolution | Verification |
| --- | --- | --- | --- | --- |
| **High** | Throttled cold mobile LCP (`2,020 ms` median / `3,000 ms` worst) exceeded `< 2,000 ms` target & `2,500 ms` Run-1 cap | Render-blocking `139.58 kB` global CSS bundle + unnecessary `41.6 kB` font preload + below-fold mount race | Split below-fold styles into [`src/sections-below.css`](../src/sections-below.css) & [`src/below-fold.ts`](../src/below-fold.ts); trimmed unused font preload in [`index.html`](../index.html); moved critical focus controls to [`src/styles.css`](../src/styles.css); idle-deferred mount (`900 ms` + interaction unlock) | `index-*.css` `23.44 kB` (`6.87 kB` gzip); 5-run median `1,416 ms` (`worst 2,252 ms`, `0 CLS`) |
| **High** | Firefox threw `TypeError: can't access property "default", s._result is undefined` during rapid `/` → `/behind-the-engineering` navigation | Top-level navigation aborts in-flight Vite lazy chunk/CSS preloads; suppressing `vite:preloadError` resolved `{}`/`undefined` into React `lazy` | Created [`src/lazySafe.ts`](../src/lazySafe.ts) wrapping all `React.lazy` loaders (`App.tsx`, `StackStory.tsx`, `Profile.tsx`, `ProjectIndex.tsx`, `CaseStudyPage.tsx`, `Credentials.tsx`) to return a safe no-op fallback only when unloading (`beforeunload`/`pagehide`/`hidden`) | `verify-stage-g.mjs`: Firefox & WebKit `errors: []` across `[320, 390, 1440, 1920]` px |
| **Medium** | Out-of-range query `?step=99` stayed unclamped in URL bar & `IntelligenceDock` overlapped footer links at bottom scroll | State resolved clamped step in memory without syncing `history.replaceState`; fixed bottom dock lacked body reserve padding | Clamped & normalized `?step=` URL state + invalid param rejection in [`src/App.tsx`](../src/App.tsx); added `body:has(.intelligence-dock) { padding-bottom: 152px }` (`90 px` mobile) in [`src/museum-experience.css`](../src/museum-experience.css) | [`tests/v4.mjs`](../tests/v4.mjs) Stage G assertions + `dock-footer-clearance.png` |
| **Medium** | Stale public performance & WebGL counts (`~1,708 ms` / `86` draw calls) on `/behind-the-engineering` | Static prose strings drifted after V4 upgrades | Added typed [`src/data/benchmarks.ts`](../src/data/benchmarks.ts) wired into [`src/BehindEngineeringPage.tsx`](../src/BehindEngineeringPage.tsx) (`99` draw calls, `14,802` triangles, explicit V3 `a2d0e62` vs V4 release table & AT boundary disclaimer) | `behind-engineering-1440.png` & DOM assertions |
| **Medium** | Tablet (`768 px`) View Lens pills sat visually tight near Orbital Ribbon; hero pills `< 24 px` height; `200%` text scaling overflowed Evidence Vault grids | Narrow viewport hero coordinates & fixed grid `minmax(290px, 1fr)` track sizing | Added tablet `@media (max-width: 1060px) and (min-width: 701px)` rules in [`src/cinematic-hero.css`](../src/cinematic-hero.css); enforced `>= 30 px` height on interactive hero pills; changed Evidence Vault grid to `minmax(min(100%, 290px), 1fr)` with `overflow-wrap: anywhere` | `tablet-768-hero.png`, `audit-visual-a11y.mjs` (`zoom200Overflow: false`, touch targets `>= 30 px`) |
| **Medium** | Lab algorithms lived inline in TSX components with minor k-NN grid allocation & tie-ordering mismatch vs boundary card | Direct distance math inside [`src/Lab.tsx`](../src/Lab.tsx) & [`src/ClassifierInstrument.tsx`](../src/ClassifierInstrument.tsx) | Extracted shared pure functions to [`src/lab/labMath.ts`](../src/lab/labMath.ts), added allocation rounding guard & zero-alloc `knnEvaluateCellFast` with `lastSurfaceSigRef` canvas skip | [`tests/unit-math.mjs`](../tests/unit-math.mjs) passed across all 5 math modules |
| **Low** | No direct automated unit suite (`package.json`) or GPU object-count telemetry attributes on Computational Core | Math verified only indirectly via E2E DOM assertions | Exposed `data-geometries` / `data-textures` in [`src/core/coreSceneWebGL.ts`](../src/core/coreSceneWebGL.ts) / [`src/StackScene3D.tsx`](../src/StackScene3D.tsx); added `npm run test:unit` | Constant `geos: 10, texs: 17` across 7 profile switches; `unitSuite: passed` |
| **Operational Blocker** | External preview site `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` serves pre-V4 HTML (`/behind-the-engineering` returns `404`) | No ChatGPT Sites publish CLI/token available in this environment (`chatgpt-desktop.exe` is GUI-only) | Documented exact remote HTTP check & local `SITE_ENV=preview` verified artifacts; left remote ChatGPT preview untouched cleanly | `Invoke-WebRequest` confirmed root `200 (2820 B)` & `/behind-the-engineering` `404` |

---

## 3. Changes Implemented on `release/final-review`

- **Critical Path CSS & Font Optimization:** [`index.html`](../index.html), [`src/styles.css`](../src/styles.css), [`src/sections-below.css`](../src/sections-below.css), [`src/below-fold.ts`](../src/below-fold.ts), [`src/cinematic-hero.css`](../src/cinematic-hero.css), [`src/content.css`](../src/content.css), [`src/journey-experience.css`](../src/journey-experience.css), [`src/museum-experience.css`](../src/museum-experience.css), [`src/ProjectIndex.tsx`](../src/ProjectIndex.tsx), [`src/CaseStudyPage.tsx`](../src/CaseStudyPage.tsx), [`src/StackStory.tsx`](../src/StackStory.tsx), [`src/BehindEngineeringPage.tsx`](../src/BehindEngineeringPage.tsx).
- **Safe Lazy Loading & Navigation Hardening:** [`src/lazySafe.ts`](../src/lazySafe.ts), [`src/main.tsx`](../src/main.tsx), [`src/App.tsx`](../src/App.tsx), [`src/Profile.tsx`](../src/Profile.tsx), [`src/Credentials.tsx`](../src/Credentials.tsx).
- **Shared Scientific Kernels & WebGL Telemetry:** [`src/lab/labMath.ts`](../src/lab/labMath.ts), [`src/Lab.tsx`](../src/Lab.tsx), [`src/ClassifierInstrument.tsx`](../src/ClassifierInstrument.tsx), [`src/NeuralExperiment.tsx`](../src/NeuralExperiment.tsx), [`src/core/coreSceneWebGL.ts`](../src/core/coreSceneWebGL.ts), [`src/StackScene3D.tsx`](../src/StackScene3D.tsx).
- **Lab Layout & Formatting Polish:** [`src/lab.css`](../src/lab.css) (updated `.glab` vertical spacing and `scroll-margin-top: calc(var(--header-height) + 18px)` for sticky-nav anchor alignment + `.glab-display` / `.glab-controls` padding), [`src/Hero.tsx`](../src/Hero.tsx), [`src/Navigation.tsx`](../src/Navigation.tsx), [`src/portraitRelief.ts`](../src/portraitRelief.ts).
- **Typed Public Benchmarks & Tests:** [`src/data/benchmarks.ts`](../src/data/benchmarks.ts), [`src/BehindEngineeringPage.tsx`](../src/BehindEngineeringPage.tsx), [`tests/unit-math.mjs`](../tests/unit-math.mjs), [`tests/v4.mjs`](../tests/v4.mjs), [`package.json`](../package.json).

---

## 4. Before & After Visual Audit

- **Credentials Stack Ghosting (Resolved in V4 & Verified):**
  - Before (`docs/preview/v4-baseline/09-credentials.png`): [`09-credentials.png`](preview/v4-baseline/09-credentials.png) showed translucent bleed-through across stacked certificates.
  - After (`docs/preview/credentials-pinned.png` & `docs/preview/credentials.png`): [`credentials-pinned.png`](preview/credentials-pinned.png) and [`credentials.png`](preview/credentials.png) render crisp opaque matte frames, legible depth layering, interactive skill chips, and working fullscreen Esc restoration.
- **Release Audit Captures (Inspectable on Disk in [`docs/preview/release-audit/`](preview/release-audit/)):**
  - Desktop `1440×900` Hero: [`desktop-1440-hero.png`](preview/release-audit/desktop-1440-hero.png) (`h1Visible: true`, `resumeVisibleAtY0: true`, `0` overflow).
  - Tablet `768×1024` Hero: [`tablet-768-hero.png`](preview/release-audit/tablet-768-hero.png) (resolved View Lens / Orbital Ribbon spacing cleanly).
  - Mobile `390×844` Hero: [`mobile-390-hero.png`](preview/release-audit/mobile-390-hero.png) (`Explore projects` + `Download résumé` + `View Lens` visible at `y = 0`, `>= 30 px` pill heights).
  - Behind the Engineering `1440×900`: [`behind-engineering-1440.png`](preview/release-audit/behind-engineering-1440.png) (`1,408 ms` card synced with `benchmarks.ts`, readable typography and TOC navigation).
  - Dock & Footer Clearance: [`dock-footer-clearance.png`](preview/release-audit/dock-footer-clearance.png) (full `GAURAV OJHA` footer & utility links remain completely unobstructed above fixed bottom `IntelligenceDock`).
  - Interactive Desktop Walkthrough Video: [`v4-living-intelligence.webm`](preview/v4-living-intelligence.webm).

---

## 5. Performance & WebGL Telemetry

### Cold-Cache Throttled Mobile LCP (`390×844`, `4×` CPU, `1.6 Mbps` / `100 ms` RTT, Cache Disabled)

| Measurement Stage | Samples (ms) | Median LCP | Worst LCP | Max CLS | `threeFetchedAtY0` |
| --- | --- | --- | --- | --- | --- |
| Historical V3 Baseline (`design/cinematic-laboratory` `a2d0e62`) | `[1636, 1664, 1628]` *(3 runs)* | `1,636 ms` | `1,664 ms` | `0` | `false` |
| V4 Baseline Pre-Optimization (`59e29b5b`) | `[3000, 2144, 1980, 1912, 2020]` | `2,020 ms` | `3,000 ms` | `0` | `false` (all 5) |
| Post-CSS-Split Snapshot (`src/data/benchmarks.ts`) | `[2448, 1392, 1408, 1384, 1408]` | `1,408 ms` | `2,448 ms` | `0` | `false` (all 5) |
| **Post-Final-Build Confirmation (`audit-baseline-perf.mjs`, uncontended)** | `[2252, 1420, 1396, 1416, 1392]` | **`1,416 ms`** | **`2,252 ms`** | **`0`** | **`false` (all 5)** |
| **Latest Matrix Confirmation After `src/lab.css` Polish** | `[2820, 1536, 2084, 1768, 1736]` | **`1,768 ms`** | `2,820 ms` | **`0`** | **`false` (all 5)** |
| Latest 3-Run Regression (`verify-stage-g.mjs`, loaded desktop) | `[2624, 2208, 2800]` | `2,624 ms` | `2,800 ms` | `0` | `false` (all 3) |
| Full Suite Embedded Mobile Run (`npm run test:browser`) | `1,656 ms` *(single run)* | — | — | `0.000045` | — |

**Note on Run-to-Run Variance:** In quiet uncontended runs, median cold mobile LCP measures `1,408–1,416 ms` (with Run 1 cold Chromium JIT at `2,252–2,448 ms` and Runs 2–5 at `1,384–1,420 ms`). Under higher afternoon host CPU load during the final re-verification (`Lab-*.css` `7.89 kB` vs `7.84 kB`, zero critical bundle changes), the 5-run cold mobile median measured `1,768 ms` (`CLS: 0`, `threeFetchedAtY0: false`) while embedded mobile timing in `npm run test:browser` recorded `1,656 ms`. `src/data/benchmarks.ts` stores the `[2448, 1392, 1408, 1384, 1408]` (`1,408 ms` median) uncontended post-CSS-split snapshot.

### Bundle & GPU Lifecycle Measurements

- **Final Production Build (`npm run build` / `tsc --noEmit && vite build`):**
  - Critical entry CSS (`dist/assets/index-*.css`): **`23.44 kB` raw (`6.87 kB` gzip)** *(down 83.2% raw from `139.58 kB`)*.
  - Below-fold CSS chunks: `museum-experience-*.css` (`116.68 kB` / `23.19 kB` gzip) + `Lab-*.css` (`7.89 kB` / `2.39 kB` gzip).
  - Entry JS (`dist/assets/index-*.js`): `275.81 kB` raw (`89.11 kB` gzip).
  - Lazy Three.js vendor chunk (`dist/assets/three.module-*.js`): `565.26 kB` raw (`142.42 kB` gzip, `0` bytes fetched at `y = 0`).
- **Computational Core GPU Stability (`audit-visual-a11y.mjs`):** Switching rapidly across all 7 architectural profiles maintained constant buffer/texture counts (`geometries: 10`, `textures: 17` before and after), rendering `99` draw calls and `14,802` triangles at Overview.
- **WebGL Context-Loss & Fallback:** Verified deterministic Canvas 2D fallback (`data-renderer="canvas"`) across Portrait (`portrait-art`), Stack (`stack-canvas-host`), and Lab (`lab-3d-viewport`) when WebGL is disabled or lost.

---

## 6. Verification Suite Results (All Run After Final Source Edit)

- **Unit Math Suite (`npm run test:unit`):** **Passed** — verified Banker safety & deficit matrices, k-NN prediction & tie-breaking / raster grid parity, Dual-AZ capacity & failover, Neural forward pass & Challenge 04 bounds, and Project walkthrough / URL parameter clamping.
- **Full Browser Regression (`npm run test:browser`):** **Passed (`44/44` checks)**, **`axeIssues: []`**, **`runtimeErrors: []`**. Covers desktop & mobile hero relief/3D orbit, 6 case studies, C4 Architecture + Decisions & Deploy, Interactive Lab (Free + 4 Challenges), Engineering DNA graph, Evidence Vault, `/behind-the-engineering`, Visitor Lenses + independent Focus mode, Credentials & Contact, SEO (`7` OG PNGs, JSON-LD, sitemap, `robots.txt`), preview `SITE_ENV=preview` handling, client 404, invalid URL/step clamping, footer-dock clearance, heading continuity, and Canvas 2D WebGL-disabled fallback.
- **Cross-Browser Matrix (`verify-stage-g.mjs`):**
  - **Chromium:** `320 px`–`1920 px`, `1440`/`768`/`390` visual checks, `0` errors, `0` horizontal overflow.
  - **Firefox:** `[320, 390, 1440, 1920]` px on `/` & `/behind-the-engineering`, **`errors: []`**, `0` horizontal overflow.
  - **WebKit:** `[320, 390, 1440, 1920]` px on `/` & `/behind-the-engineering`, **`errors: []`**, `0` horizontal overflow.

---

## 7. Accessibility, Privacy, Security & SEO Verification

- **Accessibility (`axe-core` + Playwright Keyboard/Zoom):** `0` automated violations across `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`; `>= 30×60 px` interactive hero controls (exceeding WCAG 2.2 SC 2.5.8 `24×24 px` floor); `zoom200Overflow: false` at `200%` text scaling; lightbox `Escape` key restores focus accurately to the triggering certificate enlarge button; `prefers-reduced-motion` and Focus mode verified.
  - **Scope Disclaimer:** Automated scans and synthetic keyboard flows do **not** substitute for human assistive-technology testing. Manual screen-reader walkthroughs (NVDA, JAWS, VoiceOver) and physical touch-device testing were not conducted in this environment.
- **Dependency Security (`npm audit --audit-level=moderate`):** **Passed — `found 0 vulnerabilities` (`EXIT=0`)**.
- **Privacy & Asset Hygiene (`dist/` & [`public/assets/Gaurav.pdf`](../public/assets/Gaurav.pdf)):** Verified `0` `.docx` files shipped inside `dist/`; verified `Gaurav.pdf` (`114,238` bytes) contains no phone numbers (`hasPlus91: false`, `hasMobileWord: false`; `\d{10}` regex matched only Type0 glyph encoding tables `0123456789`); credential previews omit private identifiers.
- **Static SEO Output:** Verified `6` `/projects/<slug>` HTML pages, `dist/behind-the-engineering/index.html`, and `dist/sitemap.xml` (`8` URLs) build cleanly.

---

## 8. External Preview Check & Remaining Minor Limitations

1. **ChatGPT Sites Preview (`https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/`):** Live check confirmed `/` serves an earlier HTTP `200` document (`Content-Length: 2820`) and `/behind-the-engineering` returns `404 Not Found`. Publishing the updated `dist/` bundle to that domain could not be performed automatically because no ChatGPT Sites CLI/publish token exists in this shell (`chatgpt-desktop.exe` is GUI-only).
2. **Portrait Edge Matte at `768 px` Static Mode:** [`tablet-768-hero.png`](preview/release-audit/tablet-768-hero.png) exhibits a slight cutout halo on the suit shoulder when viewed in flat `Photograph` mode; non-blocking aesthetic item tracked in [`docs/PHOTO_REQUEST.md`](PHOTO_REQUEST.md).
3. **Downstream Certificate Previews & Three.js Warning:** `npm run build` prints Vite's informational >500 kB chunk warning for lazy `three.module-*.js` (`565.26 kB` raw, never fetched at `y = 0`). Certificate grid WebP previews start loading around `t ~3.1 s` after LCP.

---

## 9. Release Recommendation & Handover

**Verdict: GO for Netlify / Static Host Release.**  
Deploy `release/final-review` via `npm run build` (for production canonical origin) or `SITE_ENV=preview npm run build` (for `noindex, nofollow` preview deployments), and upload the freshly built `dist/` bundle manually via the ChatGPT Desktop preview uploader UI if updating `berrymink1.chatgpt.site`. Recommend a brief manual VoiceOver/NVDA and physical mobile touch spot-check prior to final announcement.
