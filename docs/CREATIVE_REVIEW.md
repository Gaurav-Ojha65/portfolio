# Creative & Engineering Design Audit — Portfolio V3: The Living Engineering Museum

Reviewed on branch `design/engineering-museum` branched cleanly from `design/cinematic-hero` (`919de329851f64f6bd65c5f01f4a1c56b5b294a7`).

---

## 1. Live Reference Study Observations

Inspected directly in headless Chromium (`1280 × 800`) alongside architectural documentation and interaction analysis:

| Reference | Inspected State | Key Pattern Applicable to V3 |
| --- | --- | --- |
| `https://ciechanow.ski/mechanical-watch/` | HTTP `200`, **93 interactive `<canvas>` elements**, `Inter` + `IBM Plex Sans`, crisp light lab paper (`#f8f8f8`) | Explorable mechanisms embedded directly alongside concise mechanical explanations: exploded/assembled state scrubbing, manual orbit inspection, part highlighting, and step-by-step causality rather than passive 3D decoration. |
| `https://playground.tensorflow.org/` | HTTP `200`, **20 live canvases**, `37` controls (`Roboto`), light engineering palette | Forward-pass transparency: live editable inputs/weights, inspectable neuron states, step/parameter feedback, and clear model caveats rather than black-box AI buzzwords. |
| `https://ncase.me/projects/` | HTTP `200`, playable explorable essays | Immediate tactile feedback on variable adjustments (boundaries, votes, capacity limits) so visitors build intuition by poking a live mathematical model. |
| `https://c4model.com/` & `/diagrams/dynamic` | HTTP `200`, `19–26` structured SVGs | Strict separation of System Context, Containers, and Dynamic Runtime Flows (`numbered request traces`) with explicit input/output/protocol responsibilities and repository linkage instead of mixed-level boxes. |
| `https://www.nngroup.com/articles/progressive-disclosure/` | HTTP `200`, `34` annotated patterns | Surface executive summaries and essential interactions immediately at the primary layer; move deep implementation trade-offs, mathematical allocation tables, and original historical SVGs into clean secondary disclosures. |
| `https://www.swarshinde.dev/` | HTTP `200`, `100` SVGs, `99` interactive controls, obsidian `#0a0a0b` | Restrained dark editorial pacing, crisp surface boundaries, direct engineering receipts, and tactile hover states. |
| `https://lusion.co/` & `https://www.bruno-simon.com/` | `lusion.co` HTTP `200` (`3` WebGL canvases); `bruno-simon.com` timed out at `15s` in cold headless load (`search_web` verified spatial zoning & `"Reset / Respawn"` helpers) | Treat motion and 3D depth as orientation aids rather than barriers; always expose explicit keyboard/non-canvas controls, reset buttons, and fast Focus/reduced-motion fallbacks. |

---

## 2. Current Portfolio Inspection (`desktop.png`, `mobile.png`, `mobile-full.png`, `architecture.png`, `experiments.png`)

### Strengths Preserved
- **Hero & Portrait (`Hero.tsx`, `OrbitalRibbon.tsx`, `portraitRelief.ts`):** Cinematic composition (`Gaurav Ojha`, `Building intelligence into software.`), WebGL + Canvas scanline fallback, and interactive 6-domain orbital ribbon (`1640ms` throttled mobile LCP, `CLS = 0`, `0` runtime errors).
- **Selected Projects Horizontal Gallery (`ProjectIndex.tsx`, `ProjectVisuals.tsx`):** Smooth scroll-linked horizontal showcase with project-specific presets (HTTP 409 lock simulation, Monte Carlo shock curve, 21-point ASL rotation).
- **Scroll-Driven Credentials (`Credentials.tsx`):** Automatic 9-certificate scroll stack with fullscreen viewer and stripped PII.
- **Chronological Engineering Journey (`EngineeringJourney.tsx`), Open Milestones (`Achievements.tsx`), Obsidian Contact (`Profile.tsx`):** Strong vertical narrative alignment and clean SEO baseline (`7× 1200×630` OG PNGs, JSON-LD, `0` `axe-core` issues).

### Weaknesses & Opportunities Identified for V3 Stages A–F

1. **Explorable 3D Engineering Stack (`StackStory.tsx`, `StackScene3D.tsx`):**
   - Currently the canvas supports mouse hover tilt + drag yaw/pitch and layer selection, *without* an adjustable exploded-view slider, project-specific stack configurations (`CivicResolve AI`, `Mortgage AI`, `ASL Gesture Studio`, `Three-tier AWS`), animated request tracing across layers (`Ingress -> Service -> Persistence -> Cloud`), accessible keyboard non-canvas controls inside `.stack-stage`, or direct links from a selected layer straight into `#architecture` / repository evidence.
