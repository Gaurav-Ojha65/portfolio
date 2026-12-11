# Portfolio Migration & Handover Guide

## V4.1 release candidate · December 2026

Review branch `release/v4.1-final` starts at `design/visual-first` (`9dd36d8545856069bee32ab8eb046f85e16f198d`). See the [release audit](docs/V4_1_FINAL_RELEASE_AUDIT.md) for the verdict, scorecard, before/after captures, measurements and launch prerequisites. The [isolation record](docs/REPOSITORY_ISOLATION.md) distinguishes the unchanged protected remote references from changes observed in a separate local checkout.

The candidate recovers the Core and Lab after WebGL loss, exposes a recovery screen if a route fails to load, fixes the academic-source link and local preview 404 behavior, and distributes the Three.js notice. The hosted design-preview URL predates this release. Use the release commit and the candidate deployment's HTTP responses to identify what is actually running.

This repository (`C:\Users\gaura\OneDrive\Desktop\Portfolio`) is an independent workspace separated from `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT`.

## Current handoff · Portfolio V4.1: Visual First, Text on Demand (`design/visual-first`)

Branched cleanly from `release/final-review` (`7f811cdd77890c0fa44d2a95736b796178b29653`). All upstream branches (`release/final-review`, `design/living-intelligence` at `59e29b5b7700a938693e17d0830d709748bf569c`, `design/cinematic-laboratory` at `a2d0e62bfb16ce3df420ca4cff1c5945b2865d02`, `design/cinematic-core` at `485857a70ea0f152a5a8ce1a13745bf544adb9af`, `design/engineering-museum` at `792b7518a3b7f1d3eabfbf49966b5044132bbdab`, `design/cinematic-hero` at `919de329851f64f6bd65c5f01f4a1c56b5b294a7`, `main` at `04593a484dfee2df425568f8983563b8e83ac4`, and `recovery/computational-core-a0cb264` at `a0cb26482ccdf6665cd074571382c3d419086e84`) remain completely untouched.

Read [`docs/VISUAL_FIRST_REVIEW.md`](docs/VISUAL_FIRST_REVIEW.md) for the complete section-by-section Visual-First audit, before/after word-count tables (`-52.2%`), screenshot pairs (`docs/preview/visual-first-baseline/` and `docs/preview/visual-first-after/`), progressive-disclosure inventory, and full verification results.

### Summary of `design/visual-first` Changes & Verification

- **Unified Progressive Disclosure (`src/Disclosure.tsx`, `src/sections-below.css`):** Built a single accessible `aria-expanded` / `aria-controls` / `hidden` region primitive with stable toggle labels (WCAG 4.1.2) and below-the-fold CSS isolation, preserving `release/final-review` initial entry CSS (`23.44 kB` raw / `6.87 kB` gzip).
- **Visual-First Stage Hierarchy & Text Reduction (`1,655 -> 791` words, `-52.2%`):**
  - Rebalanced grid ratios (`0.72fr / 1.38fr` in Selected Projects & Computational Core, `1.66fr / 0.72fr` in System Architecture, `1.54fr / 0.80fr` in Engineering Lab, `1.38fr / 0.84fr` in Engineering DNA) so interactive hardware, 3D scenes, Voronoi/neural canvases, and C4 diagrams lead.
  - Moved deep prose, specifications, provenance narratives, and secondary action rows into `Disclosure` panels across Selected Projects (`Technical summary · <Title>`), Case Study (`Inspect implementation specifications`), Computational Core (`Specifications & proof`), Intelligence Dock (`Stage notes`, `26 -> 0` paragraph words), System Architecture (`System overview & scope`, `Component I/O & failure spec`), Engineering Lab (all 4 instruments), Engineering DNA (`Technology matrix` with filter/search auto-expand), Engineering Journey (`Chapter notes`), Achievements (`Record details`), Evidence Vault (`Provenance & details`), and Behind the Engineering (`Architecture module details`).
  - Added inline SVG Runtime Architecture Pipeline diagram (`.behind-arch-svg`) and visual `PORTFOLIO_BENCHMARKS` LCP bar chart (`.behind-bench-chart`) to `/behind-the-engineering`, and tightened Hero, Credentials, and Contact copy.
- **Verified Automated Pass (`124758a` + test alignment):** `npm run test:unit` passed all 5 modules; `npm run test:browser` passed **`46/46` checks** (including Stage H keyboard & mobile touch disclosure verification, **`axeIssues: []`**, **`runtimeErrors: []`**, `lcp: 2016 ms`, `cls: 0.000045`); 5-run cold mobile LCP measured **`[2300, 1400, 1404, 1424, 1444]` ms** (**median `1,424 ms`**, **worst `2,300 ms`**, **`CLS: 0`**, **`threeFetchedAtY0: false`**); Firefox and WebKit passed `[320, 390, 1440, 1920]` px with `errors: []`.

---

## Previous handoff · Portfolio V4 Final Independent Audit (`release/final-review`)

Branched cleanly from `design/living-intelligence` (`59e29b5b7700a938693e17d0830d709748bf569c`). All upstream branches (`design/living-intelligence`, `design/cinematic-laboratory` at `a2d0e62bfb16ce3df420ca4cff1c5945b2865d02`, `design/cinematic-core` at `485857a70ea0f152a5a8ce1a13745bf544adb9af`, `design/engineering-museum` at `792b7518a3b7f1d3eabfbf49966b5044132bbdab`, `design/cinematic-hero` at `919de329851f64f6bd65c5f01f4a1c56b5b294a7`, `main` at `04593a484dfee2df425568f8983563b8e83ac4`, and `recovery/computational-core-a0cb264` at `a0cb26482ccdf6665cd074571382c3d419086e84`) remain completely untouched.

Read [`docs/FINAL_AUDIT.md`](docs/FINAL_AUDIT.md) for the complete 9-section audit report, verified tables, screenshots, and explicit GO/blocker notes.

### Summary of `release/final-review` Hardening & Verification

- **Critical CSS Split & Mobile LCP Recovery (`src/styles.css`, `src/sections-below.css`, `src/below-fold.ts`, `index.html`):** Split below-the-fold styles out of `src/styles.css`, cutting initial CSS from `139.58 kB` (`28.86 kB` gzip) down to `23.44 kB` (`6.87 kB` gzip) and dropping `bricolage-grotesque` eager preload. Throttled cold mobile LCP (`390×844`, `4×` CPU, `1.6 Mbps` / `100 ms` RTT, cold cache) improved from `[3000, 2144, 1980, 1912, 2020] ms` (median `2,020 ms`) to `[2252, 1420, 1396, 1416, 1392] ms` (**median `1,416 ms`**, **worst `2,252 ms`**, **`CLS: 0`**, **`threeFetchedAtY0: false`**).
- **Firefox Safe Lazy Loading (`src/lazySafe.ts`, `src/main.tsx`, `src/App.tsx`, `src/StackStory.tsx`, `src/Profile.tsx`, `src/ProjectIndex.tsx`, `src/CaseStudyPage.tsx`, `src/Credentials.tsx`):** Wrapped all `React.lazy` loaders with `lazySafe` so mid-navigation Vite CSS/chunk preloads cancelled by `beforeunload`/`pagehide` do not throw `s._result is undefined` in Firefox.
- **Shared Math Engine & Unit Suite (`src/lab/labMath.ts`, `tests/unit-math.mjs`, `package.json`):** Extracted pure Banker, k-NN (including fast zero-alloc grid + `#1` tie parity), Multi-AZ Routing, and Neural forward pass kernels shared with `npm run test:unit`.
- **Single-Source Benchmarks, GPU Telemetry & Responsive/URL Fixes (`src/data/benchmarks.ts`, `src/BehindEngineeringPage.tsx`, `src/core/coreSceneWebGL.ts`, `src/StackScene3D.tsx`, `src/cinematic-hero.css`, `src/museum-experience.css`):** Synced live draw call (`99`) / triangle (`14,802`) counts & constant GPU memory telemetry (`geometries: 10`, `textures: 17` across 7 profile transitions), clamped `?step=` URL state, added bottom dock-footer clearance (`152 px` / `90 px` mobile), fixed `768 px` tablet View Lens spacing, enforced `>= 30 px` WCAG 2.2 hero pill heights, and verified `200%` text scaling (`0` overflow).
- **Verified Automated Pass (`npm run test:unit`, `npm run test:browser`, `npm audit`, Chromium/Firefox/WebKit):** `npm run test:unit` passed; `npm run test:browser` passed **`44/44` checks** (`axeIssues: []`, `runtimeErrors: []`, `timings.lcp: 1656 ms`, `cls: 0.000045`) after final [`src/lab.css`](src/lab.css) `scroll-margin-top` & formatting updates (`5`-run cold mobile LCP: `1,416 ms` uncontended median, `1,768 ms` latest host-load median, `0 CLS`, `threeFetchedAtY0: false`); Firefox & WebKit verified `[320, 390, 1440, 1920]` px with `errors: []`; `npm audit --audit-level=moderate` reported `0` vulnerabilities.
- **Audit Disclosures:** Manual NVDA/VoiceOver and physical device checks were not performed in this automated sandbox; `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` currently serves pre-V4 HTML (`/behind-the-engineering` returns `404`) and could not be auto-pushed from CLI without ChatGPT Sites credentials.

---

## Previous handoff · Portfolio V4: The Living Intelligence System (`design/living-intelligence`)

Developed strictly on `design/living-intelligence`, branched cleanly from verified baseline `design/cinematic-laboratory` (`a2d0e62bfb16ce3df420ca4cff1c5945b2865d02`). All upstream reference branches (`design/cinematic-laboratory`, `design/cinematic-core` at `485857a70ea0f152a5a8ce1a13745bf544adb9af`, `design/engineering-museum` at `792b7518a3b7f1d3eabfbf49966b5044132bbdab`, `design/cinematic-hero` at `919de329851f64f6bd65c5f01f4a1c56b5b294a7`, `main` at `04593a4`, and `recovery/computational-core-a0cb264` at `a0cb26482ccdf6665cd074571382c3d419086e84`) remain completely untouched.

Run `git rev-parse HEAD` in `C:\Users\gaura\OneDrive\Desktop\Portfolio` for the exact latest commit on `design/living-intelligence`.

### Portfolio V4 Stages (A–G) Implemented & Verified

