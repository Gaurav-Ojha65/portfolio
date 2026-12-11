# Portfolio V4 — Design & Engineering Review: The Living Intelligence System

**Branch:** `design/living-intelligence` (branched cleanly from verified baseline `design/cinematic-laboratory` at `a2d0e62bfb16ce3df420ca4cff1c5945b2865d02`)
**Reviewed Assets:** All 10 rendered sections captured at `1440×900` in [`docs/preview/v4-baseline/`](preview/v4-baseline/) alongside full codebase & audit inspection (`HANDOVER.md`, `docs/CREATIVE_REVIEW.md`, `docs/content-audit.md`, `docs/ASSET_PROVENANCE.md`, `docs/PHOTO_REQUEST.md`).

---

## 1. Benchmark & Reference Synthesis

Building on our earlier V3 study ([`docs/CREATIVE_REVIEW.md`](CREATIVE_REVIEW.md)), V4 integrates interaction and storytelling lessons from all eight architectural and scientific-visualization references without copying visual styling:

| Reference | Core Principle Observed | Direct V4 Application in *The Living Intelligence System* |
| --- | --- | --- |
| `https://ciechanow.ski/` | Mechanical causality shown beside concise prose; user-controlled scrubbers & layers without hijacking scrolling | **Follow the Intelligence** advances through representative request flows via explicit Previous / Next / Step controls and links straight into `StackStory` & `Architecture`, leaving visitors in total scroll control. |
| `https://www.bruno-simon.com/` | Spatial orientation aids + instant `"Reset / Respawn"` escape hatches | Every graph, exploration rail, 3D stack, and challenge offers one-click `Reset` / `Exit exploration` plus keyboard-first alternative navigation. |
| `https://lusion.co/` | Atmospheric restraint where depth reinforces identity rather than fragmenting content | Preserve the approved obsidian `#0a1016` + limestone `#f4f1ea` + titanium + warm amber `#edbf77` editorial pacing; restrict WebGL strictly to Hero relief, Computational Core, and Resources/Routing chambers. |
| `https://www.swarshinde.dev/` | High-contrast obsidian editorial craft and clean receipt/proof linking | Surface verifiable commits, model evaluations, certificates, and test runs inside an organized progressive-disclosure **Evidence Vault** and `/behind-the-engineering` technical case study. |
| `https://playground.tensorflow.org/` | Live parameter manipulation backed by exact computation & transparent caveats | Extend the approved 4 instruments inside `#experiments` with an optional **Challenge Mode** where pass/fail checks run live against exact Banker, k-NN, Routing, and Neural calculations (never fake confidence scores). |
| `https://distill.pub/` | Multi-tier visual hierarchy paired with margin annotations, inspectable weights, and clean narrative-to-diagram synchronization | Structure **Behind the Engineering** (`/behind-the-engineering`) and **Engineering DNA** edge inspection so claims link inline to source receipts, visual diffs, and quantitative measurements. |
| `https://www.3blue1brown.com/` | Progressive disclosure: build intuitive visual grasp *before* surfacing dense formal specs | Keep clean primary views by default (Free Exploration, `Explorer` mode, collapsed Evidence Vault categories, selective DNA highlighting); reveal dense proofs, JSON specs, and code citations on selection. |
| `https://c4model.com/` | Clean separation of Context, Containers, Components, Dynamic Traces & Deployment with protocol/boundary fidelity | Extend `Architecture.tsx` to participate directly in the shared project context with explicit container responsibilities, failure modes, C4 boundaries, and source file links without fabricating unverified tiers. |

---

## 2. Current Website Inspection Findings (`docs/preview/v4-baseline/`)

Visual inspection of all 10 live baseline renders (`01-hero.png` through `10-contact.png`) confirms strong technical execution alongside concrete visual and architectural opportunities:

