# Portfolio V4.1 release review

## Executive summary and verdict

Completed December 11, 2026, on `release/v4.1-final`, based on `9dd36d8545856069bee32ab8eb046f85e16f198d`. **GO for the reviewed release candidate. NO-GO for immediate public launch pending the host checks below and owner approval.** The code builds, the deterministic suite passes and all 49 browser checks pass. The original 46 checks are preserved. No unresolved demonstrated P0 or P1 defect remains from this review. The assessment increased from 80.05 to 83.00 out of 100; the performance deduction reflects the slower final samples.

The strongest hiring evidence is the connection between working instruments, project architecture and commit-pinned source. Remaining limitations include crowded optional navigation, small instrument labels, self-reported academic/competition achievements, synthetic performance variation and incomplete assistive-technology testing. The review candidate has not been published to a hosted preview. Production main and its deployment were not changed.

## Initial assessment, before component changes

December 9, 2026. Source `9dd36d8`. At 1440 px the name, amber portrait relief and résumé action share the first frame. At 390 px the name and portrait remain identifiable, with the project and résumé links below the tagline. The portrait and instrument diagrams give the site its own identity. Switching among six project paths, three audience presets and several representations of the same system has a real attention cost. A recruiter can skip these controls. The most persuasive technical material is the path from a visible result to its exact source file.

| Priority | Baseline observation | Decision |
|---|---|---|
| P1 | Forced loss through Chromium's WebGL extension left both the Core and the Lab with a canvas whose 2D context was null. The renderer label changed while the diagram lost its drawing surface. | Replace the canvas on renderer change and exercise the actual failure path. |
| P2 | Lab visibility latched true after first intersection and later React renders could re-enable offscreen drawing. Both lighting setups returned the texture and dropped ownership of its render target. | Keep visibility current and dispose of the owning target. |
| P2 | Vite preview returned 200 for an unknown top-level route. The Netlify configuration specifies a 404. The existing regression checked only unknown project slugs. | Align local production preview and verify missing routes outside the project namespace. |
| P2 | The CGPA card's “Read academic record” link opens the candidate's résumé. The PDF supports the reported figure but is self-reported evidence. | Name the document in the link. |
| P3 | The graph, dock and case study offer overlapping ways to explore. Six stories in one carousel slow side-by-side comparison. Small scene labels require more attention than the headline text. | Retain approved interactions. Observe first-time users before changing navigation. |

Baseline cold LCP samples in order were 1432, 1420, 1432, 1440 and 1432 ms. Median 1432, worst 1440. CLS 0.0000452 in each run. Three.js was absent from every initial resource log.

Two further findings were verified before their fixes on December 10. P1: aborting the CaseStudyPage script on direct entry to the Mortgage case study left the document body empty. Suspense handled the pending load, but the root had no error boundary for rejection. P2: the Three.js distribution notice was missing from both the built module and the public licenses directory.

## Visitor and hiring review

| Time available | What the visitor can establish | Friction and hiring judgment |
|---|---|---|
| 10 seconds | Gaurav Ojha, AI/ML & Software Engineering, with ML systems, APIs and cloud named explicitly. The name and real portrait dominate. Explore projects and Download résumé are adjacent. | Strong first screen. The tagline conveys less than the short specialization line. The strongest reason to continue, a traceable classifier decision, arrives with the project showcase. |
| 60 seconds | The hero links to GitHub, résumé and Contact. The recruiter lens offers direct jumps. Projects leads with CivicResolve; Mortgage follows. Journey supplies LPU, B.Tech CSE and the reported 8.47 CGPA. | The shortest screening route is résumé → flagship case study. Looking through the Core, graph and credentials in scroll order takes substantially longer. Metrics have better independent evidence than competition milestones. |
| Five minutes | A visitor can follow a case from UI to architecture, read engineering decisions and limitations, open a pinned source file and compare the model report with the stated metric. | Strong evidence for ML and applied AI internships, particularly evaluation and integration. The API, transaction and Terraform work supports SDE and backend consideration. Independent evidence of operating at production scale is limited. Undergraduate study is in progress. Verify each graduate role’s degree and start-date eligibility separately. |

These are task-based screenings of the interface, not measured completion times from a recruiter study.

## Creative direction and section review