- **Design Audit (`docs/V4_DESIGN_REVIEW.md`, `docs/preview/v4-baseline/01..10.png`):** Documented V3 strengths, section disconnection gaps, and visual defects (`Credentials` pinned z-index ghosting, overlapping `Java`/`Python` orbital nodes, Hero/Visitor preset layering, Contact atmospheric closure).
- **Stage A — Connected Project Intelligence & Extended C4 Architecture (`src/intelligence/projectIntelligence.ts`, `src/IntelligenceDock.tsx`, `src/Architecture.tsx`, `src/data/architecture.ts`, `src/StackStory.tsx`, `src/ProjectIndex.tsx`, `src/Lab.tsx`):** Added project-grounded "Follow the intelligence" multi-step walkthroughs (`explore=<project>&step=<n>`) synchronized across Projects, Computational Core, Architecture, and Experiments; extended C4 view with `Decisions & Deploy` abstraction level, zoom controls, inputs/outputs/dependencies/boundary/failure fields, and mobile architecture rail.
- **Stage B — Engineering DNA Knowledge Graph (`src/intelligence/knowledgeGraph.ts`, `src/SkillsOrbit.tsx`, `src/Profile.tsx`):** Upgraded the Skills experience into a typed knowledge graph linking skills, projects, systems, and verifiable proof edges (`built-with`, `deployed-on`, `grounded-in`, `verified-by`), resolved node collision (`Java` vs `Python`), added keyboard/textual edge navigation and relationship inspection cards, with zero unverified percentage ratings.
- **Stage C — Optional Engineering Challenges (`src/Lab.tsx`, `src/ClassifierInstrument.tsx`, `src/NeuralExperiment.tsx`):** Added toggleable `Explore freely` / `Challenge mode (4 tasks)` across all four interactive instruments (Banker unsafe-avoidance/recovery, k-NN neighborhood flipping, Multi-AZ failover saturation recovery, and Neural target activation tuning) while keeping free experimentation completely intact.
- **Stage D — Searchable Evidence Vault & `/behind-the-engineering` (`src/intelligence/evidenceVault.ts`, `src/EvidenceVault.tsx`, `src/BehindEngineeringPage.tsx`, `src/data/site.ts`, `vite.config.ts`, `public/_redirects`, `public/evolution/*.png`, `tests/seo.mjs`):** Added progressive-disclosure searchable metric-to-source Evidence Vault and dedicated `/behind-the-engineering` evolution showcase route with SEO prerendering, sitemap (`8` URLs), Open Graph metadata, and `public/_redirects` SPA routing.
- **Stage E — Visitor Experience Presets (`src/Hero.tsx`, `src/App.tsx`, `src/museum-experience.css`):** Added `Explorer`, `Recruiter`, and `Engineer` Hero experience lenses (`mode=<preset>`) with contextual jump banners and full mutual independence from accessibility `Focus mode`.
- **Stage F — Credentials Fix, Contact Motif & Lazy Graph Split (`src/Credentials.tsx`, `src/Profile.tsx`, `src/App.tsx`, `docs/ASSET_PROVENANCE.md`, `docs/PHOTO_REQUEST.md`):** Fixed stacked credentials card translucency/ghosting via solid matte backgrounds and progressive z-index/translate separation, linked credential skill chips to Projects/DNA, added topographic elevation contour SVG motif above Contact, and split `projectIntelligence` into a lazy async chunk (`19.02 kB` / `6.48 kB` gzip).
- **Stage G — Final Performance, Cross-Browser & Navigation Polish (`src/App.tsx`, `src/Navigation.tsx`, `src/museum-experience.css`):**
  - Deferred initial below-the-fold mount in `src/App.tsx` (`650 ms` idle timeout + instant `scroll`/`pointerdown`/`touchstart`/`wheel`/`keydown`/`hashchange` unlock) so initial load stays off `three.module` (`threeFetchedAtY0: false`) with `7` initial requests (`269,192` bytes).
  - Hardened `navigateHomeSection` (`src/App.tsx`) and `onSectionLink` / `goToSection` / `scrollToPosition` (`src/Navigation.tsx`) to update hashes immediately and retry section jump until lazy Suspense sections mount, call `smooth.resize()` before `smooth.scrollTo` so Lenis bounds never clamp newly mounted sections to `y = 0`, and wrap dynamic `import('lenis')` in `try/catch` to avoid aborted navigation module rejections in Firefox.
  - Added `min-width: 0` and `overflow-wrap: anywhere` inside `/behind-the-engineering` (`src/museum-experience.css`) eliminating WebKit/mobile horizontal overflow down to `320 px`.

### Verified Stage G Benchmarks (Run After Final Code Edit)

- **Build (`npm run build`):** Passed cleanly (`tsc --noEmit && vite build`, `0` errors; `index-*.js` `274.64 kB` / `88.74 kB` gzip, `index-*.css` `139.58 kB` / `28.86 kB` gzip, `three.module-*.js` `565.26 kB` / `142.42 kB` gzip lazy-loaded).
- **Full Regression (`npm run test:browser` — `tests/portfolio.mjs` + `hero.mjs` + `v4.mjs` + `content.mjs` + `seo.mjs`):** **`43/43` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`**, **`cls: 0`**, **`requestCount: 7`**, **`transferBytes: 269,192`**, Canvas 2D WebGL-disabled fallback verified.
- **3-Run Throttled Mobile LCP (`390×844`, `4×` CPU, `200,000 B/s` / `100 ms` RTT):** `[2944, 2464, 2416] ms` (**median `2,464 ms`**, `maxCls: 0`, `threeFetchedAtY0: [false, false, false]`). *(Note: V4's expanded monolithic `index.css` `139.58 kB` pushes initial `4×`-throttled CPU/network LCP closer to ~`2.1–2.5 s` than V3's `1.64 s`; splitting `/behind-the-engineering` and below-the-fold styles out of `index.css` is the highest-leverage next optimization.)*
- **Cross-Browser Matrix:** **Firefox** and **WebKit** verified across `[320, 390, 1440, 1920]` px on both `/` and `/behind-the-engineering` with `0` horizontal overflow and `errors: []`.
- **Walkthrough Capture & Screenshots:** Interactive desktop walkthrough video saved at [`docs/preview/v4-living-intelligence.webm`](docs/preview/v4-living-intelligence.webm) alongside stage captures in `docs/preview/v4-*/`.

### Known Limitations & Transparency Notes

- **CSS Bundle Split Opportunity:** `src/styles.css`, `src/museum-experience.css`, and `src/projects-showcase.css` compile into a single `139.58 kB` (`28.86 kB` gzip) `index-*.css` bundle; separating `/behind-the-engineering`, Vault, and Case Study rules into route/lazy chunks would recover additional mobile LCP headroom (`< 2.0 s`).
- **Automated vs Manual Accessibility Scope:** Automated `axe-core` scans reported `0` violations across desktop, mobile, 404, case-study, vault, and `/behind-the-engineering` views alongside Playwright keyboard/focus tests; manual screen-reader (NVDA/VoiceOver) walkthroughs and physical-device touch audits were not performed in this automated environment.
- **Honest Provenance:** All architectural descriptions, source links, and AI-assisted development notes in `/behind-the-engineering` and [`docs/ASSET_PROVENANCE.md`](docs/ASSET_PROVENANCE.md) reflect verified local/repository artifacts rather than fabricated production telemetry.

### Independent Codex Audit Checklist

1. Run `git diff a2d0e62bfb16ce3df420ca4cff1c5945b2865d02..HEAD --stat` and verify `design/cinematic-laboratory`, `design/cinematic-core`, `main`, and `GrievanceGPT` remain unmodified.
2. Run `npm run build` and `npm run test:browser` (ensuring any HTTP proxy env vars are unset for local Playwright preview connections) and verify all `43` checks, `axeIssues: []`, and `runtimeErrors: []`.
3. Inspect [`docs/V4_DESIGN_REVIEW.md`](docs/V4_DESIGN_REVIEW.md), [`tests/v4.mjs`](tests/v4.mjs), [`tests/seo.mjs`](tests/seo.mjs), [`docs/ASSET_PROVENANCE.md`](docs/ASSET_PROVENANCE.md), and [`docs/preview/v4-living-intelligence.webm`](docs/preview/v4-living-intelligence.webm).
4. Spot-check `/behind-the-engineering`, `?explore=civicresolve&step=2`, and `?mode=recruiter` directly on built preview (`npm run preview`) plus confirm HTTP 200 prerendered SEO metadata (`dist/behind-the-engineering/index.html`, `dist/sitemap.xml` with `8` URLs).

---

## Previous handoff · Portfolio V3: The Living Engineering Museum (Preserved on `design/cinematic-laboratory`)

Continue on `design/cinematic-laboratory` (latest Experimental V2 Laboratory), inspect `design/cinematic-core` (`485857a70ea0f152a5a8ce1a13745bf544adb9af`), or return to `design/engineering-museum` (`792b7518a3b7f1d3eabfbf49966b5044132bbdab`). Preceding baselines (`919de329851f64f6bd65c5f01f4a1c56b5b294a7` on `design/cinematic-hero`, `04593a4` on `main`, and `a0cb26482ccdf6665cd074571382c3d419086e84` on `recovery/computational-core-a0cb264`) remain intact.

Run `git rev-parse HEAD` in `C:\Users\gaura\OneDrive\Desktop\Portfolio` for the exact latest commit on the active branch.

### Cinematic Engineering Laboratory V2 — Four Interactive Scientific Instruments (`design/cinematic-laboratory`)

Transformed `#experiments` into **Four Instruments of Computation** while keeping the approved two-line tab bar, twin obsidian panels, live analytical companions, Focus mode (`#experiments[data-calm="true"]`), reduced motion, accessibility (`axeIssues: []`), and initial hero LCP performance completely intact:

1. **Shared Lazy-Loaded 3D Instrument Engine & Fallback ([`src/lab/labSceneWebGL.ts`](src/lab/labSceneWebGL.ts), [`src/lab/labSceneFallback2D.ts`](src/lab/labSceneFallback2D.ts), [`src/SpatialFigure.tsx`](src/SpatialFigure.tsx)):**
   - Reuses the code-split `three` runtime (`three.module` shared async vendor chunk `565.26 kB` / `142.42 kB` gzip; isolated `labSceneWebGL` `16.11 kB` / `6.57 kB` gzip), gated behind `IntersectionObserver` + active tab state so **zero Three.js bytes load at initial `y = 0` hero paint (`threeFetchedAtY0: false`)**.
   - Renders on demand, persists cached scene contexts across tab switches with RAF suspended (`setVisible(false)`) when hidden or offscreen, caps DPR adaptively, disposes all GPU buffers/textures on unmount, and falls back to `createLabFallback2D` (`data-renderer="canvas"`) when WebGL is disabled or lost.
   - Projects exact 3D camera coordinates (`THREE.Vector3.project(camera)`) to the responsive vector HUD overlay (`lab-hud-svg`) and snaps yaw synchronously (`-50°..+50°`).
2. **Experiment 01 — Resource Orchestration Machine (`Banker's algorithm` — [`src/Lab.tsx`](src/Lab.tsx), [`src/lab/labSceneWebGL.ts`](src/lab/labSceneWebGL.ts)):**
   - Replaced stacked flat blocks with three transparent glass containment chambers mounted on spun brushed-titanium pedestals atop a chamfered foundation plinth, holding separated beveled disc compute modules (`Resource A` amber-gold, `B` steel-cyan, `C` titanium-ivory) and 5 front-mounted controller stations (`P0`–`P4`) wired to copper manifold conduits.
   - Running steps highlights the next process, animates released resource modules arcing smoothly back into their glass chambers (`data-released`), updates counters and gold `Safe sequence` pills, and on unsafe initial state (`0·1·0`) displays `Shortage check (P3)` showing exact deficit (`C: 1 > 0 (−1) ✕`) without confusing unsafe states with realized deadlock.
