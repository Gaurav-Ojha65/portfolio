# Portfolio V4.1 — Visual First, Text on Demand Review

**Branch:** `design/visual-first`  
**Verified Base:** `release/final-review` (`7f811cdd77890c0fa44d2a95736b796178b29653`)  
**V4.1 Implementation Commit:** `124758ab7e7fb1475c24c0a890ce12ac8347f851` (plus Stage E test expectations & documentation on `design/visual-first`)  
**Workspace:** `C:\Users\gaura\OneDrive\Desktop\Portfolio`

---

## 1. Executive Summary

Portfolio V4.1 restructures the homepage experience around **"Show, don't tell · Interact, don't explain · Reveal, don't overwhelm"**, cutting default-visible descriptive homepage prose from **`1,655` words to `791` words (`-52.2%`)** and Follow-the-Intelligence dock paragraph prose from **`26` words to `0` (`-100%`)** without removing technical depth, math kernels, evidence provenance, case studies, or accessibility features.

Every performance guardrail established in `release/final-review` (`7f811cd`) was preserved:
- Critical entry CSS remains **`23.44 kB` raw / `6.87 kB` gzip**.
- Median cold mobile LCP across 5 throttled runs (`390×844`, `4×` CPU, `1.6 Mbps`, `100 ms` RTT) is **`1,424 ms`** (worst **`2,300 ms`**, **`CLS: 0`**, `threeFetchedAtY0: false` on all 5 runs).
- Automated regression passed **`46/46` Playwright checks** (including new Stage H progressive-disclosure keyboard/touch checks), **`0` `axe-core` WCAG 2.0/2.1/2.2 AA violations**, and **`0` runtime/network errors**.

---

## 2. Architecture: Unified Accessible Progressive Disclosure (`src/Disclosure.tsx`)

All newly collapsed technical notes, specifications, provenance narratives, and secondary actions share a single accessible disclosure primitive:

- **Control semantics:** Renders `<button type="button" aria-expanded={expanded} aria-controls={panelId}>` with stable button labels (never changing accessible button names on toggle per WCAG 4.1.2) and optional concise count/tool hints (`7 tools`, `45 verified tools`, `3 components`).
- **Panel semantics:** Controlled `<div id={panelId} role="region" aria-labelledby={buttonId} hidden={!expanded}>` styled via `.vf-disclosure-panel[hidden] { display: none; }` inside below-the-fold CSS (`src/sections-below.css`, built into lazy `Disclosure-*.css`) so critical entry CSS stayed unchanged at `23.44 kB`.
- **Keyboard & touch interaction:** Supports native `Enter` and `Space` activation, focus visibility rings, touch `tap`, and smooth height/visibility transitions under `prefers-reduced-motion`.

---

## 3. Section-by-Section Visual-First Audit & Word-Count Reduction

### Measured Default-Visible Word Counts (`release/final-review` Baseline vs. V4.1 After)

Measured via headless Chromium DOM walk (`y = 0` desktop homepage, excluding `[hidden]` ancestors and navigation chrome):

| Section / Surface | Baseline Descriptive Words | After Descriptive Words | Reduction | Baseline Non-Control | After Non-Control |
| --- | ---: | ---: | ---: | ---: | ---: |
| `#home` · Hero | 13 | 12 | **-7.7%** | 57 | 56 |
| `#stack-story` · Computational Core | 78 | 39 | **-50.0%** | 89 | 48 |
| `#projects` · Selected Projects | 356 | 239 | **-32.9%** | 421 | 300 |
| `#architecture` · System Architecture | 112 | 35 | **-68.8%** | 137 | 52 |
| `#experiments` · Engineering Lab | 149 | 91 | **-38.9%** | 180 | 122 |
| `#skills` · Engineering DNA | 148 | 61 | **-58.8%** | 169 | 75 |
| `#about` · Engineering Journey | 308 | 143 | **-53.6%** | 314 | 149 |
| `#achievements` · Achievements | 146 | 31 | **-78.8%** | 180 | 65 |
| `#evidence-vault` · Evidence Vault | 248 | 78 | **-68.5%** | 305 | 135 |
| `#certifications` · Credentials | 45 | 33 | **-26.7%** | 115 | 103 |
| `#contact` · Contact | 52 | 29 | **-44.2%** | 77 | 54 |
| **Homepage Total** | **1,655** | **791** | **-52.2%** | **2,044** | **1,159** |
| **Follow the Intelligence Dock (`?explore=civicresolve-ai&step=1`)** | 26 *(paragraph)* | **0** *(paragraph)* | **-100.0%** | 45 | **5** (-88.9%) |
| `/behind-the-engineering` *(separate route)* | 907 | 959 | +5.7% | — | — |

### Qualitative Changes & What Moved to Progressive Disclosure