The development sequence is legible in Git. The cinematic hero established the photographic identity. The Museum supplied the exhibition structure, the Core introduced an inspectable stack, and the Laboratory replaced generic animation with computational controls. Living Intelligence connected projects and evidence across sections. The independent audit split the initial CSS, and Visual First collapsed secondary explanations. Preserve the portrait, direct recruitment links, instrument interactions, and evidence disclosures. Audience lenses and the tour are optional navigation experiments whose hiring value has not been measured.

The three strongest decisions are the real portrait with a photographic fallback, placing diagrams beside controls that change their outputs, and keeping source evidence one disclosure or link away. The three weakest are the competing entry points around the hero, small labels across the more elaborate instruments, and repeated representations of the same technologies in Core, Architecture, DNA and Vault. These are design judgments. The blank error and context-loss states are demonstrable defects.

| Section and evidence | Strength, visual and interaction assessment | Credibility, weakness and action |
|---|---|---|
| Hero · `Hero.tsx`, mobile/desktop captures | Large serif name and warm relief against dark ground are recognizable at both sizes. The ribbon has a keyboard route. Project and résumé links are visible without selecting a lens. | Authentic but low-resolution source limits detail. Three presets plus portrait modes compete with the hiring actions. Keep the default and use only an owner-supplied upgrade. |
| Computational Core · `StackScene3D.tsx`, `core/coreSceneWebGL.ts` | Real geometry, perspective, separated strata and warm edge light make the assembly readable. Profile changes alter hardware; selecting a module gives its role. Dragging and traces reward exploration. | Hardware is an analogy for software responsibilities. Fine engraving is secondary to HTML controls. Keep functional controls available after GPU loss; retain the bounded-pixel-ratio and offscreen gates. |
| Selected Projects · `ProjectIndex.tsx`, `ProjectVisuals.tsx` | A real screenshot anchors each of six exhibits. Active card carries a case-study action, source access and a small demonstration. Partial adjacent cards signal horizontal navigation. | The six examples span classifier triage, risk scoring, landmarks, infrastructure, ranking and operating systems. Comparing two projects requires switching cards. Preserve genuine screenshots and model limitations. |
| Follow the Intelligence · `IntelligenceDock.tsx`, `projectIntelligence.ts` | Explicit stages synchronize project choice, architecture and experiment; the compact mobile dock can expand. Explicit jump is more predictable than passive scroll changes. | Step counts vary by available evidence. The fixed dock uses valuable vertical space. Keep Exit and direct case-study access. |
| System Architecture · `Architecture.tsx`, `data/architecture.ts` | Context, containers, components and deployment views progress from overview to detailed decisions. A light field distinguishes the diagrams from dark instrument sections. | Runtime traces demonstrate relationships locally. Narrow labels and multiple controls demand attention. Keep selected-component text and failure explanations adjacent. |
| Engineering Laboratory · `Lab.tsx`, `ClassifierInstrument.tsx`, `NeuralExperiment.tsx` | Four distinct instruments show cause and effect: resources release, neighbors vote, capacity falls and contributions change sign. Free exploration works before choosing a challenge. | State comes from shared computations. The 3D apparatus is illustrative; numerals and text carry exact values. Preserve deterministic kernels. |
| Engineering DNA · `SkillsOrbit.tsx`, `knowledgeGraph.ts` | Search/filter, selected neighbors, a textual relationship view and project links give the graph a purpose beyond decoration. Empty space aids separation. | Labels become small in an overview. An edge backed by a file supports a relationship; it does not measure proficiency. Keep the text path. |
| Engineering Journey · `EngineeringJourney.tsx` | Timeline, personal portrait and dated milestones break the instrument rhythm. Education is discoverable without parsing a skills diagram. | The portrait recurs and the section contains substantial prose. Keep links to original artifacts and await authorized documentary photos. |
| Achievements · `Achievements.tsx` | Staggered cards make finalist status, ranking and academic standing easy to scan. Dates and issuer details are inspectable. | A résumé and an archived personal account are attributable sources, not issuer verification. Changed the academic link to state which document opens. |
| Evidence Vault · `EvidenceVault.tsx`, `evidenceVault.ts` | Result tiles lead to searchable receipts with provenance on demand. Consistent card sizing aids scanning. | A model card, a résumé entry and an internal benchmark carry different evidential weight. Read the source label before using a metric. Dense controls are a cost on narrow screens. |
| Certificates · `Credentials.tsx`, `CertificateMat.tsx` | Scroll changes stacked documents; enlargement and document links make small type inspectable. Reduced-motion/compact layouts provide an alternate presentation. | Nine owner documents, with issuer links or a general portal where available. A portal is not a verified credential lookup. Keep enlargement and Escape/focus return. |
| Behind the Engineering · `BehindEngineeringPage.tsx`, `data/benchmarks.ts` | Historic captures, typed benchmark conditions, development sequence and AI-assistance disclosure give engineers material to inspect. | This separate route is intentionally dense. Its typed numbers identify a historical release; use the measurements in this audit for the release candidate. |
| Contact · `Profile.tsx`, `Navigation.tsx` | A large closing line, visible email, résumé and GitHub produce a direct exit for a recruiter. The contour treatment recalls the hero. | Copy and mail actions depend on browser/mail-client support. Keeping the address as text supplies a fallback. |