3. **Experiment 02 — Machine Learning Decision Instrument ([`src/ClassifierInstrument.tsx`](src/ClassifierInstrument.tsx)):**
   - Replaced the undersized rectangular plot with a true **1:1 equal-scale scientific coordinate bench** paired beside an ordered Nearest-Neighbor Inspector rail (fill ~85% of stage width cleanly).
   - Evaluates a crisp `96×96` contoured k-NN vote-margin field + boundary isoline onto a pixel-aligned HiDPI `<canvas>`, overlaid with SVG grid axes, Class A circle / Class B diamond markers, draggable query crosshair, exact Euclidean circular neighborhood ring, toggleable `Boundary field` & `Neighbor links`, three datasets (`Overlapping clusters`, `Nonlinear crescent`, `Diagonal pockets`), and an explicit non-calibrated local vote-share disclaimer.
4. **Experiment 03 — Miniature Cloud Data Centre (`Routing` — [`src/Lab.tsx`](src/Lab.tsx), [`src/lab/labSceneWebGL.ts`](src/lab/labSceneWebGL.ts)):**
   - Built a dedicated 3D miniature cloud infrastructure campus featuring an elevated brushed-titanium **Application Load Balancer (`ALB`)** pavilion, **two physically separated Availability Zone islands (`Zone A` & `Zone B`)** each holding 6 server racks with 30 instanced blade LEDs reflecting per-zone utilization + cooling fan rotors, and curved fiber conduits carrying illustrative request pulse beads.
   - Taking a zone offline dims its racks, displays `OFFLINE · FAILOVER →`, concentrates requests on the surviving zone, highlights `Shedding load` / overflow ring on saturation, and halts packet flow across complete (`0/2 AZ`) outage.
5. **Experiment 04 — Living Neural Computation Machine ([`src/NeuralExperiment.tsx`](src/NeuralExperiment.tsx)):**
   - Upgraded the `3 -> 4 -> 1` architecture into a widened silicon signal bench featuring clickable `X1..X3` transmitters, dimensional `H1..H4` cores with outer `σ(z)` activation gauge arcs, cubic Bezier positive/negative weighted filaments with weight badges on the focused neuron, an output activation core, and an embedded **live `σ(z)` sigmoid operating-point curve (`z ∈ [-4, +4]`)**, paired with 7-field equation inspection and bidirectional zero-centered contribution bars.
6. **Verified Benchmarks & Visual Deliverables ([`docs/preview/lab-v2/`](docs/preview/lab-v2/), [`tests/portfolio.mjs`](tests/portfolio.mjs)):**
   - Fixed `#experiments` top spacing & section height so fixed header navigation never covers `Experiments.` on desktop (`1440×900`) or mobile (`390×844`).
   - **Full Regression (`npm run test:browser`):** **`29/29` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`**, single-run LCP **`1,644 ms`**, **`cls: 0`**, zero horizontal overflow `320–1920 px`, Canvas 2D fallback (`data-renderer="canvas"`) verified.
   - **3-Run Repeated Throttled Mobile LCP (`390×844`, `4×` CPU, `1.6 Mbps` / `100 ms` RTT):** `[1,636, 1,664, 1,628] ms` (**median `1,636 ms`**, `cls: 0`, `threeFetchedAtY0: false` across all runs); rapid 4-tab cycling completed in `1,256 ms` with active `webgl` stages; **Firefox** & **WebKit** verified clean (`errs: []`).
   - Captures across initial, mid-step, safe-terminal, unsafe, classifier presets/K values, cloud healthy/failover/outage, neural states, mobile (`390×844`), and [`laboratory-walkthrough.webm`](docs/preview/lab-v2/laboratory-walkthrough.webm) stored in [`docs/preview/lab-v2/`](docs/preview/lab-v2/).

### Interactive Lab (`#experiments`) — Museum Exhibit & Simulation Stage Refinement (`design/cinematic-core`)

Elevated `#experiments` across all four interactive engineering demonstrations while keeping all existing algorithms, ARIA/keyboard semantics, reduced-motion / Focus mode behavior (`#experiments[data-calm="true"]`), mobile layout, and performance budgets intact:

1. **Experiment Tabs, Twin Panels & Analytical Companions ([`src/Lab.tsx`](src/Lab.tsx), [`src/lab.css`](src/lab.css), [`src/museum-experience.css`](src/museum-experience.css)):**
   - Upgraded the experiment tabs into two-line smoked-glass museum plaques (`Layers`, `Crosshair`, `Server`, `Network`) with subtitle metadata, illuminated amber hairline borders on active selection, hover elevation, 2x2 mobile grid wrapping, and subtle tab-panel transitions (`lab-panel-in`, suppressed cleanly under Calm / Focus mode).
   - Paired the left simulation stage with a matching obsidian Analytical Companion container (`glab-controls`) featuring a prominent `role="status"` Hero Banner (`lab-hero-status`) and structured icon-badged telemetry rows (`Why`, `Effect`, `Next`, `Margin`, `Routing`, `Event`).
2. **Resource Safety / Banker's Algorithm (`#experiments` Priority Upgrade — [`src/SpatialFigure.tsx`](src/SpatialFigure.tsx), [`src/Lab.tsx`](src/Lab.tsx)):**
   - Upgraded the 3D SVG resource model with a true 3D projected brushed-titanium plinth, illuminated front bus pulse rail, foreshortened glass Resource Vault housings (`A`, `B`, `C`), procedural metallic gradient prisms, CAD technical grid backdrop, directional soft shadows (`feGaussianBlur`), and staggered drop animation (`spatial-unit-fresh`) with golden halo (`feDropShadow`) on newly freed units (`[data-released]`).
   - Added a 5-process machined plaque strip (`P0`–`P4` showing `Next`, `Ready`, `Finished`, `Waiting`, `Blocked` plus `Need` / `Alloc`), a `Check P_next` fit bar (`A`, `B`, `C` inequalities + returned vector), pill-styled `Safe sequence` tokens (`P1 -> P3 -> P0 -> P2 -> P4`), and synchronized companion rows across initial, mid-run, safe-terminal, and `0·1·0` unsafe states.
3. **ML Classifier, Cloud Routing & Neural Network ([`src/Lab.tsx`](src/Lab.tsx), [`src/NeuralExperiment.tsx`](src/NeuralExperiment.tsx)):**
   - **ML classifier (`k-NN`):** Raised the Voronoi classification grid to `22×11`, added the `k`-th nearest-neighbor radius boundary ring (`knn-radius-ring`), class-colored vote vectors (`vote-a` / `vote-b`), live majority vote meter, and classification reasoning companion panel.
   - **Cloud routing:** Added an `ALB Ingress · {rate} req/s` hub node with animated conduits into translucent zone racks, offset `cap {limit}` readouts below zone labels, unambiguous `OFFLINE · FAILOVER ->` tags, live pool utilization progress bar, and failover telemetry card.
   - **Neural network:** Added clickable SVG `X1..X3` input nodes and `H1..H4` hidden nodes, concentric halo + radial glow behind output `σ(logit)`, animated forward signal dashes (suppressed under Calm / Focus mode), horizontal `H1..H4` output contribution meters (`h_j * w_j`), and live companion readout.
4. **Verification & Visual Captures ([`docs/preview/lab-baseline/`](docs/preview/lab-baseline/), [`docs/preview/lab-final/`](docs/preview/lab-final/), [`tests/portfolio.mjs`](tests/portfolio.mjs)):**
   - Extended `tests/portfolio.mjs` with additive checks covering the 5-process readiness strip, Banker companion card, k-NN neighborhood ring, routing utilization bar, neural contribution bars, and Focus mode `#experiments[data-calm="true"]`.
   - `npm run build` (`tsc --noEmit && vite build`), `npm run test:browser` (**`29/29` checks**, **`axeIssues: []`**, **`runtimeErrors: []`**, LCP `1,980 ms`, CLS `0`), Firefox (`errs: []`, `contribCount: 4`), and WebKit (`errs: []`, `contribCount: 4`) passed cleanly with zero horizontal overflow across `320–1920 px`.

### Computational Core — Cinematic Product Visualization Upgrade (`design/cinematic-core`)

Upgraded `#stack-story` into a studio-lit hardware presentation benchmarked directly against the attached reference mockup (`computational_core_the_bedrock.png`) using genuine interactive Three.js PBR geometry while preserving all project configurations, controls, Focus mode, reduced-motion support, and Canvas 2D fallback:

1. **Procedural PBR Material System & Billet Chassis Geometry ([`src/core/coreSceneWebGL.ts`](src/core/coreSceneWebGL.ts)):**
   - Replaced flat metallic plates with **thick beveled brushed-titanium unibody chassis trays** (`createRoundedPlateGeometry`), **4 corner machined cap screws** (`InstancedMesh`), and **recessed matte graphite inner decks** (`createGraphiteMicroMaps()` normal & roughness `DataTexture` maps) eliminating hard metallic edge seams.
   - Built procedural **anisotropic brushed titanium normal & roughness maps** (`createBrushedMetalMaps()`, paired with `MeshPhysicalMaterial` `anisotropy: 0.7`, `clearcoat: 0.12`), **polished clearcoat silicon chiplets** (`clearcoat: 0.72`) with etched lithography patterns (`createSiliconDieTexture`), and warm metallic copper (`anisotropy: 0.45`) with **7 beveled front transactor blocks** on Stratum 02, differential orthogonal copper traces on Stratum 01, 3-tier silver-shimmed memory towers on Stratum 03, and glowing T-junction ingress pathways + 14 cooling fins on Stratum 04.
   - Unobstructed silkscreen stratum typography (`01 // SILICON CORE`, etc. — intentionally avoiding mockup label artifacts).
2. **Studio Lighting Rig, Inter-Layer Amber Bounce & Backdrop Blend ([`src/core/coreSceneWebGL.ts`](src/core/coreSceneWebGL.ts), [`src/museum-experience.css`](src/museum-experience.css)):**
   - Three lighting studies benchmarked side-by-side at `04 The bedrock`, `65%` Explode, `2°` Orbit (`docs/preview/core/cinematic-studies/`): **A** (*Luxury neutral titanium studio*), **B** (*Cinematic warm amber product launch*), and **C** (*Balanced graphite, silver & copper*). Locked a balanced hybrid of **B & C**: overhead cool-ivory + front-left cool steel softboxes keeping top shoulders crisp brushed silver, paired with lower/rear warm amber rim kickers, two shadowless `PointLight` gap bounce sources (`gapLightUpper`/`gapLightLower`), subtle deck glow pools, and an unclipped CSS radial studio halo (zero canvas-box seam).
3. **Below-the-Fold Resource Contention Fix & Interaction Polish ([`src/StackScene3D.tsx`](src/StackScene3D.tsx), [`src/StackStory.tsx`](src/StackStory.tsx)):**
   - Gated lazy `import('./core/coreSceneWebGL')` (`586.66 kB` / `150.60 kB` gzip) on `IntersectionObserver` (`rootMargin: '650px 0px'`), scroll position, or `#stack-story` hash so `coreSceneWebGL` is **not** downloaded or shader-compiled at `y = 0` (`threeFetchedAtY0: false`).
   - Added a crisp desktop hairline SVG elbow leader & label (`stack-callout-overlay`) anchored to selected 3D modules and expanded `manualLock` scroll tolerance so slider adjustments never clobber clicked layer selection.
