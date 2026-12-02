# Portfolio Migration & Handover Guide

This repository (`C:\Users\gaura\OneDrive\Desktop\Portfolio`) is now an independent workspace separated from `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT`.

## 1. Separation Summary & Locations

| Item | Path / Reference | Status |
| --- | --- | --- |
| Active Portfolio Workspace | `C:\Users\gaura\OneDrive\Desktop\Portfolio` | Independent Git repo & `node_modules` |
| Portfolio GitHub Remote | `https://github.com/Gaurav-Ojha65/portfolio.git` | Connected as `origin` |
| Recoverable Backup | `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` | Git bundle (`portfolio-all-branches.bundle`), `tar.gz` archive, SHA-256 manifest |
| Legacy Nested Directory | `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\portfolio` | Retained untouched pending explicit owner approval to remove |
| GrievanceGPT / CivicResolveAI | `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\CivicResolveAI` | Verified completely unaffected |

## 2. Project Structure

```text
Portfolio/
├── .openai/
│   └── hosting.json              # Static preview hosting target (dist/)
├── docs/
│   ├── content-audit.md          # Evidence, privacy edits, and audit record
│   └── preview/                  # Reference desktop & mobile Playwright captures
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
│   ├── Credentials.tsx           # 9-document certificate gallery and modal viewer
│   ├── Hero.tsx                  # Photographic relief hero (Study / Photograph / 3D relief modes)
│   ├── Lab.tsx                   # Interactive engineering experiments (Banker's, k-NN, AWS failover)
│   ├── Navigation.tsx            # Header, Lenis smooth scrolling, mobile drawer, résumé link
│   ├── NeuralExperiment.tsx      # Local neural network experiment
│   ├── Profile.tsx               # Skills coverage matrix, Engineering journey, Contact & email draft
│   ├── ProjectIndex.tsx          # Filterable project reel, modal case studies, swipe/keyboard nav
│   ├── SpatialFigure.tsx         # Rotatable 3D SVG projection for resource & routing experiments
│   ├── content.css               # Content, credentials, architecture, profile styles
│   ├── lab.css                   # Interactive lab styles
│   ├── main.tsx                  # React 19 root mount
│   ├── portraitRelief.ts         # WebGL2 shader + 2D Canvas fallback luminance relief renderer
│   └── styles.css                # Core layout, typography, hero, and project index styles
├── tests/
│   ├── content.mjs               # End-to-end checks for workflows, certs, drawings, email draft
│   └── portfolio.mjs             # Full Playwright + axe-core WCAG + throttled mobile LCP/CLS suite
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

## 3. Git Configuration

- **Remote `origin`**: `https://github.com/Gaurav-Ojha65/portfolio.git`
- **Production branch (`main`)**: Preserved untouched at `04593a4` (*Replace placeholder domain with Netlify URL*), aligned 0 ahead / 0 behind `origin/main`.
- **Active development branch (`design/photographic-relief-portfolio`)**: Preserves full portfolio history (`57cb4a5` -> `04593a4` -> `fd753f5` -> `79f8dea` -> `3e8296c`) plus this `HANDOVER.md` commit, and is pushed to `origin/design/photographic-relief-portfolio`.
- **Other preserved historical branches (local)**:
  - `design/cinematic-project-index` (`fd753f5`)
  - `design/interactive-engineering-portfolio` (`fd753f5`)
- **Commit author identity**: Local repository `user.name` (`Gaurav Ojha`) and `user.email` (`gauravojhavaranasi@gmail.com`) are configured in `Portfolio/.git/config` so commits match the original `main` branch identity.
- **Note on HTTPS proxy environments**: System Git on Windows uses `http.sslBackend=schannel`. When running Git behind a tool/IDE HTTPS proxy that provides `GIT_SSL_CAINFO`, pass `-c http.sslBackend=openssl` on the command line (normal user terminals outside the proxy use `schannel` directly).

## 4. Development, Build & Verification

Verified with Node.js `v24.20.0` and npm `11.19.0` (requires Node.js `>= 22.12`).

```powershell
# Clean dependency install
npm ci

# Local development server
npm run dev

# Type-check and production static build (outputs to dist/)
npm run build

# Serve production build locally
npm run preview -- --host 127.0.0.1 --port 4185

# Run automated Chromium + WCAG axe-core + performance verification
$env:PORTFOLIO_URL = "http://127.0.0.1:4185"
$env:SCREENSHOT_DIR = "$env:TEMP\portfolio-preview-check"
npm run test:browser
```

- `npm run build` runs `tsc --noEmit && vite build` and writes 46 static files to `dist/`.
- `npm run test:browser` checks desktop (`1440x1000`) and mobile (`390x844`, plus responsive sweep `320–1024px`), WebGL portrait relief + Canvas fallback, all 6 case studies, all 4 architecture workflows, all 9 certificate viewers/downloads, résumé download, clipboard/mailto draft encoding, all 4 lab experiments, 11 WCAG 2.2 AA `axe-core` scans, and throttled mobile LCP/CLS.

## 5. Deployment Process

Two separate deployment targets exist and were left undisturbed:

1. **Netlify Production (`main` branch)**
   - Live site: `https://gaurav-ojha-portfolio.netlify.app/`
   - Configuration: `netlify.toml` (`command = "npm run build"`, `publish = "dist"`)
   - Publishing workflow: Merge reviewed changes into `main` and push `main` to `origin` (after updating sitemap/robots URLs as noted under Pending Tasks).
2. **Preview Hosting (`design/photographic-relief-portfolio` branch)**
   - Preview target referenced in `public/robots.txt`, `public/sitemap.xml`, and `docs/content-audit.md`: `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/`
   - Configuration: `.openai/hosting.json` (`"static": { "directory": "dist" }`).

## 6. Pending Tasks

1. **Approve removal of old nested portfolio directory**: Confirm deletion of `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\portfolio` now that `C:\Users\gaura\OneDrive\Desktop\Portfolio` is verified and backed up.
2. **Review leftover Codex helper directories in `GrievanceGPT\`**: The previous Codex session also left helper review clones and archives inside `C:\Users\gaura\OneDrive\Desktop\GrievanceGPT\` (`portfolio-concepts`, `portfolio-evidence-aws`, `portfolio-evidence-os`, `.project-review-asl`, `.project-review-civic`, `.project-review-mortgage`, `.portfolio-certificate-qr-links.json`, `portfolio-portrait-relief-preview.tar.gz`, `portfolio-private-preview.tar.gz`). Decide whether to keep, move, or clean those up separately.
3. **Pre-merge production URL update (before merging to `main`)**: Before merging `design/photographic-relief-portfolio` into `main` for Netlify deployment, update `public/robots.txt` and `public/sitemap.xml` from `https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site/` back to `https://gaurav-ojha-portfolio.netlify.app/`, and optionally remove the pre-Vite legacy root files (`script.js`, `styles.css`, `favicon.svg`, `og-image.png`, `og-image.svg`) once confirmed unneeded.
4. **Global Git email cleanup (optional)**: `C:\Users\gaura\.gitconfig` currently has `user.email = your_actual_github_gauravojhavaranasi@gmail.com`. Update it globally (`git config --global user.email "gauravojhavaranasi@gmail.com"`) if you want future repos to use your real email by default.
5. **Archive / clean backup folder when satisfied**: Keep `C:\Users\gaura\OneDrive\Desktop\P_File\portfolio-backup-20261202\` until you have verified the new workspace in regular use, then delete or archive it off Desktop/OneDrive if desired.
