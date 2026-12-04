# Portfolio Migration & Handover Guide

This repository (`C:\Users\gaura\OneDrive\Desktop\Portfolio`) is an independent workspace separated from `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT`.

## Current handoff · Phase 3 & 4 Unified Experience & Interactive Engineering Journey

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
│   └── preview/                  # 12 desktop, mobile & workflow Playwright captures
├── public/
│   ├── architecture/             # Original SVG diagrams (aws-original.svg, mortgage-original.svg)
│   ├── assets/
│   │   └── Gaurav.pdf            # Public privacy-edited résumé PDF
│   ├── certs/                    # 9 privacy-edited PDF/PNG certificates + previews/*.webp
│   ├── licenses/                 # Third-party font/library notices
│   ├── work/                     # 6 project showcase .webp screenshots
│   ├── _redirects                # Netlify SPA route rewrite for /projects/*
│   ├── 404.html
│   ├── favicon.svg
│   ├── gaurav-ojha.png
│   ├── gaurav-portrait.webp      # Hero portrait & WebGL/Canvas height-field source
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── data/
│   │   ├── architecture.ts       # 4 system architecture walkthroughs + ASL 21-point hand study
│   │   ├── caseStudies.ts        # Full case study narratives, metrics, challenges & architecture flows
│   │   └── projects.ts           # 6 featured project routes/slugs + 4 additional projects
│   ├── Achievements.tsx          # Open 5-card verified Milestones proof ledger
│   ├── App.tsx                   # Top-level routing (/projects/:slug), scroll/focus restoration
│   ├── Architecture.tsx          # Interactive architecture stepper, HTTP 409 demo, rotatable hand SVG
│   ├── CaseStudyPage.tsx         # Dedicated shareable /projects/:slug case study page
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
│   ├── journey-experience.css    # Unified seam lighting, EngineeringJourney, Milestones & Contact Obsidian styles
│   ├── lab.css                   # Interactive lab styles
│   ├── main.tsx                  # React 19 root mount
│   ├── portraitRelief.ts         # WebGL2 shader + 2D Canvas fallback luminance relief renderer
│   ├── projects-showcase.css     # Cinematic showcase plates & /projects/:slug case study styles
│   └── styles.css                # Core layout, typography, hero, stack story, and project index styles
├── tests/
│   ├── content.mjs               # Checks workflows, 9 credentials, viewer dialog, drawings, email draft
│   ├── hero.mjs                  # Hero orbital ribbon, perspective projection & WebGL loss recovery tests
│   └── portfolio.mjs             # Full Playwright + axe-core WCAG + showcase + /projects/:slug + throttled mobile LCP/CLS suite
├── vite.config.ts                # Emits static dist/projects/<slug>/index.html case study pages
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

## 6. Deployment Process

Two deployment targets remain undisturbed:

1. **Netlify Production (`main` branch)**
   - Live site: `https://gaurav-ojha-portfolio.netlify.app/`
   - Configuration: `netlify.toml` (`command = "npm run build"`, `publish = "dist"`)
2. **Preview Hosting**
   - Preview target referenced in `public/robots.txt`, `public/sitemap.xml`, and `docs/content-audit.md`: `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/`
   - Configuration: `.openai/hosting.json` (`"static": { "directory": "dist" }`)

## 7. Cleanup Archive & Retained Items

Before removing the legacy nested `GrievanceGPT\portfolio` folder and Codex helper files, unique items unrelated to CivicResolve AI / CivicAssist AI were archived to `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` (`portfolio-all-branches.bundle`, `portfolio-pre-migration.tar.gz`, `portfolio-helper-artifacts-20261202.tar.gz`). `CivicResolveAI` and `CivicResolveAI-civicassist` inside `GrievanceGPT\` remain untouched.

## 8. Pending Tasks for Codex

1. **Owner review before merging to `main`**: Review the live/local preview on `design/cinematic-hero` (homepage, horizontal project stages, `/projects/<slug>` case studies) across desktop and mobile before merging to `main` or deploying to Netlify.
2. **Pre-merge production URL switch (before merging to `main`)**: Update `public/robots.txt` and `public/sitemap.xml` from `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` to `https://gaurav-ojha-portfolio.netlify.app/`, and optionally remove legacy root files (`script.js`, `styles.css`, `favicon.svg`, `og-image.png`, `og-image.svg`) once confirmed unneeded.
3. **Preview hosts & backup**: Keep `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` until no longer needed. Stop or reuse local preview ports (`4185` / `4196`) when switching sessions.
4. **Remaining scope boundaries**: Showcase simulations run curated illustrative presets rather than live inference endpoints; `CollegeFind`, `CivicResolve AI`, and `Three-tier AWS` link to GitHub source/architecture evidence (`Mortgage AI` and `ASL Gesture Studio` include live demo deployments).