4. **Verified Benchmarks & Visual Deliverables (`docs/preview/core/cinematic-final/`):**
   - **5-run throttled mobile LCP (`390×844`, `4×` CPU, `1.6 Mbps` / `100 ms` RTT):** `[1624, 1640, 1632, 1620, 1632] ms` — **median `1,632 ms`**, **`0` CLS**, `threeFetchedAtY0: false` across all 5 runs (`1605 px` mobile stack height, `0 px` horizontal overflow).
   - **Hardware GPU vs Software SwiftShader:** Chrome `ANGLE D3D11` (`gpuMode: "hardware"`): **`16.67 ms` avg / `16.70 ms` p95** (`72` draw calls / `9,170` triangles idle base; `104` calls / `15,870` triangles during full trace); Software SwiftShader (`1.0×` DPR): `126.08 ms` avg / `150 ms` p95, `0` errors.
   - **Regression Suite (`npm run test:browser`):** **`29/29` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`**, `lcp: 1652 ms`, `cls: 0`, `38` requests (`985,658 B`); Firefox (`webgl`, `0` errors), WebKit (`webgl`, `0` errors), Canvas 2D fallback (`data-renderer="canvas"`), Focus mode, reduced motion, and [`computational-core-trace.webm`](docs/preview/core/computational-core-trace.webm) all verified.

### Computational Core — Premium Industrial Rendering Pass (Latest HEAD)

Refined materials, studio lighting, geometry batching, camera framing, mobile responsiveness, and GPU vs software rasterization behavior on `#stack-story` while preserving hero, project showcases, case studies, architecture inspector, labs, skills orbit, journey, milestones, credentials, and contact untouched:

1. **Material & Lighting Study (`A / B / C` Comparison -> Locked Cinematic Silver & Amber):**
   - Evaluated three unified studio finishes under identical `0%` assembled and `68%` exploded angles ([`docs/preview/core/studies/`](docs/preview/core/studies/)): **A** (*Neutral Titanium & Graphite*), **B** (*Premium Graphite & Restrained Copper*), and **C** (*Cinematic Silver & Amber*).
   - Selected **Study C**: continuous 360-degree beveled brushed-titanium perimeter collars (`0xc6d2dd`, gunmetal-titanium `0x8a99a6` on Stratum 04), neutral matte graphite decks (`0x151b23`) free of muddy brown tint, polished dark silicon dies with cool ALU photolithography textures, three-tier silver-shimmed Stratum 03 memory stacks, corner micro-fasteners & 14 rear cooling fins, studio softbox + cool horizon fill + warm rim + interior shadow bounce (`0x161f29`), and clean `4.0 cm` assembled reveal gaps plus unclipped `100%` exploded camera clearance.
2. **Draw-Call Batching, Mobile Fix & Accessibility Polish (`src/core/coreSceneWebGL.ts`, `src/styles.css`, `src/museum-experience.css`):**
   - Consolidated per-slab rims into shared cached rounded extrusions (`getCachedPlateGeo`, `curveSegments: 6`) and batched copper traces, vertical pins, rear guide rails, telescoping cantilever sleeves, cooling louvers, fasteners, standoffs, and fins into `InstancedMesh` batches (`113` -> **`86` draw calls**, `8,894` triangles across desktop WebGL).
   - Fixed the mobile Flexbox `flex-basis: 120px` expansion on `.stack-control-slider` (`flex: 0 0 auto` under `@media (max-width: 640px)`), adjusted mobile `.stack-stage` / `.stack-canvas-host` height (`304 px`) and camera distance, cutting mobile `#stack-story` height to `1,609 px` (`0 px` horizontal overflow).
   - Scoped `.skip-link` visibility cleanly to `:focus-visible` with off-canvas `transform: translateY(-200%)` so scrolled/element screenshots never catch off-screen focus artifacts.
3. **Benchmarks & Post-Edit Verification (`docs/preview/core/polished/`, [`tests/content.mjs`](tests/content.mjs), [`tests/portfolio.mjs`](tests/portfolio.mjs)):**
   - **Real Hardware GPU (`ANGLE D3D11`, Firefox & WebKit `hardware`):** **`86` draw calls**, **`8,894` triangles**, locked **`16.66 ms` avg / `16.70 ms` p95** (`60 FPS` VSync during active trace on Chrome D3D11; measured on isolated `64`-call base / `86`-call final); **Software SwiftShader:** capped to `1.0×` DPR (`avgMs: 115.94`, `p95Ms: 133.3`).
   - **Full Regression Suite (`npm run test:browser`):** **`29/29` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`**, `cls: 0`, critical LCP `2,172 ms` (`8` initial requests, `262,179 B`), WebGL-disabled Canvas 2D fallback (`data-renderer="canvas"`), Focus mode, reduced motion, and Chromium/Firefox/WebKit (`webgl`, `0` errors) all verified after the final code edit.

### Signature Experience Upgrade — The Computational Core (Baseline `a0cb264`)

Upgraded `#stack-story` (`End to end, without handoffs.`) into an explorable 3D **Computational Core** hardware artifact while preserving the editorial layout, dark technical grid, obsidian-ivory-amber palette, project scoping, scroll coupling, Focus mode compatibility, and verified repository claims:

1. **Technology Choice & Lazy Loading (`src/core/coreSceneWebGL.ts`, `src/core/coreSceneFallback2D.ts`, `src/StackScene3D.tsx`):**
   - **Selected Approach B (`three@0.187.0` procedural PBR WebGL) + Approach A Canvas 2D Fallback** over SVG/CSS layers or monolithic static Three.js loading.
   - `StackScene3D.tsx` probes WebGL cleanly on a detached probe canvas and dynamically lazy-loads `./core/coreSceneWebGL` only on WebGL-capable browsers (`StackScene3D` wrapper chunk `6.02 kB` / `2.62 kB` gzip; isolated Three.js core chunk `576.64 kB` / `147.66 kB` gzip; initial hero/entry chunk `266.74 kB` / `86.47 kB` gzip). When WebGL is unavailable or context is lost (`webglcontextlost`), the component swaps cleanly to [`src/core/coreSceneFallback2D.ts`](src/core/coreSceneFallback2D.ts) (`data-renderer="canvas"`).
   - Procedural `PMREMGenerator` soft studio lightbox reflections (`envMap`), tuned single shadow-casting warm key light (`PCFSoftShadowMap` with on-demand `shadowMap.autoUpdate = false` updates) + steel-blue horizon fill + warm amber rim & lower bounce light, micro-etched silicon photolithography & hardware silkscreen textures, instanced copper pads/ribs/fins, rear twin titanium rails with telescoping cantilever sleeves (zero Z-slide clipping), raycast layer & module picking, render-on-demand settle behavior, and deterministic `dispose()` + per-profile `clearProfileDynamicResources()`.

2. **Prototype Evaluation & Scoped Hardware Representation (`src/core/coreProfiles.ts`, `src/StackStory.tsx`, `src/museum-experience.css`):**
   - Prototyped three visual candidates (**Precision Semiconductor Core**, **Industrial Modular**, **Minimal**), compared captured renders (`docs/preview/core/candidates/`), locked **Precision Semiconductor Core** enriched with Stratum 02 milled titanium housings and Stratum 04 rear cooling fins, and removed temporary `?coreVariant=` branching before release.
   - Added interactive 3D module inspection (`modules`) synced bidirectionally between 3D slab/component raycasting and left-panel hardware selector cards, expanded `Trace request` controls (`Pause`, `Resume`, `Replay`, `Stop`) driving a guided rear optical waveguide beam + bus pulse animation along each project's real request path (`traceSteps`), and rendered explicit non-applicable morphology states (e.g., `Three-tier AWS` non-ML bypass probe pads + `Layer scope` note on Stratum 01; `ASL Gesture Studio` compact volatile SRAM ring strips + `No Relational DB` state on Stratum 03).

3. **Core Benchmarks, Visual Captures & Verification (`tests/content.mjs`, `tests/portfolio.mjs`, `docs/preview/core/`):**
   - Visual before/after & morphology evidence saved under [`docs/preview/core/baseline/`](docs/preview/core/baseline/), [`docs/preview/core/candidates/`](docs/preview/core/candidates/), [`docs/preview/core/final/`](docs/preview/core/final/), and [`docs/preview/core/computational-core-trace.webm`](docs/preview/core/computational-core-trace.webm).
   - **Chromium WebGL telemetry:** `113` draw calls, `7,160` triangles, `data-renderer="webgl"`, `0` runtime errors; Canvas 2D fallback verified (`data-renderer="canvas"`); Firefox (`200`, `webgl`) & WebKit (`200`, `webgl`) verified under clean loopback env; `0 px` horizontal overflow at `390×844` mobile & across full desktop sweep.
   - **Throttled mobile performance (`390×844`, `4×` CPU, `1.6 Mbps` / `150 ms` RTT):** `3`-run LCP samples `[1,636, 1,632, 1,612] ms` (**median `1,632 ms`**, `0` CLS); post-shadow-optimization `npm run test:browser`: **`29/29` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`**, single-run LCP **`1,668 ms`**, CLS **`0`**, `39` requests (`1,132,946 B`).

### V3 Museum Evolution Across Stages A–F

1. **Phase 0 · Reference Audit, Asset Provenance & V2 Snapshots (`58b1932`):**
   - Benchmarked all 10 live engineering/visualization references and documented findings in [`docs/CREATIVE_REVIEW.md`](docs/CREATIVE_REVIEW.md).
   - Audited all visual assets in [`docs/ASSET_PROVENANCE.md`](docs/ASSET_PROVENANCE.md) (zero scraped LPU/copyrighted photos, zero synthetic portrait fabrication) and prepared [`docs/PHOTO_REQUEST.md`](docs/PHOTO_REQUEST.md) with exact framing specs for optional future owner photography.
   - Archived V2 baseline captures under `docs/preview/baseline-v2/`.
2. **Stage A · Explorable 3D Stack & C4 System Inspector (`76c6294`):**
   - `src/StackScene3D.tsx`, `src/StackStory.tsx`: Added `Explode stack layers` (`0..100%`), bidirectional `Orbit stack view` (`-36..36°`), 4-hop `Trace request` data packet propagation along vertical conduits, `Reset view`, explicit 4-layer conceptual metaphor note, and 5 system presets (`All systems`, `CivicResolve AI`, `Mortgage AI`, `ASL Gesture Studio`, `Three-tier AWS`) linking directly to `#architecture`.
   - `src/Architecture.tsx`, `src/data/architecture.ts`: Added C4 Context overview & boundary badges, `Containers` vs `Dynamic trace` mode, interactive diagram zoom (`- / 100% / +`), structured `<dl>` (`CONTAINER / INPUTS / OUTPUTS / BOUNDARY`), AWS failover simulator (`Healthy 2-AZ / Fail EC2 · A / Single-AZ RDS / Reset`), and Mortgage rule-gate toggle (`Rule pass / Policy fail`).