The most relevant comparison is the coupling of controls to explanations in [Ciechanowski’s essays](https://ciechanow.ski/) and [TensorFlow Playground](https://playground.tensorflow.org/). The Lab has that quality, especially in the k-NN vote display. [Distill](https://distill.pub/) provides a stronger model for explaining assumptions alongside results. [Bruno Simon](https://bruno-simon.com/) makes navigation itself an activity; this portfolio benefits from allowing a résumé download before interacting. [Lusion](https://lusion.co/) places a short identity statement ahead of featured work. [Swar Shinde](https://www.swarshinde.dev/) exposed page identity but no readable page body in this review, so no visual comparison was scored from it. The combination of a real person, project evidence and computational instruments is distinctive. The cinematic palette and orbital controls alone would not establish originality.

## Scientific and project evidence

The unit suite verifies the Banker sequence P1, P3, P0, P2, P4 from [3,3,2], final Work [10,5,7], and no feasible first process from [0,1,0]. Need is maximum minus allocation. An unsafe state means no guaranteed completion sequence. It does not establish that every process is currently deadlocked. k-NN sorts Euclidean distances with stable sample-index ties; an even vote uses the closest sample. The raster uses squared distances. Grid parity and a tied vote have deterministic assertions. At (51,55), k=3 votes B 2–1 and k=5 votes A 3–2. Vote share is a neighborhood statistic.

At 100 requests/s and capacity 60 per zone, one zone handles 60 with 40 unserved. Two split 50/50, and neither online handles zero. Neural output is sigmoid of output bias plus signed hidden contributions, with hidden activations computed from biased weighted sums. The challenge uses **[0.760, 0.900]**, as shown by the code, rather than the range proposed in the earlier design plan. The Banker challenge requires the complete safe trace, the k-NN challenge a local non-tied A result, and routing requires a functioning zone and zero unserved requests. None of these displays estimates a calibrated real-world probability.

| Project | Pinned artifact and supported result | Limit of evidence |
|---|---|---|
| CivicResolve AI | [Model card](https://github.com/Gaurav-Ojha65/CivicResolveAI/blob/0a8a1dc5a87c2c2f208df6e3405b311160b837fc/docs/MODEL_CARD.md). Eight categories, validation N=12,726, 83.80% accuracy, macro-F1 0.7453. | Strong class imbalance matters. The two metrics describe a fixed validation set. No production data or service was accessed. |
| Mortgage AI | [Saved comparison](https://github.com/Gaurav-Ojha65/AI_Mortgage_Decision_System/blob/4f150d52f017374e652eec904be2169ff9ce3a1a/ml/models/comparison_report.json). XGBoost ROC-AUC 0.9438 and LightGBM 0.9405. | Evaluation split, not prospective underwriting validation. The Portfolio’s shock graphic is illustrative. |
| ASL Gesture Studio | [Recognition service](https://github.com/Gaurav-Ojha65/ASL-Gesture-Recognition/blob/ae8f2d4e48a4979db35deed288c2712312d60a6b/src/api/recognition_service.py). MediaPipe XYZ hand landmarks, normalized 63-D feature vector, static and motion routes. | A labeled frame demonstrates geometry, not population accuracy or continuous speech recognition. |
| Three-tier AWS | [Terraform ALB](https://github.com/Gaurav-Ojha65/ha-three-tier-aws/blob/42d8968297e7e660d751d29aa4b91bbc1558d794/terraform/alb.tf). The load-balancer configuration includes health checks. | Configuration supports the design. It cannot establish current deployed capacity, availability or failover latency. |
| CollegeFind | [College controller](https://github.com/Gaurav-Ojha65/CollegeFind/blob/55ae1687480fb6d67177cd695c8d5e9700e85529/backend/src/controllers/collegeController.js). Request validation and recommendation implementation are inspectable. | Seeded development data limits interpretation of cutoffs as admissions advice. |
| Deadlock Toolkit | [Original simulator](https://github.com/Gaurav-Ojha65/Deadlock-Prevention-Bankers_Algorithm-Toolkit/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/src/App.jsx#L109-L114). Lines 109–114 implement the safety loop; line 410 calls it. | The cited anchor reaches executable code. This is an educational simulation. |

All six pinned source files returned HTTP 200 during this review. This verifies availability and the documented implementation at those revisions. It does not replicate model training or establish deployment uptime. The candidate’s public résumé supports the reported 8.47 CGPA, Adobe finalist and CipherSchools placing. No registrar transcript or independent prize result was established.

## Release engineering and verification

**Changes.** Core and Lab now mount a fresh canvas for the 2D renderer after GPU loss. The Lab tracks current intersection independently of whether the scene has ever mounted. The two Three.js environment builders return their render target to the owning scene for disposal. Added a root error boundary with résumé, GitHub and reload actions and limited unload suppression to actual navigation. The local preview uses multipage routing for unknown paths. The academic link now names the résumé. The distribution includes the installed Three.js MIT notice. Component structure, demonstrations and visual hierarchy otherwise follow the source branch.

| Observed state | Baseline capture | Reviewed capture |
|---|---|---|
| Core after GPU context loss | [Blank scene](preview/v4-1-release/before-loss-stack-story.png) | [2D strata visible](preview/v4-1-release/after-loss-stack-story.png) |
| Lab after GPU context loss | [Blank apparatus](preview/v4-1-release/before-loss-experiments.png) | [Resource stacks visible](preview/v4-1-release/after-loss-experiments.png) |
| Desktop identity and CTA | [Before](preview/v4-1-release/before-home-1440.png) | [After](preview/v4-1-release/after-home-1440.png) |
| Mobile identity and CTA | [Before](preview/v4-1-release/before-home-390.png) | [After](preview/v4-1-release/after-home-390.png) |
| Project presentation | [Before](preview/v4-1-release/before-projects.png) | [After](preview/v4-1-release/after-projects.png) |

### Performance

Five fresh Chromium launches per series, new mobile page, disabled HTTP cache, 390 × 844, DPR 1, touch emulation, 4× CPU throttle, 200,000 bytes/s download and upload, 100 ms emulated latency. Local Vite preview on Windows, Intel Core i5-14450HX, approximately 24 GiB installed memory, headless Chromium 159.0.8154.6 with ANGLE Vulkan SwiftShader. LCP and cumulative layout shift were observed from navigation; resource totals sampled five seconds after load. This is a workstation lab test, not mobile field data. Browser startup, host load and GPU behavior can differ across days.

| Build | All cold LCP samples in order (ms) | Median | Worst | Max CLS |
|---|---|---:|---:|---:|
| Verified baseline | 1432, 1420, 1432, 1440, 1432 | 1432 | 1440 | 0.000046 |
| First reviewed build | 1472, 1408, 2916, 1940, 1440 | 1472 | 2916 | 0.000046 |
| Final source | 2564, 1804, 2644, 1684, 1616 | 1804 | 2644 | 0.000046 |

The final median meets the 2000 ms target. Two final samples exceed 2500 ms. Investigating the 372 ms median increase showed identical critical CSS (23.44/6.87 kB raw/gzip), a 0.21 kB gzip entry-JS increase (89.10 → 89.31 kB), the same initial portrait/fonts and zero initial Three.js fetches in all 15 samples. Final scripting time at the sampling point was 1218, 1219, 1646, 1113 and 966 ms versus 628, 614, 716, 685 and 614 ms at baseline. Greater execution time is observable; the share attributable to host load versus code was not isolated. Recheck the tail on a representative device and production CDN before using these numbers in recruiting copy.

Initial paint uses the prioritized portrait, Geist, hero atmosphere/terrain, entry JS and critical CSS. Below-fold chunks and their 120.35 kB stylesheet arrive after the initial render. At the five-second sampling point the final runs had 35–39 completed subresource entries, totaling 408,568–601,532 transfer bytes. “Three.js deferred” does not mean that the homepage remains cheap while idle. The 565.26 kB Three.js chunk still produces a Vite size warning. Keep it deferred.

### Layout, text and accessibility

All three engines rendered the homepage at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS pixels with document width equal to viewport width. No page exceptions in this matrix. The 390 px Chromium page still fit with a 200% root font size. This checks relative text scaling and overflow, not the legibility of every fixed-size HUD label. The first Tab reached “Skip to content”. Keyboard operations include opening disclosures, tabbing to instrument controls, tracing with arrows, and Escape in the certificate dialog. Native screen-reader speech, physical mobile touch, hardware GPU recovery and browser-specific text-only zoom were not independently validated. An axe result applies only to the rendered states scanned.

An independent traversal reached every guided step for CivicResolve (6), Mortgage (6), ASL (5), AWS (5), CollegeFind (3) and Deadlock (4). Back and Forward restored the penultimate and final steps on all six. Keyboard activation of the Projects navigation link put its heading 206 px below the viewport top; a hit test at the heading did not intersect the floating navigation. Older captures taken mid-scroll show the fixed nav passing over content. They do not demonstrate a persistent anchor obstruction.

Six cycles through all five Core profiles ended at the same overview with 10 geometries and 17 textures every time. Twenty Lab tab changes ended with three canvases in the Lab subtree. Core telemetry is sampled after a render and is renderer-local. These finite checks cannot establish bounds for browser heap, driver allocations, shader caches or all Lab resources. Software WebGL compiled and drew in the exercised scenes. The WebGL-disabled path and the loss-after-drawing path are separate tests.

Visual-First measurement: same desktop Chromium section walk at scroll position zero before and after; excluded hidden disclosures, navigation and control ancestors from the prose-element comparison. Counts in section order were **19, 20, 104, 29, 20, 40, 225, 15, 12, 64, 12** both times, totaling **560 → 560** for eligible paragraphs, lists, definitions and captions. The historical audit gives **1655 → 791** but does not ship the exact descriptive-word selector/tokenizer. The paired count establishes zero change under a reproducible narrower definition, not a new absolute count of 791. The sole default copy edit is the academic link label, a control.

### Packaging, privacy, search and release destination

- Reviewed the static build scripts, Netlify security headers and explicit rewrites. The sitemap represents home, Behind the Engineering, and the six case studies. Route-specific HTML includes title, canonical, OG and structured data. Preview builds produce noindex HTML and an X-Robots-Tag header file. HTTP status and actual headers still depend on the hosting platform.
- Final npm advisory report for 88 dependencies contained zero advisories, including moderate and above. This is a point-in-time lockfile check. The tracked-path/secret-marker checks covered environment files, private keys and common GitHub/AWS key formats. Such a scan cannot detect every secret. External links carry ordinary browser navigation; source verification used pinned files.
- Rendered the résumé and nine certificate documents. Public résumé text retained the reported academic and competition entries. No contiguous 10-digit mobile number matched the extraction check, and none of the six PDFs had embedded attachments. The five certificate PDFs have image-based pages, so empty extracted text is not evidence of redaction. Issuer verification links can expose information on the issuer’s site. This was not an issuer-side privacy or authenticity certification.
- Authentic owner images and locally hosted fonts have a provenance inventory. The small portrait remains the limiting photographic asset. Compared the packaged Three.js notice byte-for-byte with the installed license.
- The Sites project ID in the checkout resolves to **Gaurav Ojha Portfolio · Design Preview**, with public access and a previously published version. The Sites versioning tool requires the release SHA at the head of its own configured source remote. The permitted push destination is solely the GitHub Portfolio repository. A new Sites publication through that workflow is outside that boundary. No local Netlify project binding or Netlify deployment token was available. The existing Sites URL must not be presented as this candidate.

### Weighted professional assessment

| Category | Weight | Baseline /10 | Reviewed /10 | Evidence and deduction |
|---|---:|---:|---:|---|
| Visual design and composition | 15% | 8.7 | 8.7 | Recognizable portrait, intentional contrast between light diagrams and dark exhibits; small diagram text and repeated layouts limit polish. |
| Originality and creative identity | 10% | 8.2 | 8.2 | Personal relief and inspectable systems establish an identity. Exhibition and orbital motifs are familiar. |
| Interaction quality | 10% | 7.5 | 8.3 | Working GPU-loss fallback restores usable instruments. Carousel, dock and selection controls still compete for attention. |
| Recruiter experience | 15% | 8.1 | 8.3 | Direct résumé, source and contact access; clearer provenance and a fallback for failed loads. A fast comparison of all six exhibits takes effort. |
| Technical credibility | 15% | 8.2 | 8.4 | Rechecked source-linked evaluations and corrected the academic link. Independent outcomes and operational metrics remain limited. |
| Engineering quality | 10% | 7.2 | 8.4 | Deterministic math, explicit cleanup and tested failure recovery; the large App and scene modules remain demanding to maintain. |
| Performance | 10% | 8.7 | 8.0 | Median remains in budget, but the final median increased and two final samples missed 2500 ms. |
| Accessibility | 5% | 7.6 | 7.8 | Text alternatives, keyboard paths and functional fallbacks support access. Screen-reader and real-device sign-off remain open. |
| Mobile experience | 5% | 8.0 | 8.1 | Width matrix and direct CTAs hold up. Fixed UI and compressed instrument labels still cost space. |
| Production readiness | 5% | 6.3 | 8.1 | Fallbacks, missing-page status and distribution notice improved. Hosted candidate and production CDN behavior still need verification. |
| **Weighted /100** | **100%** | **80.05** | **83.00** | Sum of weight × score / 10. These are reviewer judgments, not global rankings. |

## Final command outcomes

| Command or check | Result |
|---|---|
| `npm run test:unit` | Exit 0 on final source. All five deterministic kernel/routing suites passed. |
| `npm run build` | Exit 0. TypeScript passed. The lazy Three.js chunk still triggers Vite's size advisory. |
| `npm run test:browser` | Exit 0, 49 checks, 0 axe violations, 0 runtime errors. Includes the original 46 plus Core loss, Lab loss and failed route-load recovery. Single suite timing LCP 1820 ms, CLS 0.0000452. |
| `npm audit --audit-level=moderate` | Exit 0 on the final lockfile, 0 vulnerabilities. An earlier network attempt failed; the successful report was retained. |
| Five-run CDP measurement | All final samples reported above; median 1804 ms. |
| Chromium / Firefox / WebKit matrix | 24 homepage width checks passed, no page exceptions. Functional regression is Chromium; equivalent full interaction suites were not run in Firefox/WebKit. |
| All six tours / rapid profile and Lab switching | Passed the finite independent traversal described above. |
| Preview SEO / eight routes / genuine local 404 | Passed in the browser suite, including preview build noindex assertions. The preview test build used the workspace-scoped temporary directory. |

Verification used the installed tools and local loopback port 4187. `TEMP`, `TMP` and `TMPDIR` were scoped to `.cache/v41-temp`; `npm_config_cache` to `.cache/v41-npm`; `SCREENSHOT_DIR` to `.cache/v41-shots`; `PORTFOLIO_URL` to `http://127.0.0.1:4187`. Earlier interrupted runs are not counted as passing. The definitive npm logs recorded exit 0 after the final source changes. Audit prose and handover edits followed the final executable checks.

## Launch prerequisites and remaining recommendations

1. Publish this exact release candidate to a confirmed Portfolio review destination with noindex. The available Sites workflow requires a source push to its own remote, conflicting with this task's GitHub-only push boundary. No Netlify deploy credential or project binding was available.
2. Verify that hosted candidate's eight public routes, unknown-route HTTP 404, security/cache headers, canonical URLs, résumé, certificates and outbound links. Confirm the hosted build corresponds to the release commit. Production deployment requires the owner's explicit approval.
3. Perform a manual screen-reader and real mobile device pass, including text scaling, touch targets, keyboard focus return, the dock, and certificates. Record remaining issues before making any compliance claim.
4. Investigate the mobile LCP tail on that host. The current median passes; the worst samples exceed the practical 2500 ms budget. No slow sample was discarded.

P3 recommendations are to observe first-time recruiter navigation before simplifying the optional lenses, improve source portrait resolution only with genuine owner media, obtain issuer/registrar evidence for major achievements, and assess small HUD text on physical devices. Avoid another visual redesign.

The protected CivicResolve remote references match the baseline, but its local checkout changed between sessions. The separate CivicAssist checkout remained clean at the same HEAD. The [isolation report](REPOSITORY_ISOLATION.md) records this distinction and the task's actual access scope. Unchanged remote references are not proof of complete filesystem or infrastructure integrity.