| Component | Default Visual Presentation (V4.1) | Preserved in Progressive Disclosure / Controls |
| --- | --- | --- |
| **Hero** (`src/Hero.tsx`) | Tightened `.intro` copy (`ML systems, backend APIs & cloud infrastructure.`), keeping WebGL luminance portrait, orbital domain links, Visitor Lens, and Résumé CTA dominant. | All 6 orbital project shortcuts, 3 visitor lenses, and relief controls remain directly interactive. |
| **Selected Projects** (`src/ProjectIndex.tsx`, `src/projects-showcase.css`) | Rebalanced showcase stage grid (`0.72fr / 1.38fr`) so live interactive previews & micro-labs lead; concise 1-line value prop + top 3 result chips + primary CTA + `Follow intelligence` + `GitHub`. | `Technical summary · <Title>` disclosure reveals full technical takeaway paragraphs, live demo links, Architecture jumps, companion simulations, and share URL button (`+` Case Study `Inspect implementation specifications · 3 components` disclosure in `src/CaseStudyPage.tsx`). |
| **Computational Core** (`src/StackStory.tsx`) | Machine-dominant `0.72fr / 1.38fr` split showcasing interactive 3D titanium-silicon chassis; 1-line responsibility + hardware module selectors + top metrics. | `Specifications & proof · 7 tools` disclosure reveals full architecture summary, verified stack tools, and clickable project provenance links. |
| **Intelligence Dock** (`src/IntelligenceDock.tsx`, `src/museum-experience.css`) | Compact navigation rail with active step tag, title, progress counter, Prev/Next/Go to stage/Share/Reset/Exit, and `120 px` footer clearance. | `Stage notes` inline disclosure reveals full step explanatory narrative & simulation scope note. |
| **System Architecture** (`src/Architecture.tsx`, `src/content.css`) | Diagram-dominant `1.66fr / 0.72fr` split keeping interactive C4 Containers/Dynamic Trace/Decisions canvas front and center; compact step note + stack chip. | `System overview & scope` disclosure holds narrative overview; `Component I/O & failure spec` controlled disclosure auto-expands on canvas node clicks or deep-linked steps (`step > 0`). |
| **Engineering Lab** (`src/Lab.tsx`, `src/ClassifierInstrument.tsx`, `src/NeuralExperiment.tsx`, `src/lab.css`) | Visual-led `1.54fr / 0.80fr` scientific instrument split; crisp live telemetry pills/inequalities/confusion & neuron traces stay visible while paragraphs collapse. | Four domain-specific disclosures: `Algorithm explanation` (Banker), `Voter list & model note` (k-NN), `Failover mechanics` (Cloud routing), and `Pass details & event log` (Neural net). Challenge mode (`4` tasks) stays intact. |
| **Engineering DNA** (`src/Profile.tsx`, `src/SkillsOrbit.tsx`, `src/sections-below.css`) | Interactive 3D knowledge graph leads (`1.38fr / 0.84fr`) alongside focused node edge cards & relationship inspector; collapsed matrix with 1-click quick filter. | `Technology matrix · 45 verified tools` disclosure auto-opens on category filtering or tool search and collapses cleanly again when cleared. |
| **Engineering Journey** (`src/EngineeringJourney.tsx`) | Left sticky SVG milestone progression trajectory + 4 KPI cards (`8.47`, `250+`, `6`, `9`); crisp phase titles, metadata pills, and direct certificate links. | `Chapter notes` disclosure on each of the 6 timeline chapters holds narrative biography details. |
| **Achievements** (`src/Achievements.tsx`) | `05 Documented milestones` proof cards pairing crisp titles, dates, badges, and verification links across dark/light card variants. | `Record details` disclosure per milestone card holds issuer details and full narrative descriptions. |
| **Evidence Vault** (`src/EvidenceVault.tsx`) | Compact telemetry ledger strip (`83.80% Val Acc · 0.7453 Macro-F1`, `0.9438 XGBoost · 0.9405 LightGBM`, `21 XYZ Landmarks · 63 Features`, etc.) + search (`Search commits, metrics, certs…` cleanly fitting `390 px` mobile) + category pills + primary links. | `Provenance & details` disclosure per evidence card holds explanatory summary and commit/file provenance string. |
| **Credentials** (`src/Credentials.tsx`) | Removed duplicate section caption copy and tightened privacy notice below the 3D/grid certificate deck. | All 9 verified certificates, skill tags linking to Projects/DNA, and keyboard/Esc lightbox viewer remain intact. |
| **Contact** (`src/Profile.tsx`) | Restrained obsidian finale pairing `Let's build something sharp.` headline, direct `mailto:` link, Copy email, Résumé download, GitHub/LinkedIn, Compose message, and topographic contour motif. | Interactive email composer `<details>` draft builder remains on demand. |
| **Behind the Engineering** (`src/BehindEngineeringPage.tsx`) | Added inline SVG Runtime Architecture Pipeline diagram (`.behind-arch-svg`) and visual `PORTFOLIO_BENCHMARKS` Mobile LCP comparison bar chart (`.behind-bench-chart`). | `Architecture module details` disclosure holds narrative explanation of SSG HTML emission and shared intelligence modules. |

---

## 4. Before & After Visual Evidence