3. **Stage B · Interactive Laboratory & Knowledge Universe (`07fdbc2`):**
   - `src/Lab.tsx`: Upgraded Banker's deadlock verifier with editable `Available (A/B/C)` inputs + per-process `Allocated` overrides (`0..Max`), k-NN Classifier with an `18×9` Voronoi decision boundary grid, `+ Add Class A / + Add Class B / Move query / Reset samples` + nearest-neighbor distance chips, and Cloud Routing with a `Zone capacity` (`40–100 req/s`) slider & explicit simulation caveat.
   - `src/NeuralExperiment.tsx`: Upgraded forward/sigmoid visualizer with selectable `H1..H4` node inspection, equation readout (`z -> σ(z)`), and adjustable `H_j output weight` slider (`-2.5..2.5`).
   - `src/SkillsOrbit.tsx`, `src/Profile.tsx`: Added selective glowing co-occurrence arcs to top 3 paired tools, clickable `Paired with` chips, `Applied in` deep links to `/projects/:slug`, domain filters, and keyword search (`Search verified skills`).
4. **Stage C · Editorial Case Studies & Share Fallback (`82b2f91`):**
   - `src/CaseStudyPage.tsx`, `src/data/caseStudies.ts`: Converted all 6 case studies into bespoke editorial layouts (`split-editorial`, `analytics-band`, `spatial-feature`, `topology-wide`, `discovery-panel`, `interactive-ledger`) with sticky left `CONTENTS` TOC rail, implementation scope box (`Implemented` vs `Illustrative`), structured `#sec-deepdive` specification tables, and header `Résumé` action.
   - `src/ProjectIndex.tsx`: Added accessible `role="status"` clipboard failure feedback (`"Copy URL manually"`).
5. **Stage D · Documentary Proof Wall & Journey Portrait Fix (`bf1ee41`):**
   - `src/Achievements.tsx`, `src/museum-experience.css`: Rebuilt Milestones as a varied documentary proof wall featuring an obsidian-amber `Adobe University Hackathon finalist` marquee, standing comparison cards (`Top 5` Contest, `250+` DSA), academic ledger card (`8.47 CGPA`), and `WNS Care Foundation` field note, transparently noting missing hackathon photography without fake imagery.
   - `src/EngineeringJourney.tsx`: Labeled authentic portrait provenance (`Genuine portrait (463×317 WebP)`) and fixed `.profile-lead > p.journey-bio` CSS specificity on `#about` for crisp contrast on obsidian.
6. **Stage E · Credentials Index Switcher, Focus Mode & Obsidian Signature (`aad0841`):**
   - `src/Credentials.tsx`: Preserved the desktop scroll-driven 3D stacked certificate deck (`01 / 09`–`09 / 09`), added direct `01..09` step pills + `View all 9 grid` / `Return to pinned deck` toggle, and aligned scroll positioning cleanly on mode switch.
   - `src/Navigation.tsx`, `src/museum-experience.css`: Defined unified `--dur-*` / `--ease-museum` tokens and added a site-wide **`Focus mode`** toggle (`html[data-focus-mode='true']`) in desktop header tools and mobile nav drawer to pause Lenis smooth scroll, non-essential animations, and pinned deck trapping for focused reading.
   - `src/Profile.tsx`: Added a circular portrait signature medallion (`gaurav-portrait.webp`) to the `#contact` obsidian closing stage.
7. **Stage F · Production SEO, Cache Headers, Cross-Browser Verification & Median Benchmarks:**
   - `vite.config.ts` & `tests/seo.mjs`: Preview builds (`SITE_ENV=preview`) now emit `Allow: /\nDisallow: /404.html` (no `Sitemap:`) in `robots.txt` alongside `dist/_headers` (`/*\n  X-Robots-Tag: noindex, nofollow`) so crawlers can read `noindex` directives rather than being blocked at fetch time.
   - `netlify.toml`: Added explicit `/assets/Gaurav.pdf` `Cache-Control = "public, max-age=3600, must-revalidate"` override after `/assets/*` immutable caching.
   - `src/CaseStudyPage.tsx`: Updated `resolveClientOrigin()` to resolve preview host origins (`*.netlify.app`, `gaurav-ojha-engineering-preview.berrymink1.chatgpt.site`) consistently at runtime.

### V3 Final Visual Polish & Release Verification (`dist/` Rebuilt & Tested on `http://127.0.0.1:4185`)

Applied after baseline `4b7c614c9815a76d80d0c674db5469f230a4fdbe` on `design/engineering-museum`:

1. **Removed Development-Facing Copy (`src/Achievements.tsx`, `src/EngineeringJourney.tsx`, `src/CaseStudyPage.tsx`):**
   - Removed internal asset/process strings (`Zero synthetic media`, `awaiting event photo`, `pending owner capture`, `Genuine portrait (463×317 WebP)`) from public UI while preserving them in [`docs/ASSET_PROVENANCE.md`](docs/ASSET_PROVENANCE.md), [`docs/PHOTO_REQUEST.md`](docs/PHOTO_REQUEST.md), and this handover guide.
   - Clearly separated self-reported résumé entries (`Résumé record`) from publicly archived community evidence (`Public archive record`), and distinguished repository baseline vs interactive browser simulation inside Case Study scope panels.
   - Retained authentic portrait assets (`/gaurav-portrait.webp` `463 × 317`) and added optional drop-in photo support (`MilestoneEntry.photoSrc`) for genuine future competition photographs without structural rewrites.
2. **Visual Readability & Per-Project Engineering Stack Accuracy (`src/StackStory.tsx`, `src/StackScene3D.tsx`, `src/SkillsOrbit.tsx`, `src/Architecture.tsx`, `src/museum-experience.css`):**
   - Fixed per-project stack layer metrics in `StackStory.tsx` and cached per-project 3D plate textures in `StackScene3D.tsx` so selecting `CivicResolve AI`, `Mortgage AI`, `ASL Gesture Studio`, or `Three-tier AWS` renders only technologies, routes, schemas, infrastructure, and metrics verified for that system (resolving prior cross-project metric mixing such as `10k Risk Trials` / `12,726 Val Splits` appearing under CivicResolve Memory).
   - Expanded collision solver clearances and minimum typography (`11–12.5 px`) in `SkillsOrbit.tsx`, nudged dynamic edge badges clear of horizontal subnet labels in `Architecture.tsx`, and raised technical micro-labels cleanly (`>= 11.5 px`) across museum sections.
3. **Mobile LCP Consistency (`src/App.tsx`, `src/Hero.tsx`, `src/Navigation.tsx`):**
   - Deferred below-the-fold chunk mounting by one animation frame after initial Hero paint (with instant unlock on hash navigation, scroll, pointer, or click) and deferred synchronous Hero WebGL shader compilation (`createPortraitRenderer`) and Lenis dynamic import (`500 ms` idle timeout) so `gaurav-portrait.webp` and `<h1>` paint uncontended.
   - Improved 3-run throttled mobile LCP from `[2,588, 2,360, 2,124] ms` (**median `2,360 ms`**) down to **`[1,952, 1,772, 1,708] ms`** (**median `1,772 ms`**, all runs `< 2,000 ms`, **`0` CLS**) under the same `390 × 844`, `4×` CPU, `1.6 Mbps / 150 ms RTT` limits.
4. **Complete Focus Mode Coverage (`src/Navigation.tsx`, `src/Hero.tsx`, `src/StackStory.tsx`, `src/StackScene3D.tsx`, `src/ProjectIndex.tsx`, `src/SkillsOrbit.tsx`, `src/EngineeringJourney.tsx`, `src/Credentials.tsx`, `src/museum-experience.css`):**
   - Exported `useCalmMode()` combining `prefers-reduced-motion: reduce` and `html[data-focus-mode='true']`; unpins `#projects` (`is-pinned-gallery`), `#stack-story`, `#certifications` (`is-pinned-certs`), and `#about` sticky chrome while halting continuous background RAF rotation, Lenis inertia, and CSS transitions without hiding any links, calculators, résumé actions, or certificates.
5. **Release Headers & Canonical Configuration (`src/data/site.ts`, `netlify.toml`, `tests/seo.mjs`):**
   - Fixed Netlify Deploy Preview canonical priority in `resolveSiteConfig()` so `CONTEXT=deploy-preview` prefers `DEPLOY_PRIME_URL` over Netlify's production `env.URL`.
   - Replaced overlapping `/assets/*` immutable caching in `netlify.toml` with disjoint rules (`/assets/*.js`, `/assets/*.css`, `/assets/*.woff2` immutable `31536000s`, `/assets/Gaurav.pdf` `max-age=3600, must-revalidate`).

### Latest Verification Summary (`dist/` Rebuilt & Tested on `http://127.0.0.1:4185`)

- **`npm run build` (`tsc --noEmit && vite build`):** Exited `0` in `1.76s`; `84` files emitted in `dist/` (including `6` static `/projects/<slug>/index.html` routes, `dist/assets/Gaurav.pdf` `114,238 B`, `0` `.docx` files).
- **`npm run test:browser` (`tests/portfolio.mjs`):** **`29/29` checks passed**, **`axeIssues: []`**, **`runtimeErrors: []`** (single-run LCP `1,716 ms`, CLS `0`, `38` requests, `988,346 B`).
- **Cross-Browser Matrix (`320, 360, 390, 768, 1024, 1440, 1920 px`):**
  - **Chromium (`v159`):** Passed (`7/7` widths `0` overflow, Hero/Focus mode/Stack/Lab/Case Study route, `0` errors).
  - **Firefox (`159.0`):** Passed (`7/7` widths `0` overflow, verified with Playwright loopback `proxy.bypass` + `firefoxUserPrefs`, `0` errors).
  - **WebKit (`27.2`):** Passed (`7/7` widths `0` overflow, verified with Playwright loopback `proxy.bypass`, `0` errors).
- **Local Vite Preview HTTP Headers (`http://127.0.0.1:4185`):**
  - `/` (`200 text/html`), `/robots.txt` (`200 text/plain`), `/assets/Gaurav.pdf` (`200 application/pdf`), `/projects/civicresolve-ai` (`200 text/html; charset=utf-8`); preview builds (`SITE_ENV=preview`) generate `dist/_headers` (`X-Robots-Tag: noindex, nofollow`) and `robots.txt` (`Allow: /\nDisallow: /404.html`).

| Stage / Milestone | Single-run mobile LCP | Repeated median LCP | CLS | Requests | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| V2 Baseline (`919de32`) | 1,640 ms | — | 0 | 37 | 970,520 B |
| V3 Pre-Polish (`4b7c614`) | 1,892 ms | 2,360 ms (`[2588, 2360, 2124] ms`) | 0 | 38 | 985,629 B |
| V3 Final Polish (current HEAD) | 1,716 ms | **1,772 ms** (`[1952, 1772, 1708] ms`) | 0 | 38 | 988,346 B |