2. **System Architecture Inspector (`Architecture.tsx`, `data/architecture.ts`):**
   - Currently renders clean flat node links + one-sentence notes, *without* explicit C4 abstraction views (`Context & Containers` vs `Dynamic Request Trace`), per-node inputs/outputs/protocols/responsibilities, zoom/reset controls on complex topologies, or interactive failure modes across studies (e.g., AWS AZ outage vs HTTP 409 lock conflict).
3. **Interactive Engineering Laboratory (`Lab.tsx`, `NeuralExperiment.tsx`):**
   - **Banker’s algorithm (`Lab.tsx`):** Locked to 2 static initial-availability buttons (`3·3·2` and `0·1·0`) with uneditable matrix values — visitors cannot edit `(A, B, C)` resource pools or add/adjust allocations with real validation.
   - **ML classifier (`Lab.tsx`):** Fixed 20 points with no decision boundary surface visualization, no sample point addition/reset, and no explicit label separating this 2D KNN educational lab from CivicResolve AI's production TF-IDF + Logistic Regression model.
   - **Cloud routing (`Lab.tsx`):** Missing explicit **"Simulation (illustrative capacity model, not live telemetry)"** disclaimer pill, per-AZ capacity tuning, and reset button.
   - **Neural network (`NeuralExperiment.tsx`):** Fixed weights & binary `0/1` switches only — visitors cannot tune input strengths (`0..1`), inspect/adjust weight sliders, or step through layer-by-layer weighted sums and sigmoid calculations.
4. **Skills Knowledge Universe (`SkillsOrbit.tsx`, `Profile.tsx`):**
   - Displays standalone floating pills on a sphere without selective dependency edges linking technologies (`Spring Boot`, `FastAPI`, `XGBoost`, `Terraform`) to engineering concepts and verified projects/case studies, nor searchable/grouped non-3D navigation inside `.skill-spread`.
5. **Case Study Publications (`CaseStudyPage.tsx`, `data/caseStudies.ts`):**
   - All six routes currently follow an identical block stack (`Hero -> Overview -> Problem -> Contribution -> Architecture -> Challenges -> Results -> Evidence -> Pager`) without project-specific editorial rhythm (e.g., dedicated TF-IDF/409 callout for CivicResolve, fairness/SHAP/Monte Carlo callout for Mortgage, authentic landmark/Z-frame strip for ASL, CIDR subnet & failure scenario matrix for AWS, ranking fallback transparency for CollegeFind, wait-for cycle math for Deadlock), section quick-jump TOC, or explicit **Implementation vs Illustrative Demonstration** badge separation.
6. **Photography, Achievements Hierarchy & Motion Focus Mode:**
   - Achievements (`Achievements.tsx`) is balanced in a uniform 1 + 2×2 card grid without varied editorial proof typography (e.g., prominent **Adobe University Hackathon Finalist** & **Top 5 Coding Contest** callouts alongside **8.47 CGPA**, **250+ DSA**, **WNS CyberSmart**).
   - `https://www.lpu.in/LPUMedia/` carries explicit copyright restriction (`All Rights Reserved by Lovely Professional University`) — no third-party or AI-fabricated campus/event photography may be added without explicit owner/rights clearance (`docs/PHOTO_REQUEST.md` & `docs/ASSET_PROVENANCE.md` track exact needs).
   - Missing global **Focus mode** toggle reducing nonessential motion and condensing scroll travel for rapid recruiter scanning.
7. **Known Production & Robustness Bugs Found (`Section 15`):**
   - `vite.config.ts`: preview mode currently emits `Disallow: /` in `robots.txt`, which prevents crawlers from reading `<meta name="robots" content="noindex, nofollow" />`.
   - `netlify.toml`: `for = "/assets/*"` applies `Cache-Control = "public, max-age=31536000, immutable"` to unversioned `/assets/Gaurav.pdf`.
   - `ProjectIndex.tsx`: `shareProject` (`navigator.clipboard.writeText`) catches failures silently (`setCopiedId(null)`) with no user-visible fallback status.
   - `CaseStudyPage.tsx`: `resolveClientOrigin()` should consistently derive runtime/canonical origin safely between production and preview environments.
   - `tests/portfolio.mjs`: Firefox and WebKit Playwright browser engines are not yet installed/verified on this machine.
