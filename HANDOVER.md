# Portfolio Migration & Handover Guide

This repository (`C:\Users\gaura\OneDrive\Desktop\Portfolio`) is an independent workspace separated from `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT`.

## Current handoff · Cinematic hero

Review `design/cinematic-hero`. Its parent is `09109644d2f3eec035adefc9a12c2be3edd79ebc` on `design/cinematic-enhancement`. Run `git rev-parse HEAD` in this checkout for the complete revision.

**Scene.** The native WebGL2 renderer samples the original 463 × 317 photograph. Its luminance supplies mesh displacement, contour position and edge lighting. The opening composition shows both the photograph and the computational surface. Scroll advances the split. Drag or use the keyboard-controlled rotation slider to study the relief. Photograph mode restores the photographic appearance. A Canvas renderer handles unavailable or lost WebGL contexts.

**Orbit.** `src/OrbitalRibbon.tsx` projects both sides of a tilted cylinder through the same camera. The portrait sits between its rear and front faces. Each domain is a keyboard-operable link to matching projects. On phones, the front band becomes a horizontally scrollable strip. Two small WebP environment layers provide independent horizon movement and foreground depth. The scene schedules frames in response to input and suspends them offscreen. Reduced motion keeps the initial split and enables explicit manual inspection.

**Navigation.** Deferred section links restore their fragment once the destination mounts. Scrolling away from a deep link now retains the reader’s position when the certificate gallery updates.

**Verification.** The production build passed TypeScript checks and emitted 66 files. Chromium passed 21 grouped checks across widths from 320 to 1440 px, including all six keyboard domain links, the touch strip, photo and relief modes, fallback rendering, horizontal projects, architecture studies, four experiments, skills, résumé, contact and the nine-certificate gallery. Axe reported zero violations across the tested states. The browser reported zero runtime errors.

| Throttled mobile metric | Handover baseline | Cinematic hero |
| --- | ---: | ---: |
| Largest Contentful Paint | 1,508 ms | 1,788 ms |
| Cumulative Layout Shift | 0 | 0 |
| Resource requests | 33 | 35 |
| Resource transfer | 929,443 B | 954,797 B |

Measurements used the existing Chromium profile at 390 × 844 with 4× CPU slowdown, 100 ms latency and a 200,000 B/s download limit. The source image limits the detail available on very large displays. Timing is a lab measurement.

**Review.** The [public review site](https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/) is separate from the Netlify production site. The local production build is available at [port 4196](http://127.0.0.1:4196/). To reproduce it, run `npm run build` followed by `npm run preview -- --host 127.0.0.1 --port 4196`. Set `PORTFOLIO_URL=http://127.0.0.1:4196` and run `npm run test:browser` with Playwright Chromium installed.

[Desktop](docs/preview/cinematic-desktop.png) · [Mobile](docs/preview/mobile.png) · [Rotated relief](docs/preview/portrait-relief.png) · [Scroll study](docs/preview/hero-scroll.png) · [Engineering stack transition](docs/preview/hero-to-stack.png) · [Interaction recording](docs/preview/cinematic-interaction.webm)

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
│   ├── 404.html
│   ├── favicon.svg
│   ├── gaurav-ojha.png
│   ├── gaurav-portrait.webp      # Hero portrait & WebGL/Canvas height-field source
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── data/
│   │   ├── architecture.ts       # 4 system architecture walkthroughs + ASL 21-point hand study
│   │   └── projects.ts           # 6 featured case studies + 4 additional projects
│   ├── Achievements.tsx          # Milestones accordion section
│   ├── App.tsx                   # Top-level state, smooth section transitions, intersection reveal
│   ├── Architecture.tsx          # Interactive architecture stepper, HTTP 409 demo, rotatable hand SVG
│   ├── CertificateMat.tsx        # Eager/synchronous wrapper for primary certificate visual
│   ├── Credentials.tsx           # Scroll-driven pinned 3D certificate deck (desktop) & sequential vertical gallery (mobile/reduced-motion)
│   ├── Hero.tsx                  # Photographic relief hero (Study / Photograph / 3D relief modes)
│   ├── Lab.tsx                   # Interactive engineering experiments (Banker's, k-NN, AWS failover)
│   ├── Navigation.tsx            # Floating header, Lenis smooth scrolling, `scrollToPosition`, mobile drawer
│   ├── NeuralExperiment.tsx      # Local neural network experiment
│   ├── Profile.tsx               # Skills coverage matrix, Engineering journey, Contact & email draft
│   ├── ProjectIndex.tsx          # Scroll-driven horizontal project showcase, modal case studies, filters
│   ├── SkillsOrbit.tsx           # Interactive 3D orbital skills selector linked to project filtering
│   ├── SpatialFigure.tsx         # Rotatable 3D SVG projection for resource & routing experiments
│   ├── StackScene3D.tsx          # Custom 3D hardware stack renderer
│   ├── StackStory.tsx            # 4-layer engineering stack walkthrough (`83.80% Validation Accuracy`, `0.7453 Macro-F1`)
│   ├── TaglineReveal.tsx         # Scroll-driven word-by-word engineering statement reveal
│   ├── content.css               # Credentials showcase, architecture, and profile section styles
│   ├── lab.css                   # Interactive lab styles
│   ├── main.tsx                  # React 19 root mount
│   ├── portraitRelief.ts         # WebGL2 shader + 2D Canvas fallback luminance relief renderer
│   └── styles.css                # Core layout, typography, hero, stack story, and project index styles
├── tests/
│   ├── content.mjs               # Checks workflows, 9 credentials, viewer dialog, drawings, email draft
│   └── portfolio.mjs             # Full Playwright + axe-core WCAG + pinned scroll + throttled mobile LCP/CLS suite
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

1. **Owner review before merging to `main`**: Review the live/local preview on `design/cinematic-hero` across desktop and mobile before merging to `main` or deploying to Netlify.
2. **Pre-merge production URL switch (before merging to `main`)**: Update `public/robots.txt` and `public/sitemap.xml` from `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` to `https://gaurav-ojha-portfolio.netlify.app/`, and optionally remove the pre-Vite legacy root files (`script.js`, `styles.css`, `favicon.svg`, `og-image.png`, `og-image.svg`) once confirmed unneeded.
3. **Backup & preview port hygiene**: Keep `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` until no longer needed. Note a local Vite preview daemon may still be bound to port `4185` (`http://localhost:4185/`) from verification — stop or reuse that port as needed.
4. **Optional global Git email cleanup**: `C:\Users\gaura\.gitconfig` previously held `your_actual_github_gauravojhavaranasi@gmail.com`; confirm global config if initializing new repositories.