[V3 Walkthrough Video (`v3-museum-tour.webm`)](docs/preview/v3-museum-tour.webm) · [Creative Review](docs/CREATIVE_REVIEW.md) · [Asset Provenance](docs/ASSET_PROVENANCE.md) · [Photo Request](docs/PHOTO_REQUEST.md) · [Credentials Pinned Deck](docs/preview/credentials-pinned.png) · [Documentary Milestones](docs/preview/achievements.png) · [Explorable Stack](docs/preview/stack-story.png)

## Previous handoff · Phase 5 & 6 Production Readiness, SEO & Final Polish (Codex Handover Ready)

Continue on `design/cinematic-hero`. Preceding verified baselines:
- `44f9c6345dd5f1130ff1a0c40ef1c2e7a983e0c3` (Phase 3 & 4 Unified Experience & Engineering Journey)
- `8e4dec94098d41a72c0ad364cc590ec5f15e1c4a` (Phase 1 & 2 Project Showcases & Dedicated Case Studies)
- `1a5f1fd088bd071d72128a9bfc42e8fcd4ff429a` (Cinematic Hero & Orbital Ribbon)
- `09109644d2f3eec035adefc9a12c2be3edd79ebc` (Design Enhancement / Credentials Stack)

Run `git rev-parse HEAD` in `C:\Users\gaura\OneDrive\Desktop\Portfolio` for the latest commit on `design/cinematic-hero`.

### Phase 5 & 6 Deliverables

1. **Design Freeze & Portrait Resolution Readiness (`src/portraitRelief.ts`, `src/EngineeringJourney.tsx`):**
   - Preserved the approved visual composition across Hero, Orbital Ribbon, 4-Layer Stack, Selected Projects, Dedicated Case Studies, Architecture Studies, Lab Experiments, Skills Orbit, Engineering Journey, Milestones, Credentials, and Obsidian Contact.
   - Inspected `public/gaurav-portrait.webp` (`463 × 317 VP8L`, `59,360` bytes) and `public/gaurav-ojha.png` (`463 × 317 PNG`, `107,659` bytes); confirmed no higher-resolution original photograph exists in the workspace or backup archives (zero artificial face synthesis applied).
   - Updated `makeTexture` and CPU scanline step scaling in `src/portraitRelief.ts` to scale cleanly up to `4x` above `463 × 317` so a higher-resolution same-aspect photograph works automatically, and added explicit `width={463} height={317}` attributes on the journey portrait `<img>`.