1. **Approved Strengths to Preserve Intact:**
   - **Hero (`01-hero.png`):** Cinematic portrait luminance relief (`Gaurav Ojha`), 6-domain orbital ribbon, sub-2s throttled mobile LCP (`1,636 ms` median, `CLS = 0`).
   - **Computational Core (`02-stack.png`):** Genuine Three.js beveled brushed-titanium billet chassis trays, instanced fasteners, copper interconnects, request waveguide trace, and lazy below-the-fold loading (`threeFetchedAtY0: false`).
   - **Selected Projects & Architecture (`03-projects.png`, `04-architecture.png`):** Six interactive showcases, 6 static/SPA `/projects/<slug>` case studies, C4 overview + Dynamic trace diagram + HTTP 409 / AZ failover / 21-point hand widgets.
   - **Engineering Lab (`05-experiments.png`):** Four distinct scientific instruments (glass resource vault chambers, `96×96` k-NN Voronoi decision surface, dual-AZ miniature server racks, live `3->4->1` sigmoid network) and Analytical Companion cards.
2. **Siloed Navigation Between Sections (Primary V4 Gap):**
   - Selecting `Mortgage AI` in `#stack-story`, `#projects`, `#architecture`, `#experiments`, or `#skills` currently updates localized component state independently; visitors cannot trace how *one* project flows end-to-end across hardware strata, system containers, exact algorithms/technologies, experiments, case studies, and verified GitHub evidence.
3. **Specific Visual / UX Defects Observed in Baseline Captures:**
   - **`06-skills.png` (`SkillsOrbit`):** At the default camera angle, the `"Java"` pill partially collides behind the amber `"Python"` pill at the bottom of the sphere, and clicking a skill only filters `#projects` or opens a case study without exposing typed knowledge-graph relationships (`language -> framework -> concept -> project -> source file`).
   - **`09-credentials.png` (`Credentials`):** During scroll transitions between certificates (`04` -> `05`), exiting card `i - 1` keeps `zIndex = 40 - i` (`37`) higher than incoming active card `i` (`zIndex = 30`), causing `"CERTIFICATE OF APPRECIATION"` to ghost semi-transparently on top of `"CERTIFICATE OF COMPLETION"`. Upgrading physical matte card backing and z-order stacking fixes legibility cleanly.

---

## 3. Portfolio V4 System Architecture (*The Living Intelligence System*)

### Stage A — Shared Project Exploration Context ("Follow the Intelligence")
- **Module:** `src/intelligence/projectIntelligence.ts` + typed URL synchronization (`?explore=<slug>&step=<n>` and `history.pushState`/`popstate`).
- **Scope across all 6 flagship projects (non-uniform sequences grounded strictly in repo truth):**
  1. **CivicResolve AI (`civic`):** Overview -> Stratum 01/02/03 Core -> C4 Request Flow (`Intake -> Spring Boot -> FastAPI -> PostgreSQL -> HTTP 409 Reviewer`) -> DNA (`Java`, `Spring Boot`, `FastAPI`, `Logistic Regression`, `PostgreSQL`) -> k-NN Classification Contrast Lab (with explicit TF-IDF vs 2D k-NN distinction) -> `/projects/civicresolve-ai` & `MODEL_CARD.md` / `GrievanceService.java`.
  2. **Mortgage AI (`mortgage`):** Overview -> Stratum 01/02/03 Core -> C4 Scoring & Rule Gate -> DNA (`XGBoost`, `LightGBM`, `SHAP`, `Fairlearn`, `FastAPI`) -> Neural Weighted-Decision Lab -> `/projects/mortgage-ai` & `comparison_report.json`.
  3. **ASL Gesture Studio (`asl`):** Overview -> Stratum 01/02 Core & Volatile SRAM State -> Measured 21-Landmark 3D Hand Study (`detected_Z_Z683.jpg`) -> DNA (`PyTorch`, `MediaPipe`, `OpenCV`, `WebSockets`) -> `/projects/asl-gesture-studio` & `recognition_service.py`.
  4. **Three-tier AWS (`aws`):** Overview -> Stratum 03/04 Chassis (`Non-ML Bypass` note on Stratum 01) -> 2-AZ VPC & Bastion C4 Inspector -> DNA (`AWS`, `Terraform`, `Ansible`, `Nginx`, `MySQL`) -> Cloud Routing AZ Failover Lab -> `/projects/three-tier-aws` & `terraform/alb.tf`.
  5. **CollegeFind (`college`):** Overview (no artificial C4/Core padding beyond verified stack) -> DNA Full-Stack Graph (`Next.js`, `Express.js`, `PostgreSQL`, `JWT`, `Supabase`, `Recharts`) -> Ranking Fallback & Seeded Data Evidence (`collegeController.js`, `seed.js`) -> `/projects/collegefind`.
  6. **Deadlock Toolkit (`banker`):** Overview -> Banker's Algorithm Safety Lab (`#experiments`) -> DNA OS & Graph Concepts (`Algorithms`, `Operating Systems`, `React`, `SVG`) -> Simulator Source (`App.jsx#L109-L136`) -> `/projects/deadlock-toolkit`.