All 24 baseline and 24 post-V4.1 desktop (`1440×900`) and mobile (`390×844`) captures are stored for direct comparison:
- **Baseline:** [`docs/preview/visual-first-baseline/`](visual-first-baseline/)
- **After V4.1:** [`docs/preview/visual-first-after/`](visual-first-after/)
- **Walkthrough Video:** [`docs/preview/v4-living-intelligence.webm`](v4-living-intelligence.webm)

Visual inspection confirmed clean typography hierarchy, balanced stage-to-control ratios, zero clipped `Search commits, metrics, certs…` placeholder text on `390 px` mobile, clean dock footer spacing, and crisp SVG/Canvas rendering across desktop (`1440 px`), tablet (`768 px`), and mobile (`390 px`).

---

## 5. Performance, Compatibility, Unit & Regression Verification

Verified on V4.1 (`design/visual-first`) after final source edits (`124758a`) and after Stage H + disclosure updates to test assertions (`tests/portfolio.mjs`, `tests/seo.mjs`, `tests/v4.mjs`):

### Production Bundle & CSS Preservation (`npm run build`)
- `dist/assets/index-DFESHqAh.css`: **`23.44 kB` raw / `6.87 kB` gzip** (zero increase from `release/final-review`)
- `dist/assets/Disclosure-B-e437yi.css`: **`120.35 kB` raw / `23.96 kB` gzip** (below-fold lazy stylesheet)
- `dist/assets/Lab-fHTFa_Eh.css`: **`7.89 kB` raw / `2.38 kB` gzip**
- `dist/assets/index-C5aFJu3E.js`: **`275.77 kB` raw / `89.10 kB` gzip**
- `dist/assets/three.module-D9lIwdQF.js`: **`565.26 kB` raw / `142.42 kB` gzip** (deferred; never loaded at `y = 0`)

### 5-Run Cold Mobile LCP Benchmark (`390×844`, `4×` CPU, `1.6 Mbps`, `100 ms` RTT, cold cache)
- **Runs (ms):** `[2300, 1400, 1404, 1424, 1444]`
- **Median LCP:** **`1,424 ms`** (budget `<= 2,500 ms`, target `< 2,000 ms`)
- **Worst LCP:** **`2,300 ms`**
- **Max CLS:** **`0`**
- **`threeFetchedAtY0`:** **`[false, false, false, false, false]`**
- **LCP Element:** `<image href="/gaurav-portrait.webp">` (`0` CLS)

### Cross-Browser, Viewport, Zoom & GPU Telemetry
- **Chromium (`verify-stage-g.mjs`):** LCP `[2296, 1484, 1400]` ms (median `1,484 ms`, `CLS: 0`, `threeFlags: false`)
- **Firefox:** Widths `[320, 390, 1440, 1920]` px — **`errors: []`**
- **WebKit:** Widths `[320, 390, 1440, 1920]` px — **`errors: []`**
- **Visual & Accessibility (`audit-visual-a11y.mjs`):** `desktop-1440`, `tablet-768`, and `mobile-390` all report `h1Visible: true`, `resumeVisibleAtY0: true`, `overflow: false`; `200%` text scaling reports `zoom200Overflow: false`; Escape closes certificate lightbox returning focus cleanly to opener button.
- **Core GPU Telemetry:** `memStart: { geometries: 10, textures: 17, calls: 67, triangles: 8102 }` -> `memEnd: { geometries: 10, textures: 17, calls: 99, triangles: 14802 }` across repeated profile switches (`0` geometry/texture leak).

### Automated Unit & Full Playwright Suite (`npm run test:unit`, `npm run test:browser`)
- **`npm run test:unit`:** Passed all 5 deterministic math/routing/graph modules (`Banker safety & deficit matrix`, `k-NN prediction, ties & fast raster grid parity`, `Cloud Dual-AZ capacity & failover`, `Neural forward pass & Challenge 04 bounds`, `Project walkthroughs & URL param clamping`).
- **`npm run test:browser`:** **`46/46` checks passed** (updating 3 pre-V4.1 assertions in `tests/portfolio.mjs:409` and `tests/seo.mjs:251,279` plus explicit Stage H tab selection in `tests/v4.mjs:305` so tests click open the new progressive disclosures before asserting hidden content):
  - **`axeIssues: []`** across all `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` automated scans
  - **`runtimeErrors: []`**
  - Throttled mobile suite check: `lcp: 2016 ms`, `cls: 0.000045`, `requestCount: 7`, `transferBytes: 247565`

---

## 6. Remaining Limitations & Disclosures

1. **No Manual Screen Reader / Physical Device Run:** Automated `axe-core`, keyboard navigation (`Enter`/`Space`/arrows/`Escape`), and emulated mobile `tap` sweeps all pass (`0` violations), but manual testing with VoiceOver/NVDA on physical iOS/Android hardware was not run in this environment.
2. **Hero Compact Pill Height (`30–32 px`):** The compact Hero domain/relief/lens buttons remain `30–32 px` tall (matching `release/final-review` baseline).
3. **External ChatGPT Preview Site:** `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` is outside Git remote control and requires a separate manual publish step if you want it updated to `design/visual-first`.