2. **Environment-Aware SEO, Static Route HTML & JSON-LD (`src/data/site.ts`, `index.html`, `vite.config.ts`, `src/CaseStudyPage.tsx`):**
   - `resolveSiteConfig()` resolves `https://gaurav-ojha-portfolio.netlify.app` (`index, follow`, full sitemap) for production builds (`SITE_ENV=production` or default `npm run build`), while `SITE_ENV=preview` / Netlify `deploy-preview` / `branch-deploy` automatically emits `noindex, nofollow` metadata, `User-agent: *\nDisallow: /` in `robots.txt`, and preview canonical URLs so temporary preview deployments are excluded from search indexing.
   - `vite.config.ts` emits static per-route `dist/projects/<slug>/index.html` files for all six case studies with unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:type="article"`, unique `og:image` (`1200 × 630`), `twitter:card="summary_large_image"`, and JSON-LD `@graph` (`SoftwareSourceCode` / `CreativeWork` + `BreadcrumbList`), plus `Person`, `WebSite`, `ProfilePage`, and 6-item `ItemList` JSON-LD on `dist/index.html`, a 7-route `dist/sitemap.xml`, and `configurePreviewServer` middleware mirroring Netlify's `/projects/<slug>` + HTTP `404` behavior locally.
   - `CaseStudyPage.tsx` synchronizes `<title>`, description, canonical, Open Graph, Twitter, and JSON-LD script dynamically during SPA route navigation and restores homepage values on return.
3. **Bespoke `1200 × 630` Social Sharing Assets (`scripts/generate-og.mjs`, `public/og-image.png`, `public/og/<slug>.png`):**
   - Generated seven `1200 × 630` PNG social cards matching the obsidian, ivory, and warm amber aesthetic using bundled `Bricolage Grotesque` / `Geist`, the genuine `/gaurav-portrait.webp` portrait (`public/og-image.png`), and authentic `public/work/*.webp` captures (`public/og/<slug>.png`). Note: legacy root `og-image.png` / `og-image.svg` remain untouched outside `public/` per prior history rules.
4. **Usability, Routing, Link Audit & Security (`src/App.tsx`, `src/CaseStudyPage.tsx`, `netlify.toml`, `public/_redirects`):**
   - Added graceful `role="status"` clipboard failure feedback (`"Copy URL from address bar: /projects/<slug>"`) in `CaseStudyPage.tsx`.
   - Added explicit valid project rules and `/* /404.html 404` catch-all in `public/_redirects`, preview middleware `404` response, and client-side `Not found` route screen in `src/App.tsx`.
   - Configured `netlify.toml` with `[context.production.environment]`, `[context.deploy-preview.environment]`, `[context.branch-deploy.environment]`, security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`), and asset cache headers.
   - `npm audit`: `{ info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 }`. Verified `dist/assets/Gaurav.pdf` (`%PDF-`), zero `.docx` files in `dist/`, privacy-redacted `/certs/*`, and `rel="noreferrer"` on external `target="_blank"` anchors.
5. **External Link Audit (23 Live URLs Checked):**
   - **22 / 23** returned **HTTP `200`** live (GitHub profile, all 6 project repos, all committed GitHub `blob`/`tree` evidence links, `Mortgage AI` & `ASL Gesture Studio` Vercel deployments, CipherSchools preview, Wingspan portal, Examly certificate).
   - **1 / 23** (`https://www.linkedin.com/in/gaurav-ojha18/`) returned **HTTP `999`** (standard LinkedIn anti-bot challenge to headless fetch, resolving `https://www.linkedin.com/in/gaurav-ojha18`).
6. **Phase 5 & 6 Verification (`npm run build` & `tests/portfolio.mjs` + `tests/seo.mjs`):**
   - `npm run build` (`tsc --noEmit && vite build`): exited `0` in `1.66s` (`dist/index.html` `8.51 kB │ gzip: 2.45 kB`, all static routes and assets generated cleanly).
   - `npm run test:browser` (`node tests/portfolio.mjs` against `http://127.0.0.1:4185`): **`26/26` checks passed**, **`axeIssues: []`** (14 WCAG 2.2 AA scans across desktop, mobile, 404 state, interactive workflows & scroll stages), **`runtimeErrors: []`**.
   - **Cross-viewport sweep:** `scrollWidth <= clientWidth` (`0` overflow) verified across **320, 360, 390, 768, 1024, 1440, and 1920 px** on homepage and `/projects/mortgage-ai`.
   - **Known browser coverage limitation:** Chromium (`159.0.8154.6`) passed full execution; Firefox and WebKit Playwright browser binaries are not installed on this workstation (`Executable doesn't exist`), and desktop Chrome remote debugging (`DevToolsActivePort`) was unavailable.

| Throttled mobile metric | Handover baseline (`0910964`) | Cinematic hero (`1a5f1fd`) | Phase 1 & 2 (`8e4dec9`) | Phase 3 & 4 (`44f9c63`) | Phase 5 & 6 final |
| --- | ---: | ---: | ---: | ---: | ---: |
| Largest Contentful Paint | 1,508 ms | 1,788 ms | 1,972 ms | 1,644 ms | 1,640 ms |
| Cumulative Layout Shift | 0 | 0 | 0 | 0 | 0 |
| Resource requests | 33 | 35 | 37 | 37 | 37 |
| Resource transfer | 929,443 B | 954,797 B | 963,125 B | 970,056 B | 970,520 B |

[Desktop Hero](docs/preview/desktop.png) · [Mobile Hero](docs/preview/mobile.png) · [Selected Projects](docs/preview/projects.png) · [Case Study Page](docs/preview/case-study-civic.png) · [Main OG Card](public/og-image.png) · [CivicResolve OG Card](public/og/civicresolve-ai.png)

## Previous handoff · Phase 3 & 4 Unified Experience & Interactive Engineering Journey

Continue on `design/cinematic-hero`. Preceding Phase 1 & 2 baseline: `8e4dec94098d41a72c0ad364cc590ec5f15e1c4a` (preceded by `1a5f1fd088bd071d72128a9bfc42e8fcd4ff429a`). Run `git rev-parse HEAD` in this checkout for the latest revision.

**Unified visual system (`src/journey-experience.css`).** Consolidated section focus treatments, radial atmospheric seam lighting across obsidian and limestone/ivory bands, consistent scroll-margin offsets (`scroll-margin-top`) for sticky navigation landings, and reduced-motion fallbacks across the portfolio.

**Chronological Engineering Journey (`src/EngineeringJourney.tsx`, `#about`).** Replaced the collapsible about dossier with a sticky desktop stage + illuminated scroll-driven vertical spine (`01 / Foundations` → `06 / Present direction`). Supports forward and reverse scroll synchronization, stage Prev/Next and `26px` dot tab controls, custom schematic SVGs per phase, portrait plate (`/gaurav-portrait.webp`), verified dossier quartet (`8.47` CGPA, `250+` DSA problems, `6` Projects, `9` Credentials), direct certificate links (`/certs/cloud-fundamentals.png`, `/certs/cipher-devops.pdf`, `/certs/cpp-infosys.pdf`, `/certs/oracle-agentic-ai.pdf`), `/projects/:slug` deep links, and natural vertical layout on mobile.

**Refined Milestones proof ledger (`src/Achievements.tsx`, `#achievements`).** Refactored the 5 verified milestones (`8.47 CGPA at LPU`, `250+ DSA problems solved`, `Adobe University Hackathon finalist`, `Top 5 coding contest performer`, `WNS Care Foundation volunteer instructor`) from collapsed accordions into immediately scannable proof cards (full-width lead card + balanced 2×2 grid) with sticky desktop summary framing and direct verification links.

**Obsidian & Warm Amber Closing Chapter (`src/Profile.tsx`, `#contact`).** Elevated Contact from a flat solid band into an obsidian atmospheric closing stage with warm amber glow, mixed display + Georgia italic typography (*"Let’s build something sharp."*), crisp high-contrast `Copy email` (`navigator.clipboard`), `Download résumé` (`public/assets/Gaurav.pdf`), dark `.email-draft` composer, GitHub / LinkedIn / Academic Base cards, and a WCAG-compliant `#5b6d7a` sculptural footer wordmark.

**Verification (Phase 3 & 4 latest run).** `npm run build` (`tsc --noEmit && vite build`) exited `0` in `1.64s`. Playwright (`node tests/portfolio.mjs`) passed **`24/24` checks** across `320–1440 px` (including 13 `axe-core` WCAG 2.2 AA accessibility scans, forward/reverse Engineering Journey scroll & stage controls, `Cloud foundations` HTTP `200` certificate lookup, 5 visible Milestones cards, Obsidian Contact & `.email-draft`, WebGL/Canvas fallback, and all prior Hero/Projects/CaseStudy/Architecture/Lab/Skills/Credentials checks). `axeIssues: []` (`0` violations) and `runtimeErrors: []` (`0` errors).

| Throttled mobile metric | Handover baseline (`0910964`) | Cinematic hero (`1a5f1fd`) | Phase 1 & 2 (`8e4dec9`) | Phase 3 & 4 latest |
| --- | ---: | ---: | ---: | ---: |
| Largest Contentful Paint | 1,508 ms | 1,788 ms | 1,972 ms | 1,644 ms |
| Cumulative Layout Shift | 0 | 0 | 0 | 0 |
| Resource requests | 33 | 35 | 37 | 37 |
| Resource transfer | 929,443 B | 954,797 B | 963,125 B | 970,056 B |

[Journey Stage](docs/preview/journey.png) · [Mobile Journey](docs/preview/mobile-journey.png) · [Milestones Grid](docs/preview/achievements.png) · [Obsidian Contact](docs/preview/contact.png) · [Mobile Contact](docs/preview/mobile-contact.png) · [Desktop Full Page](docs/preview/desktop-full.png) · [Journey Interaction Recording](docs/preview/journey-experience.webm)

## Previous handoff · Phase 1 & 2 Showcase & Dedicated Case Studies

Continue on `design/cinematic-hero`. Its approved baseline before Phase 1 & 2 was `1a5f1fd088bd071d72128a9bfc42e8fcd4ff429a` (preceded by `09109644d2f3eec035adefc9a12c2be3edd79ebc` on `design/cinematic-enhancement`). Run `git rev-parse HEAD` in this checkout for the complete revision.

**Projects showcase.** `src/ProjectIndex.tsx` and lazy-loaded `src/ProjectVisuals.tsx` upgrade Selected Projects into atmospheric obsidian/ivory/amber split stages with perspective screenshot frames, restrained cursor parallax, filter/keyboard/swipe navigation and project-specific interactive instruments (`CivicResolve AI` predefined complaint triage + HTTP 409 lock conflict simulation; `Mortgage AI` XGBoost `0.9438` vs LightGBM `0.9405` bars + illustrative 10,000-scenario stress curve toggle; `ASL Gesture Studio` webcam-free 21-point 3D hand rotation reusing measured `detected_Z_Z683.jpg` landmarks; `Three-tier AWS` 2-AZ ALB/EC2 failover preview; `CollegeFind` rank-fit fallback preview; `Deadlock Toolkit` Wait-For cycle toggle).

**Shareable case studies.** `src/CaseStudyPage.tsx` and `src/data/caseStudies.ts` replace modal dialogs with dedicated history-routed `/projects/<slug>` pages (`/projects/civicresolve-ai`, `/projects/mortgage-ai`, `/projects/asl-gesture-studio`, `/projects/three-tier-aws`, `/projects/collegefind`, `/projects/deadlock-toolkit`). Each includes a sticky recruiter bar (`Return to portfolio`, `Share project URL`, `View GitHub`, `Launch live demo`), Overview, Problem, Engineering contribution, Architecture flow + deep links to `#architecture` / `#experiments`, expandable Technical challenges, Results, Evidence and Previous/Next case study pagination. `vite.config.ts` emits per-route `dist/projects/<slug>/index.html` static entrypoints and `public/_redirects` preserves Netlify SPA routing on refresh and direct URLs.

**Hero, orbit & navigation preserved.** The Codex-approved cinematic hero (`src/Hero.tsx`, `src/OrbitalRibbon.tsx`, `src/portraitRelief.ts`, `src/cinematic-hero.css`), deferred fragment restoration (`src/App.tsx`), 4-layer stack (`src/StackScene3D.tsx`), 4 experiments, skills orbit and scroll-driven 9-certificate showcase remain intact.

**Verification.** `npm run build` (`tsc --noEmit && vite build`) exited `0` in `5.86s` and emitted `76` files across `dist/` including all six `dist/projects/<slug>/index.html` routes. Chromium passed `21/21` checks across `320–1440 px` (including flagship interactive widgets, `/projects/:slug` direct HTTP `200` loads, browser reload, history Back/Forward, clipboard URL sharing, mobile swipe + touch tap, all 6 keyboard orbital destinations, 4 experiments and 9 certificates). Axe reported `0` accessibility violations (`axeIssues: []`) and the browser reported `0` runtime errors (`runtimeErrors: []`).

| Throttled mobile metric | Handover baseline (`0910964`) | Cinematic hero (`1a5f1fd`) | Phase 1 & 2 showcases |
| --- | ---: | ---: | ---: |
| Largest Contentful Paint | 1,508 ms | 1,788 ms | 1,972 ms |
| Cumulative Layout Shift | 0 | 0 | 0 |
| Resource requests | 33 | 35 | 37 |
| Resource transfer | 929,443 B | 954,797 B | 963,125 B |

Measurements used the existing Chromium profile at 390 × 844 with 4× CPU slowdown, 100 ms latency and a 200,000 B/s download limit. Interactive showcase visualizations run deterministic repository presets (no live backend inference server).

**Review.** Local Vite preview runs at [port 4185](http://127.0.0.1:4185/) (reproducible via `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4185`, with `$env:PORTFOLIO_URL="http://127.0.0.1:4185"; npm run test:browser`). Note a prior preview server was also observed listening on port `4196`.

[Desktop Hero](docs/preview/desktop.png) · [CivicResolve Stage](docs/preview/projects-civic.png) · [Mortgage AI Stage](docs/preview/projects-mortgage.png) · [ASL Gesture Stage](docs/preview/projects-asl.png) · [Case Study Page](docs/preview/case-study-civic.png) · [Mobile Projects](docs/preview/mobile-projects.png) · [Projects Interaction Recording](docs/preview/projects-interaction.webm)

## 1. Separation Summary & Locations

| Item | Path / Reference | Status |
| --- | --- | --- |
| Active Portfolio Workspace | `C:\Users\gaura\OneDrive\Desktop\Portfolio` | Independent Git repo & `node_modules` |
| Portfolio GitHub Remote | `https://github.com/Gaurav-Ojha65/portfolio.git` | Connected as `origin` |
| Active Handoff Branch | `design/cinematic-hero` | Review branch based on `09109644d2f3eec035adefc9a12c2be3edd79ebc` |
| Production Branch (`main`) | `main` (`04593a4`) | Preserved untouched (`0` ahead / `0` behind `origin/main`) |
| Recoverable Backup & Archive | `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` | Git bundle (`portfolio-all-branches.bundle`), pre-migration archive (`portfolio-pre-migration.tar.gz`), unique helper artifacts archive (`portfolio-helper-artifacts-20261202.tar.gz`), SHA-256 manifests |
| Legacy Nested Directory & Helpers | `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\portfolio` + 9 portfolio helper items | Archived (where unique) and removed after explicit owner approval |
| GrievanceGPT / CivicResolveAI | `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\CivicResolveAI` & `CivicResolveAI-civicassist` | Untouched (`63e1fd7` / `f771192`; pre-existing GrievanceGPT working files left undisturbed) |

## 2. Project Structure

```text
Portfolio/
├── .openai/
│   └── hosting.json              # Static preview hosting target (dist/)
├── docs/
│   ├── content-audit.md          # Evidence, privacy edits, and audit record
│   └── preview/                  # Desktop, mobile & workflow Playwright screenshots and .webm captures
├── public/
│   ├── architecture/             # Original SVG diagrams (aws-original.svg, mortgage-original.svg)
│   ├── assets/
│   │   └── Gaurav.pdf            # Public privacy-edited résumé PDF
│   ├── certs/                    # 9 privacy-edited PDF/PNG certificates + previews/*.webp
│   ├── licenses/                 # Third-party font/library notices
│   ├── og/                       # 6 bespoke 1200x630 Open Graph PNGs (one per /projects/<slug>)
│   ├── work/                     # 6 project showcase .webp screenshots
│   ├── _redirects                # Explicit /projects/<slug> 200 rules + /* /404.html 404 fallback
│   ├── 404.html
│   ├── favicon.svg
│   ├── gaurav-ojha.png
│   ├── gaurav-portrait.webp      # Hero portrait & WebGL/Canvas height-field source (463x317)
│   ├── og-image.png              # 1200x630 Obsidian & Amber Open Graph portrait card
│   ├── robots.txt                # Production robots rules (overridden in dist/ when SITE_ENV=preview)
│   └── sitemap.xml               # Production sitemap covering / + 6 /projects/<slug> URLs
├── scripts/
│   └── generate-og.mjs           # Chromium generator for public/og-image.png & public/og/*.png
├── src/
│   ├── data/
│   │   ├── architecture.ts       # 4 system architecture walkthroughs + ASL 21-point hand study
│   │   ├── caseStudies.ts        # Full case study narratives, metrics, challenges & architecture flows
│   │   ├── projects.ts           # 6 featured project routes/slugs + 4 additional projects
│   │   └── site.ts               # Env-aware origin/robots resolution, page meta & JSON-LD builders
│   ├── Achievements.tsx          # Open 5-card verified Milestones proof ledger
│   ├── App.tsx                   # Top-level routing (/projects/:slug, 404 fallback), scroll/focus restoration
│   ├── Architecture.tsx          # Interactive architecture stepper, HTTP 409 demo, rotatable hand SVG
│   ├── CaseStudyPage.tsx         # Dedicated /projects/:slug case study, SPA head sync & share fallback
│   ├── CertificateMat.tsx        # Eager/synchronous wrapper for primary certificate visual
│   ├── Credentials.tsx           # Scroll-driven pinned 3D certificate deck (desktop) & sequential vertical gallery (mobile/reduced-motion)
│   ├── EngineeringJourney.tsx    # Scroll-driven 6-phase chronological journey with schematic stage
│   ├── Hero.tsx                  # Photographic relief hero (Study / Photograph / 3D relief modes)
│   ├── Lab.tsx                   # Interactive engineering experiments (Banker's, k-NN, AWS failover)
│   ├── Navigation.tsx            # Floating header, Lenis smooth scrolling, `scrollToPosition`, mobile drawer
│   ├── NeuralExperiment.tsx      # Local neural network experiment
│   ├── Profile.tsx               # Skills coverage & Obsidian + Amber closing Contact chapter
│   ├── ProjectIndex.tsx          # Scroll-driven horizontal product stages, filters, touch swipe, URL sharing
│   ├── ProjectVisuals.tsx        # Lazy interactive showcase visual widgets across all 6 projects
│   ├── SkillsOrbit.tsx           # Interactive 3D orbital skills selector linked to project filtering
│   ├── SpatialFigure.tsx         # Rotatable 3D SVG projection for resource & routing experiments
│   ├── StackScene3D.tsx          # Custom 3D hardware stack renderer
│   ├── StackStory.tsx            # 4-layer engineering stack walkthrough (`83.80% Validation Accuracy`, `0.7453 Macro-F1`)
│   ├── TaglineReveal.tsx         # Scroll-driven word-by-word engineering statement reveal
│   ├── cinematic-hero.css        # Cinematic hero & orbital domain ribbon responsive styling
│   ├── content.css               # Credentials showcase, architecture, and profile section styles
│   ├── journey-experience.css    # Unified seam lighting, EngineeringJourney, Milestones, Contact & 404 styles
│   ├── lab.css                   # Interactive lab styles
│   ├── museum-experience.css     # V3 Living Museum layout, C4 inspector, Focus mode & readability overrides
│   ├── main.tsx                  # React 19 root mount
│   ├── portraitRelief.ts         # Resolution-scalable WebGL2 shader + 2D Canvas fallback relief renderer
│   ├── projects-showcase.css     # Cinematic showcase plates & /projects/:slug case study styles
│   └── styles.css                # Core layout, typography, hero, stack story, and project index styles
├── tests/
│   ├── content.mjs               # Checks workflows, 9 credentials, viewer dialog, drawings, email draft
│   ├── hero.mjs                  # Hero orbital ribbon, perspective projection & WebGL loss recovery tests
│   ├── portfolio.mjs             # Full Playwright + axe-core WCAG + showcase + /projects/:slug + throttled mobile LCP/CLS suite
│   └── seo.mjs                   # Static HTML SEO, 7x OG PNGs, JSON-LD, sitemap/robots, preview noindex, 404 & 320-1920px checks
├── vite.config.ts                # Emits SEO-enriched dist/index.html, /projects/<slug>/index.html, sitemap & robots.txt
├── index.html                    # Vite HTML entry point
├── netlify.toml                  # Netlify build & publish configuration
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── HANDOVER.md                   # This document
├── favicon.svg                   # Legacy root file retained from initial branch history
├── og-image.png                  # Legacy root file retained from initial branch history
├── og-image.svg                  # Legacy root file retained from initial branch history
├── script.js                     # Legacy root file retained from initial branch history
└── styles.css                    # Legacy root file retained from initial branch history
```

Generated locally (Git-ignored): `node_modules/` and `dist/`.

## 3. Git Configuration & Recent Branch History

- **Remote `origin`**: `https://github.com/Gaurav-Ojha65/portfolio.git`
- **Production branch (`main`)**: Preserved untouched at `04593a4` (*Replace placeholder domain with Netlify URL*), aligned 0 ahead / 0 behind `origin/main`.
- **Preceding branch (`design/cinematic-enhancement`)**: Branched from `design/photographic-relief-portfolio` (`5faf198`) with the latest UI, performance, and Credentials refinements:
  - `819f499` — *Elevate hero, 3D stack story, orbital skills rack, and mobile responsiveness*
  - `e3b1f22` — *Upgrade Selected projects into scroll-driven horizontal gallery*
  - `72513fa` — *Upgrade 4-layer stack stage with physical 3D hardware renderer*
  - `3aeabad` — *Refine cinematic presentation, interactive diagrams, skills orbit, and mobile LCP*
  - `a0d8361` — *Redesign Credentials into pinned scroll-driven certificate showcase*
- **Other local preserved branches**:
  - `design/photographic-relief-portfolio` (`5faf198`)
  - `design/cinematic-project-index` (`fd753f5`)
  - `design/interactive-engineering-portfolio` (`fd753f5`)
- **Commit author identity**: Local repository `user.name` (`Gaurav Ojha`) and `user.email` (`gauravojhavaranasi@gmail.com`) are configured in `Portfolio/.git/config`.
- **Note on HTTPS proxy environments**: System Git on Windows defaults to `http.sslBackend=schannel`. When running Git behind a tool/IDE HTTPS proxy where `schannel` reports `SEC_E_UNTRUSTED_ROOT`, pass `-c http.sslBackend=openssl` on the command line.

## 4. Previous Implementation Highlights (`design/cinematic-enhancement`)

1. **Hero & Personal Branding (`Hero.tsx`, `portraitRelief.ts`)**: Refined composition integrating the portrait (`Photograph`, `Study`, `3D relief`), reduced chrome, and preserved WebGL2 + Canvas luminance relief fallback.
2. **4-Layer Stack Stage & Tagline (`StackStory.tsx`, `StackScene3D.tsx`, `TaglineReveal.tsx`)**: Added an interactive 3D hardware layer renderer (`The models`, `The engine`, `The memory`, `The bedrock`) with metric/tool pills (`0.9438 ROC AUC`, `83.80% Validation Accuracy`, `0.7453 Macro-F1`, `21 XYZ Landmarks`) and scroll-driven editorial tagline reveal.
3. **Scroll-Driven Selected Projects (`ProjectIndex.tsx`)**: Upgraded project showcase into a horizontal scroll-driven stage with live demos, modal case studies, and discipline/skill filtering.
4. **Interactive Architecture, Lab & Skills Orbit (`Architecture.tsx`, `Lab.tsx`, `SkillsOrbit.tsx`)**: Upgraded the 3D orbital skill rack and preserved all 4 engineering experiments, architecture flows, and ASL 21-point hand landmark visualization.
5. **Scroll-Driven Pinned Credentials Showcase (`Credentials.tsx`, `content.css`)**:
   - Replaced manual right-hand list and mobile dropdown with a sticky desktop `01 / 09`–`09 / 09` scroll-driven 3D certificate stack supporting forward & reverse scroll, keyboard/button steppers, fullscreen lightbox (`Inspect fullscreen`), original PDF/PNG & issuer verification links, privacy caption, and seamless scroll release into Contact.
   - Kept natural vertical sequential cards with `IntersectionObserver` reveal on mobile (`<= 820px`) and static accessible layout under `prefers-reduced-motion: reduce`.
   - Added post-load `new Image()` certificate thumbnail warming so initial throttled LCP stays fast while full-page desktop/mobile screenshots render all 9 certificates without blank mats.

## 5. Development & Latest Verification Results

Verified with Node.js `v24.20.0` (requires Node.js `>= 22.12`).

```powershell
# Clean dependency install
npm ci

# Local development server
npm run dev

# Type-check and production build (outputs 64 static files to dist/)
npm run build

# Serve production build locally
npm run preview -- --host 127.0.0.1 --port 4185

# Run automated Chromium + WCAG axe-core + performance verification
$env:PORTFOLIO_URL = "http://127.0.0.1:4185"
npm run test:browser
```

**Baseline Playwright suite results (post-Credentials redesign, commit `a0d8361`):**
- `npm run build` (`tsc --noEmit && vite build`): exited `0` (`1.79s`, `64` files emitted to `dist/`).
- `npm run test:browser` (`node tests/portfolio.mjs` against `http://127.0.0.1:4185`): **`20/20` checks passed**, `axeIssues: []` (`0` WCAG 2.2 AA violations across desktop, mobile, modals, architecture, experiments, reduced-motion, and pinned Credentials states), `runtimeErrors: []`.
- **Throttled Mobile Vitals:** `lcp: 1508ms` (`< 2.5s`), `cls: 0`, `33` requests (`929,443` bytes).
- **Visual Captures (`docs/preview/`):** All 12 captures in `docs/preview/` were regenerated during `npm run test:browser`, with `desktop-full.png`, `mobile-full.png`, `credentials.png`, and `mobile-certificate.png` visually inspected.

## 6. Production Deployment & Rollback Procedures

Two deployment targets are configured:

1. **Netlify Production (`main` branch — `https://gaurav-ojha-portfolio.netlify.app/`)**
   - Build config: `netlify.toml` (`command = "npm run build"`, `publish = "dist"`, `[context.production.environment] SITE_ENV="production"` and `VITE_SITE_URL="https://gaurav-ojha-portfolio.netlify.app"`).
   - **Exact deployment procedure (when ready to go live):**
     1. Run final Codex audit checklist below on `design/engineering-museum`.
     2. Switch Netlify or merge via fast-forward / squash PR from `design/engineering-museum` into `main` only after explicit owner sign-off (`git checkout main && git merge --no-ff design/engineering-museum && git push origin main`).
     3. Verify Netlify production deploy logs confirm `SITE_ENV="production"`, HTTP `200` on `/` + all six `/projects/<slug>` routes + `/og-image.png` + `/og/<slug>.png` + `/sitemap.xml` (`7` URLs), and HTTP `404` on `/projects/does-not-exist`.
2. **Temporary Preview Hosting (`design/engineering-museum` — `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/`)**
   - Configuration: `.openai/hosting.json` (`"static": { "directory": "dist" }`).
   - Build preview with search indexing disabled: `$env:SITE_ENV="preview"; npm run build` (sets `noindex, nofollow`, `Allow: /` + `Disallow: /404.html` without `Sitemap:`, and emits `dist/_headers` with `X-Robots-Tag: noindex, nofollow`), then republish `dist/` via Codex's ChatGPT preview hosting tool (`appgprj_6b0e85e6e4748191a8168a0c78742b54`).
3. **Rollback Procedure:**
   - **Instant Netlify rollback:** Select the previous `04593a4` production deploy in Netlify Deploys and click **Publish deploy**.
   - **Git rollback:** Keep `04593a4` (`main`) and `919de32` (`design/cinematic-hero`) intact or revert cleanly via `git checkout main && git revert -m 1 HEAD && git push origin main` (never force-push shared history).

## 7. Cleanup Archive & Retained Items

Before removing the legacy nested `GrievanceGPT\portfolio` folder and Codex helper files, unique items unrelated to CivicResolve AI / CivicAssist AI were archived to `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` (`portfolio-all-branches.bundle`, `portfolio-pre-migration.tar.gz`, `portfolio-helper-artifacts-20261202.tar.gz`). `CivicResolveAI` (`63e1fd7`) and `CivicResolveAI-civicassist` (`f771192`) inside `GrievanceGPT\` remain untouched.

## 8. Recommended Final Codex Audit Checklist (`design/engineering-museum`)

1. **Physical device spot-check & preview publish:** Automated desktop/mobile checks have now passed across Chromium, Firefox (`159.0`), and WebKit (`27.2`) (`320–1920 px`); run a manual touch/Focus-mode spot check on a physical phone (`iOS Safari` / `Android Chrome`) and republish the `SITE_ENV=preview` build to `.openai/hosting.json` preview (`https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/`).
2. **Higher-resolution photograph drop-in (optional):** If a genuine high-resolution (`>= 926 × 634`) photograph with matching framing is provided by the owner later, overwrite `public/gaurav-portrait.webp` — `portraitRelief.ts` already scales cleanly up to `4x`.
3. **Legacy root files cleanup (optional before merging to `main`):** Decide whether legacy static-site files at repository root (`script.js`, `styles.css`, `favicon.svg`, `og-image.png`, `og-image.svg`) should be deleted cleanly on `main`.
4. **Live social debugger check post-deploy:** After deploying `main` to Netlify, test `https://gaurav-ojha-portfolio.netlify.app/` and `/projects/civicresolve-ai` in Open Graph / LinkedIn / Twitter card validators, and confirm live `robots.txt` + `sitemap.xml` indexing behavior.
5. **Remaining scope boundaries:** Showcase simulations run curated illustrative presets rather than live inference endpoints; `CivicResolve AI`, `Three-tier AWS`, and `CollegeFind` point to source/architecture evidence (`Mortgage AI` and `ASL Gesture Studio` include live demo URLs).