- **Dock & Section Coupling:** Non-blocking glass exploration rail / contextual banner paired with per-section visual sync (`StackStory`, `ProjectIndex`, `Architecture`, `Skills`, `Lab`). Zero auto-scroll on mount or passive scroll; explicit `Jump to current step`, `Previous`, `Next`, `Exit exploration`, `Reset context`, and shareable URL controls.

### Stage B — Engineering DNA Knowledge Graph
- **Modules:** `src/intelligence/knowledgeGraph.ts` + upgraded `src/SkillsOrbit.tsx` & `src/Profile.tsx`.
- **Typed Graph Model:** Nodes (`language`, `framework`, `ml`, `algorithm`, `database`, `cloud`, `concept`, `project`) connected by evidence-backed directional/semantic edges (`implements`, `runs_on`, `persists_in`, `deployed_with`, `powers`, `evaluates`).
- **Interaction & Defect Fix:** Search, domain filters, selective highlighting of active node + immediate neighbors + host projects, clickable edge inspection drawer explaining *how* two nodes connect and linking directly to the verified GitHub source file, architecture section, or case study. Fixes front-plane pill collision boxes so overlapping labels like `Java` and `Python` separate cleanly. Zero fake percentages.

### Stage C — Optional Engineering Challenges (`#experiments`)
- Non-intrusive `Explore freely` vs `Challenge mode` segmented control inside `#experiments`:
  1. **Banker (`banker`):** *Prevent an unsafe allocation* — Load a partial pool where safe processes can complete only after increasing specific resource availability or inspecting blocked needs (`Need <= Work`), explaining **unsafe state vs actual deadlock** cleanly.
  2. **k-NN Classifier (`classifier`):** *Explore the decision boundary* — Query positioned on the decision boundary; adjust `K` or inspect neighbors to reach target class vote without falsely calling vote share "calibrated confidence".
  3. **Cloud Routing (`routing`):** *Restore the cloud* — One AZ is offline / capacity insufficient causing unserved req/s; recover the failed zone or tune capacity until actual calculated `unserved === 0`.
  4. **Neural Network (`network`):** *Tune the neural network* — Adjust live `X1..X3` inputs or permitted output weights so real forward-pass `σ(logit)` lands inside `[0.80, 0.96]`, explaining hidden weighted sums live.

### Stage D — Engineering Evidence Vault & `/behind-the-engineering`
- **Evidence Vault:** Searchable progressive-disclosure archive connecting every portfolio metric & claim (`83.80% val acc`, `0.9438 ROC AUC`, `21 XYZ landmarks`, `2-AZ Terraform`, `8.47 CGPA`, certificates, CI workflows) to exact GitHub commits/paths, PDFs, or model artifacts without duplicating private files.
- **Route `/behind-the-engineering`:** Lazy-loaded React route + static `vite.config.ts` SEO HTML generation & sitemap entry covering application/rendering architecture, Three.js lazy gating & chunk isolation, real Git before/after visual comparison renders from `docs/preview/`, engineering trade-offs, dated Playwright/Axe/LCP verification tables, and candid AI-assisted engineering transparency.

