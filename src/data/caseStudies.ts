export type CaseStudyLayout =
  | 'split-editorial'
  | 'analytics-band'
  | 'spatial-feature'
  | 'topology-wide'
  | 'discovery-panel'
  | 'interactive-ledger'

export type DeepDiveRow = {
  aspect: string
  implementation: string
  verification: string
}

export type CaseStudySectionData = {
  layoutMode: CaseStudyLayout
  summary: string
  scopeNote: {
    implemented: string
    illustrative: string
  }
  problem: string
  contribution: string
  metrics: readonly { value: string; label: string }[]
  architectureNote: string
  architectureStages: readonly { label: string; detail: string }[]
  deepDive: {
    eyebrow: string
    title: string
    intro: string
    rows: readonly DeepDiveRow[]
  }
  challenges: readonly { title: string; detail: string }[]
  results: readonly string[]
}

export const caseStudies: Record<string, CaseStudySectionData> = {
  civic: {
    layoutMode: 'split-editorial',
    summary:
      'Financial complaint triage platform uniting Spring Boot transactions, Python FastAPI NLP inference, PostgreSQL audit history and HTTP 409 optimistic concurrency control.',
    scopeNote: {
      implemented:
        'Full Java Spring Boot REST API, Spring Security + BCrypt auth, FastAPI TF-IDF classifier, Flyway PostgreSQL schema, JPA optimistic locking and React reviewer client exist in repository source.',
      illustrative:
        'Portfolio interactive workflow simulates sample category triage and HTTP 409 stale-version collision without connecting to a live production database.',
    },
    problem:
      'Citizen complaint narratives arrive as unstructured text requiring consistent financial product categorization and accountable human review. Concurrent reviewer actions on stale case state risk silently overwriting prior triage decisions.',
    contribution:
      'Implemented the Spring Boot backend (Spring Security with BCrypt authentication, single-transaction persistence of grievances alongside audit events, and Flyway-managed PostgreSQL migrations), integrated the FastAPI TF-IDF + Logistic Regression microservice, and built the React citizen submission, tracking and reviewer queue views.',
    metrics: [
      { value: '83.80%', label: 'Validation accuracy' },
      { value: '0.7453', label: 'Macro-F1 score' },
      { value: '12,726', label: 'Narratives · 8 classes' },
      { value: 'HTTP 409', label: 'Optimistic lock conflict' },
    ],
    architectureNote:
      'Spring Boot coordinates citizen submissions, synchronous category prediction calls to the Python FastAPI NLP service, transactional PostgreSQL/Flyway persistence and authenticated human review.',
    architectureStages: [
      {
        label: 'Citizen complaint',
        detail:
          'Unstructured financial narrative enters React intake and hits Spring Boot.',
      },
      {
        label: 'NLP classification',
        detail:
          'FastAPI vectorizes text via TF-IDF and scores 8 product categories.',
      },
      {
        label: 'Spring Boot',
        detail:
          'Validates payload, records initial prediction and enforces Spring Security roles.',
      },
      {
        label: 'PostgreSQL',
        detail:
          'Stores case + audit trail atomically in one Flyway-versioned schema transaction.',
      },
      {
        label: 'Human review',
        detail:
          'Reviewer confirms or overrides category; JPA version mismatch raises HTTP 409.',
      },
    ],
    deepDive: {
      eyebrow: 'TRANSACTION & CONCURRENCY CONTRACT',
      title: 'How triage state resists race conditions',
      intro:
        'Each grievance carries a persistent optimistic version column inspected during reviewer overrides alongside an append-only audit trail.',
      rows: [
        {
          aspect: 'NLP Categorization',
          implementation: 'TF-IDF + Logistic Regression over 8 financial classes',
          verification: '83.80% val accuracy · 0.7453 macro-F1 (MODEL_CARD.md)',
        },
        {
          aspect: 'Atomic Write Boundary',
          implementation:
            'GrievanceService writes complaint, prediction and initial audit event in one transaction',
          verification: 'Flyway SQL schema migrations + PostgreSQL constraints',
        },
        {
          aspect: 'Stale Version Protection',
          implementation:
            'JPA version counter checked on reviewer update; mismatch triggers GlobalExceptionHandler HTTP 409',
          verification: 'Verified via SecurityConfig.java & GlobalExceptionHandler.java',
        },
      ],
    },
    challenges: [
      {
        title: 'Concurrent reviewer collision prevention',
        detail:
          'Added JPA optimistic locking backed by a persisted version counter so stale reviewer submissions fail fast with HTTP 409 Conflict via GlobalExceptionHandler rather than overwriting newer decisions.',
      },
      {
        title: 'Atomic case and audit trail writes',
        detail:
          'GrievanceService persists the initial complaint record, ML suggestion and audit history event inside a single database transaction so triage state never drifts.',
      },
      {
        title: 'Service boundary between Java API and Python ML',
        detail:
          'Isolated TF-IDF feature extraction and Logistic Regression inference behind FastAPI while keeping auth, workflow state transitions and schema migrations in Spring Boot.',
      },
    ],
    results: [
      'Classified eight financial product categories with 83.80% validation accuracy and 0.7453 macro-F1 across 12,726 held-out validation narratives.',
      'Verified role-guarded reviewer routes, transactional Flyway PostgreSQL schema management and optimistic lock conflict handling across backend source modules.',
    ],
  },
  mortgage: {
    layoutMode: 'analytics-band',
    summary:
      'Explainable underwriting decision prototype pairing gradient-boosted credit scoring, SHAP local attributions, Fairlearn group parity audits, OCR ingestion and 10,000-scenario Monte Carlo shock testing.',
    scopeNote: {
      implemented:
        'FastAPI scoring engine, XGBoost/LightGBM benchmark comparison report, SHAP + Fairlearn inspection modules, PDF/OCR extractor, 10,000-run Monte Carlo code and Prometheus/Grafana configurations exist in repo.',
      illustrative:
        'Portfolio curve toggle illustrates directional default sensitivity under rate shocks without claiming live bank production telemetry or active Prometheus scraping.',
    },
    problem:
      'Lending assessments cannot rely on unexplainable risk scores alone—underwriters and applicants need traceable rule vs model boundaries, multi-format document extraction, demographic fairness audits and sensitivity analysis under income or interest rate shocks.',
    contribution:
      'Built the FastAPI scoring service, automated XGBoost vs LightGBM vs Logistic Regression benchmark pipeline, PDF/OCR document extraction flow, SHAP + Fairlearn inspection modules, default 10,000-scenario Monte Carlo repayment stress engine, React analytics dashboard and Prometheus/Grafana observability configs.',
    metrics: [
      { value: '0.9438', label: 'XGBoost ROC AUC' },
      { value: '0.9405', label: 'LightGBM ROC AUC' },
      { value: '10,000', label: 'Monte Carlo runs' },
      { value: 'SHAP', label: 'Fairness & local attribution' },
    ],
    architectureNote:
      'Uploaded borrower forms pass through PDF parsing/OCR before deterministic eligibility checks run alongside gradient-boosted risk scoring, SHAP attributions, Fairlearn group checks and Monte Carlo simulations.',
    architectureStages: [
      {
        label: 'Document OCR',
        detail:
          'Extracts borrower income and loan fields from PDFs with OCR fallback.',
      },
      {
        label: 'Eligibility rules',
        detail:
          'Deterministic policy checks evaluate baseline qualification criteria.',
      },
      {
        label: 'XGBoost & LightGBM',
        detail:
          'Trained classifiers rank default risk (0.9438 vs 0.9405 ROC AUC).',
      },
      {
        label: 'SHAP & Fairlearn',
        detail:
          'Computes feature impact weights and cross-group parity comparisons.',
      },
      {
        label: 'Monte Carlo stress',
        detail:
          'Simulates 10,000 repayment trajectories across rate and expense shocks.',
      },
    ],
    deepDive: {
      eyebrow: 'UNDERWRITING BOUNDARY & BENCHMARK RECORD',
      title: 'Separating hard lending rules from probabilistic ML scoring',
      intro:
        'Deterministic credit policy rules execute prior to statistical adjustment so borderline rejections remain transparent and auditable.',
      rows: [
        {
          aspect: 'Model Ranking Benchmark',
          implementation:
            'XGBoost (0.9438 ROC AUC), LightGBM (0.9405 ROC AUC) vs Logistic Regression baseline',
          verification: 'Recorded in ml/models/comparison_report.json',
        },
        {
          aspect: 'Fairness & Feature Explanations',
          implementation:
            'Per-decision SHAP feature importances paired with Fairlearn demographic group metrics',
          verification: 'Implemented across risk/fairness.py and backend/api.py',
        },
        {
          aspect: 'Stochastic Stress Engine',
          implementation:
            'Default 10,000 Monte Carlo paths sampling income, rate and expense variance',
          verification: 'Implemented in backend/monte_carlo.py + Vercel frontend prototype',
        },
      ],
    },
    challenges: [
      {
        title: 'Separating hard policy gates from probabilistic ML',
        detail:
          'Kept deterministic eligibility rules explicit before blending statistical model risk scores so conditional approvals remain auditable.',
      },
      {
        title: 'Mixed scanned and digital borrower documents',
        detail:
          'Paired native PDF text extraction with an OCR fallback pipeline (ocr_extractor.py) to handle scanned supporting files.',
      },
      {
        title: 'Explaining group fairness alongside individual predictions',
        detail:
          'Integrated Fairlearn group comparisons (fairness.py) and per-decision SHAP attributions directly alongside model performance charts.',
      },
    ],
    results: [
      'Saved comparison report (comparison_report.json) records 0.9438 ROC AUC for XGBoost vs 0.9405 for LightGBM on the project evaluation split.',
      'Published an interactive Vercel prototype demonstrating model comparison telemetry, feature importances and stress-test workflows.',
    ],
  },
  asl: {
    layoutMode: 'spatial-feature',
    summary:
      'Spatial fingerspelling recognition system translating webcam hand geometry through 21 MediaPipe XYZ landmarks and 63 wrist-normalized coordinates into PyTorch predictions and WebSocket speech.',
    scopeNote: {
      implemented:
        'PyTorch classifier, MediaPipe 21-point wrist normalizer (normalizer.py), FastAPI WebSocket recognition service, trajectory logic for J/Z and React Web Speech studio exist live on Vercel and GitHub.',
      illustrative:
        'Portfolio 3D hand rotation reuses actual normalized landmarks extracted from repository sample detected_Z_Z683.jpg so visitors explore geometry webcam-free.',
    },
    problem:
      'Raw video pixels degrade quickly with camera framing, lighting variations and hand distance, while dynamic letters such as J and Z require temporal motion classification rather than single-frame pose recognition.',
    contribution:
      'Built the landmark normalization pipeline (normalizer.py), FastAPI + WebSocket recognition server (recognition_service.py), PyTorch pose classifier with temporal motion handling for J/Z, rotatable React hand connection renderer (landmarkRenderer.ts), text buffer with speech output and deployed web application.',
    metrics: [
      { value: '21 pts', label: 'MediaPipe 3D landmarks' },
      { value: '63 dims', label: 'Normalized XYZ coords' },
      { value: 'J & Z', label: 'Motion trajectory states' },
      { value: 'WebSocket', label: 'Speech buffer stream' },
    ],
    architectureNote:
      'Captured frames are abstracted immediately to geometric coordinates—keeping showcase previews webcam-free while reflecting exact normalized coordinate dimensionality.',
    architectureStages: [
      {
        label: 'Hand movement',
        detail:
          'Live webcam frame or labelled Z sample enters MediaPipe detection.',
      },
      {
        label: '21 XYZ landmarks',
        detail:
          'Extracts wrist, knuckle and fingertip joints in 3D image coordinates.',
      },
      {
        label: '63 normalized coords',
        detail:
          'Recenters on wrist joint and divides by hand span for scale invariance.',
      },
      {
        label: 'PyTorch + Motion',
        detail:
          'Classifies static letters and tracks temporal paths for J and Z.',
      },
      {
        label: 'Text & speech',
        detail:
          'Session state machine debounces letters into buffer and triggers browser speech.',
      },
    ],
    deepDive: {
      eyebrow: 'GEOMETRIC REPRESENTATION & TEMPORAL STATE',
      title: 'Converting 21 camera-space joints into invariant hand structure',
      intro:
        'Subtracting wrist joint 0 eliminates screen position bias before normalizing by palm scale yields 63 dimensionless coordinates.',
      rows: [
        {
          aspect: 'Landmark Extraction & Scale Invariance',
          implementation:
            '21 MediaPipe XYZ coordinates translated relative to wrist joint 0 and divided by hand span',
          verification: 'Verified in src/landmarks/normalizer.py (21 × 3 = 63 features)',
        },
        {
          aspect: 'Static Pose vs Trajectory Classification',
          implementation:
            'PyTorch model classifies held shapes while temporal motion tracker disambiguates J and Z',
          verification: 'Verified in src/api/recognition_service.py',
        },
        {
          aspect: 'Sample Provenance',
          implementation:
            'Portfolio interactive hand uses coordinates re-measured from detected_Z_Z683.jpg',
          verification: 'Live deployed web app on Vercel + source frame on GitHub',
        },
      ],
    },
    challenges: [
      {
        title: 'Translation and scale sensitivity in raw frames',
        detail:
          'Recentered all 21 XYZ points relative to wrist joint 0 and normalized by hand span (normalizer.py), producing a 63-float geometric vector invariant to frame offset.',
      },
      {
        title: 'Disambiguating static poses vs dynamic J/Z gestures',
        detail:
          'Implemented a per-session state machine tracking consecutive predictions alongside temporal frame trajectories specifically for motion-dependent signs.',
      },
    ],
    results: [
      'Deployed live interactive fingerspelling studio on Vercel backed by Python recognition and React text-to-speech controls.',
      'Verified 21-point normalized 3D hand reconstruction directly from the repository’s labelled detected_Z_Z683.jpg sample.',
    ],
  },
  aws: {
    layoutMode: 'topology-wide',
    summary:
      'Terraform-provisioned multi-AZ AWS infrastructure and Ansible configuration routing public ALB traffic across private Nginx instances connected to isolated MySQL storage.',
    scopeNote: {
      implemented:
        'Modular Terraform IaC files (alb.tf, ec2.tf, rds.tf, nat.tf, route_tables.tf, variables.tf) and Ansible playbook (site.yml) plus original AWS console resource map screenshot.',
      illustrative:
        'Interactive failover controls demonstrate ALB health-check rules and private-subnet isolation strictly from Terraform parameters without claiming continuous production hosting.',
    },
    problem:
      'Web services exposed directly on public compute subnets widen attack surfaces and fail during single-zone disruptions; manual SSH configuration drifts quickly between hosts.',
    contribution:
      'Wrote reusable Terraform modules (alb.tf, ec2.tf, rds.tf, nat.tf, route_tables.tf, variables.tf) provisioning one VPC spanning two public and two private subnets, ALB target groups, bastion access and RDS subnet groups alongside idempotent Ansible playbooks (site.yml).',
    metrics: [
      { value: '2 AZs', label: 'Public & private subnets' },
      { value: '30s × 2', label: 'ALB health probe thresholds' },
      { value: 'Terraform', label: 'Modular IaC provisioning' },
      { value: 'Ansible', label: 'Bastion-proxied server setup' },
    ],
    architectureNote:
      'External requests terminate on the public Application Load Balancer, which health-checks private Nginx instances every 30s (requiring two consecutive healthy/unhealthy probes) while RDS resides strictly in private subnets.',
    architectureStages: [
      {
        label: 'Public ALB',
        detail:
          'Accepts HTTP ingress across two public subnets and probes targets every 30s.',
      },
      {
        label: 'Private EC2 (AZ-A)',
        detail:
          'Serves Nginx web tier behind ALB-only security group ingress.',
      },
      {
        label: 'Private EC2 (AZ-B)',
        detail:
          'Mirrors Nginx configuration across second availability zone for failover.',
      },
      {
        label: 'Private RDS MySQL',
        detail:
          'Bound to a 2-subnet private group with configurable Multi-AZ standby.',
      },
      {
        label: 'Bastion & NAT',
        detail:
          'Admin SSH hops through bastion via Ansible; private outbound uses NAT.',
      },
    ],
    deepDive: {
      eyebrow: 'NETWORK BOUNDARIES & FAILOVER SEMANTICS',
      title: 'Subnets, security-group ingress and Terraform defaults',
      intro:
        'Only public subnets hold elastic internet routes while compute and MySQL layers remain isolated inside private route tables.',
      rows: [
        {
          aspect: 'Public Tier (ALB + Bastion)',
          implementation:
            'Internet-facing ALB checks targets every 30s (2-probe threshold); Bastion proxies Ansible SSH',
          verification: 'terraform/alb.tf & ansible/site.yml',
        },
        {
          aspect: 'Private Compute + NAT Egress',
          implementation:
            'Nginx EC2 instances in Zones A & B accept ALB security group only; NAT gateway defaults to 1 per AZ',
          verification: 'terraform/ec2.tf, nat.tf & route_tables.tf',
        },
        {
          aspect: 'Private RDS MySQL Tier',
          implementation:
            'DB subnet group spans both private AZs; Terraform defaults to single instance with configurable Multi-AZ flag',
          verification: 'terraform/rds.tf & historical comparison /architecture/aws-original.svg',
        },
      ],
    },
    challenges: [
      {
        title: 'Configuring private instances without public SSH exposure',
        detail:
          'Routed Ansible configuration (site.yml) through a hardened bastion host to install Nginx and verify connectivity to MySQL cleanly inside private subnets.',
      },
      {
        title: 'Balancing AZ-isolated NAT resilience against gateway cost',
        detail:
          'Parameterized nat.tf to provision one NAT gateway per availability zone by default while supporting single-gateway routing for budget-sensitive environments.',
      },
    ],
    results: [
      'Deterministic Terraform apply graph verified across ALB, dual-AZ EC2 web targets, Bastion host, NAT routing tables and RDS MySQL subnet groups.',
    ],
  },
  college: {
    layoutMode: 'discovery-panel',
    summary:
      'Full-stack college discovery, filtering, side-by-side comparison and closing-rank admission estimation platform backed by Next.js, Express and PostgreSQL.',
    scopeNote: {
      implemented:
        'Next.js discovery UI, Recharts placement/fee views, Express REST controller (collegeController.js), JWT shortlist persistence and development seed generator exist in repo.',
      illustrative:
        'Portfolio links directly to source modules and captures; per audit records, the external Render collection endpoint previously returned HTTP 500 during verification so live API uptime is not claimed.',
    },
    problem:
      'Students evaluating programs across fees, placements and historical category closing ranks often switch across static PDFs without unified shortlists or graceful estimates where historical rows are incomplete.',
    contribution:
      'Built the Next.js + Tailwind CSS + Recharts frontend paired with Express REST endpoints (collegeController.js), JWT-authenticated student shortlists, PostgreSQL/Supabase queries, development seed datasets (seed.js) and hybrid rank predictor logic.',
    metrics: [
      { value: 'Next.js', label: 'Discovery & Recharts UI' },
      { value: 'Express', label: 'REST controller & JWT auth' },
      { value: 'PostgreSQL', label: 'Filterable cutoff storage' },
      { value: 'Fallback', label: 'Rank-fit prediction mode' },
    ],
    architectureNote:
      'Queries filter stored closing-rank tables by budget, location, exam and category, falling back smoothly to a computed rank-fit calculation whenever historical cutoff entries are absent.',
    architectureStages: [
      {
        label: 'Student filters',
        detail:
          'Captures budget ceiling, location preference, exam score and category.',
      },
      {
        label: 'Express REST API',
        detail:
          'Runs validated PostgreSQL queries and enforces JWT shortlist ownership.',
      },
      {
        label: 'Rank predictor',
        detail:
          'Matches latest closing rank or falls back to relative rank-fit heuristic.',
      },
      {
        label: 'Comparison & shortlist',
        detail:
          'Visualizes placements/fees via Recharts and persists user shortlists.',
      },
    ],
    deepDive: {
      eyebrow: 'ADMISSION PREDICTION & FALLBACK DESIGN',
      title: 'Handling historical cutoff matches and sparse branch records',
      intro:
        'Students receive direct closing-rank lookups when historical data matches their exam/branch/category and a documented heuristic fallback otherwise.',
      rows: [
        {
          aspect: 'Primary Cutoff Query',
          implementation:
            'Matches latest stored closing rank across exam type, branch and student reservation category',
          verification: 'backend/src/controllers/collegeController.js',
        },
        {
          aspect: 'Rank-Fit Heuristic Fallback',
          implementation:
            'Computes relative rank fit smoothly whenever historical cutoff rows are absent from seed/DB',
          verification: 'Documented with generated development cutoffs in seed.js',
        },
        {
          aspect: 'Deployment Scope Transparency',
          implementation:
            'Genuine Vercel/Next.js frontend screenshot preserved; API reliability intentionally unoverclaimed',
          verification: 'Audit noted Render API HTTP 500 responses — case study cites GitHub source directly',
        },
      ],
    },
    challenges: [
      {
        title: 'Sparse historical closing-rank coverage across niche branches',
        detail:
          'Designed the predictor controller to use exact historical closing ranks first and gracefully degrade to a normalized rank-fit curve rather than returning empty gaps.',
      },
      {
        title: 'Keeping authenticated shortlists fast during open exploration',
        detail:
          'Separated unauthenticated discovery/filter browsing from JWT-protected shortlist persistence so students can explore immediately.',
      },
    ],
    results: [
      'Verified end-to-end discovery filters, side-by-side institution comparisons, JWT shortlist routes and closing-rank prediction backed by seeded development data (seed.js).',
    ],
  },
  banker: {
    layoutMode: 'interactive-ledger',
    summary:
      'Interactive operating systems teaching workbench combining Banker’s safety sequences, cycle-detecting Wait-For Graphs, CPU scheduling Gantt traces and page-replacement policy benchmarks.',
    scopeNote: {
      implemented:
        'Complete React + pure SVG simulator (src/App.jsx) running exact Banker safety vector checks, Wait-For cycles, CPU scheduling and page-replacement traces client-side.',
      illustrative:
        'Same deterministic reduction kernel powers the interactive Resource Safety experiment directly on the portfolio homepage (#experiments).',
    },
    problem:
      'Resource allocation deadlocks, unsafe vs safe states and page-replacement thrashing remain unintuitive unless learners can perturb Available/Need matrices and step reversibly through allocations.',
    contribution:
      'Built the React + pure SVG simulator (src/App.jsx) computing full Banker’s safety sequences alongside interactive Work vectors, directed Wait-For cycle detection graphs, CPU scheduler Gantt diagrams, guided distributed trace steps and FIFO/LRU/Optimal/Clock comparisons.',
    metrics: [
      { value: 'Safety trace', label: 'Need <= Work snapshots' },
      { value: 'Wait-For Graph', label: 'Cyclic deadlock visual' },
      { value: '4 policies', label: 'FIFO, LRU, Optimal, Clock' },
      { value: 'CPU Gantt', label: 'Guided scheduling views' },
    ],
    architectureNote:
      'Deterministic state reducers evaluate process eligibility (Need <= Work), update released allocations step-by-step and flag unsafe sequences when no runnable process remains.',
    architectureStages: [
      {
        label: 'Matrix inputs',
        detail:
          'Configures Available vectors, Allocation rows and Remaining Need per process.',
      },
      {
        label: 'Safety solver',
        detail:
          'Evaluates runnable processes sequentially while updating cumulative Work vector.',
      },
      {
        label: 'Wait-For Graph',
        detail:
          'Draws resource dependency edges and highlights cycles causing deadlock.',
      },
      {
        label: 'Memory & CPU labs',
        detail:
          'Compares 4 page-replacement policies and renders CPU scheduling Gantt charts.',
      },
    ],
    deepDive: {
      eyebrow: 'ALGORITHMIC INVARIANTS & OS SIMULATION SUITE',
      title: 'Deterministic safety evaluation and deadlock cycle detection',
      intro:
        'Every transition enforces Need = Max − Allocation and guarantees finite convergence across P0–P4 within at most 5 scans.',
      rows: [
        {
          aspect: 'Banker Safety Kernel',
          implementation:
            'Evaluates Need[i] <= Work componentwise, returning P1 -> P3 -> P0 -> P2 -> P4 from [3, 3, 2]',
          verification: 'Verified live in src/App.jsx#L109-L136 and #experiments tab',
        },
        {
          aspect: 'Unsafe Equilibrium Contrast',
          implementation:
            'Perturbing initial pool to [0, 1, 0] satisfies zero Need rows and terminates immediately',
          verification: 'Tested across Safe & No Safe Sequence cases in Playwright',
        },
        {
          aspect: 'Companion Scheduling & Memory Modules',
          implementation:
            'CPU Gantt charts, FIFO/LRU/Optimal/Clock frame comparators & Wait-For Graph SVG',
          verification: 'Notice D3 declared in package.json while rendered in native SVG',
        },
      ],
    },
    challenges: [
      {
        title: 'Making algorithm traces rewindable without mutation bugs',
        detail:
          'Recorded immutable per-step Work and release snapshots so users can step forward/backward cleanly or trigger the 0 · 1 · 0 unsafe state immediately.',
      },
      {
        title: 'Lightweight cycle visualization without heavy graph dependencies',
        detail:
          'Rendered responsive vector Wait-For dependency arcs and Gantt bars directly in native React SVG.',
      },
    ],
    results: [
      'Delivered complete interactive safety checking, cycle inspection and 4-policy page-replacement comparison logic reused seamlessly in the live Portfolio experiments section.',
    ],
  },
}