### Stage E — Visitor Experience Presets (`Recruiter` · `Engineer` · `Explorer`)
- Non-blocking pill switcher in header/hero utility strip (`?mode=recruiter|engineer|explorer`, default `Explorer`). Adjusts subtle section emphasis banners, quick-jump priority pills, and recommended starting paths without duplicating content, forcing an onboarding modal, or overriding `Focus mode` (`html[data-focus-mode='true']`) or `prefers-reduced-motion`.

### Stage F — Storytelling, Credentials Polish & Contact Motif
- Verify `ASSET_PROVENANCE.md` and `PHOTO_REQUEST.md` remain strictly truthful with zero fabricated campus/hackathon imagery or public placeholder notices.
- Fix `Credentials.tsx` pinned stack `zIndex` ordering and add opaque physical obsidian/titanium document backing mats + issuer metadata + skill pills linking certificates back to Engineering DNA.
- Add a subtle obsidian-amber geometric relief signature arc in `#contact` echoing `#home`'s portrait contours.

---

## 4. Performance Budget, Risks & Mitigations

| Risk / Constraint | Target Budget | Concrete Mitigation |
| --- | --- | --- |
| Hero Throttled Mobile LCP (`390×844`, `4×` CPU, `1.6 Mbps`, `100ms` RTT) | **Median `< 2000ms`** (`< 2500ms` hard cap), `CLS = 0` | Keep Hero unblocked, gate all new routes (`/behind-the-engineering`) and data modules (`knowledgeGraph`, `EvidenceVault`) behind lazy/below-the-fold splits; zero new fonts or heavy vendor libs. |
| Three.js Early Network Contention | `threeFetchedAtY0: false` | Maintain `IntersectionObserver` (`rootMargin: '650px 0px'`) gating inside `StackScene3D` and `SpatialFigure`; never statically import Three/Core/Lab code at top level. |
| Scroll Hijacking & Focus Mode Collisions | `0` forced scroll interruptions | Guided exploration never calls automatic scroll listeners on passive scroll; switching steps only scrolls when user explicitly activates `Jump to step`. Keep `useCalmMode()` + `html[data-focus-mode]` 100% separate from Visitor Presets. |
| Automated Accessibility & Contrast | `axeIssues: []`, `0` runtime errors | Preserve `label-content-name-mismatch` compliance (`aria-label` never drops visible text), crisp `>= 4.5:1` / `>= 3:1` contrast, keyboard operability, and live region announcements. |

---

## 5. Staged Execution Plan
- **Stage A:** Connected Project Intelligence context + guided walkthroughs across all 6 projects -> Build, test, inspect, commit.
- **Stage B:** Engineering DNA Knowledge Graph + Skills collision fix -> Build, test, inspect, commit.
- **Stage C:** Optional Challenge Mode inside all 4 `#experiments` -> Build, test, inspect, commit.
- **Stage D:** Searchable Evidence Vault + `/behind-the-engineering` route & SEO -> Build, test, inspect, commit.
- **Stage E:** Visitor Experience Presets (`Recruiter` / `Engineer` / `Explorer`) -> Build, test, inspect, commit.
- **Stage F:** Credentials physical depth/z-index fix + skill mapping + Contact motif & storytelling audit -> Build, test, inspect, commit.
- **Stage G:** Full cross-browser, WCAG, math, WebGL/Canvas fallback, 320–1920px, 3+ run throttled mobile LCP, `HANDOVER.md` Codex checklist, commit & push `design/living-intelligence`.
