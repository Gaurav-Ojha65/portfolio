import { owner, civicSrc, mortgageSrc, aslSrc, awsSrc } from '../data/projects'
import type { SystemId } from '../data/architecture'

export type StackProfileId = 'overview' | SystemId

export type HardwareModuleSpec = {
  id: string
  label: string
  role: string
  spec: string
}

export type StackLayer = {
  code: string
  tag: string
  title: string
  summary: string
  metrics: readonly string[]
  tools: readonly string[]
  responsibility: string
  evidenceLabel: string
  evidenceHref: string
  modules: readonly HardwareModuleSpec[]
}

export type LayerOverride = {
  summary: string
  responsibility: string
  metrics: readonly string[]
  tools: readonly string[]
  evidenceLabel: string
  evidenceHref: string
  notApplicable?: string
  modules: readonly HardwareModuleSpec[]
}

export type TraceStep = {
  layerIndex: 0 | 1 | 2 | 3
  entryLabel: string
  summary: string
}

export type StackProfile = {
  id: StackProfileId
  label: string
  subtitle: string
  traceSteps: readonly [TraceStep, TraceStep, TraceStep, TraceStep]
  layerOverrides: Partial<Record<0 | 1 | 2 | 3, LayerOverride>>
}

export const stackLayers: readonly StackLayer[] = [
  {
    code: '01',
    tag: 'STRATUM 01 · INTELLIGENCE SILICON',
    title: 'The models.',
    summary:
      'Predictive pipelines, fairness checks, and real-time landmark inference backed by held-out evaluation splits.',
    metrics: [
      '0.9438 XGBoost AUC',
      '83.80% Civic Val Acc',
      '21 XYZ Landmarks',
    ],
    tools: [
      'PyTorch',
      'MediaPipe',
      'XGBoost',
      'LightGBM',
      'scikit-learn',
      'SHAP',
      'Fairlearn',
    ],
    responsibility:
      'Transforms unstructured narratives, underwriting applications, and live hand landmarks into calibrated scores, attributions, and tensors.',
    evidenceLabel: 'CivicResolve MODEL_CARD.md',
    evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
    modules: [
      {
        id: 'die-nlp',
        label: 'NLP & Risk Compute Dies',
        role: 'Scores text grievances (TF-IDF) and tabular underwriting (XGBoost / LightGBM).',
        spec: 'Dual compute chiplets · copper RDL',
      },
      {
        id: 'die-vision',
        label: 'Vision & Explainability Blocks',
        role: 'Normalizes 21×3 hand coordinates and derives per-feature SHAP + Fairlearn parity diagnostics.',
        spec: '63-float tensor array',
      },
    ],
  },
  {
    code: '02',
    tag: 'STRATUM 02 · APPLICATION ENGINE',
    title: 'The engine.',
    summary:
      'Spring Boot and FastAPI service modules with optimistic version locking, BCrypt authentication, and WebSocket inference streams.',
    metrics: ['HTTP 409 Locking', 'Policy Gate', 'WebSocket Stream'],
    tools: [
      'Spring Boot',
      'FastAPI',
      'Node.js',
      'Express.js',
      'REST APIs',
      'WebSockets',
    ],
    responsibility:
      'Enforces access roles, lending eligibility boundaries, stale-version conflict guards, and low-latency worker IPC.',
    evidenceLabel: 'GrievanceService (Spring Boot)',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
    modules: [
      {
        id: 'mod-spring',
        label: 'Transactional Service Module',
        role: 'Validates JWT/session roles and executes atomic state transitions with @Version checks.',
        spec: 'Machined controller block',
      },
      {
        id: 'mod-worker',
        label: 'FastAPI Worker & Socket Bridge',
        role: 'Hosts Python inference workers, OCR extraction pipelines, and stabilized WebSocket queues.',
        spec: 'IPC copper trace bridge',
      },
    ],
  },
  {
    code: '03',
    tag: 'STRATUM 03 · MEMORY & STATE',
    title: 'The memory.',
    summary:
      'Transactional relational schemas, Flyway migrations, 10,000-trial stress state, and sliding temporal frame buffers depending on the system.',
    metrics: ['Flyway Schema', 'ACID Audit Log', '10k Risk Trials'],
    tools: ['PostgreSQL', 'MySQL', 'SQLite', 'Supabase', 'Flyway', 'Pandas'],
    responsibility:
      'Matches persistence semantics to workload — ACID relational logs where audit history matters, lightweight memory buffers for real-time video.',
    evidenceLabel: 'Database Subnet Group (RDS)',
    evidenceHref: awsSrc + 'terraform/rds.tf',
    modules: [
      {
        id: 'bank-db',
        label: 'Structured DB & Schema Banks',
        role: 'Stores Flyway-migrated tables, RDS MySQL subnets, and JPA versioned grievance ledgers.',
        spec: 'Stacked HBM-style array',
      },
      {
        id: 'bank-buf',
        label: 'Simulation & Frame Buffers',
        role: 'Runs 10k stochastic Monte Carlo shock arrays and ephemeral 63-float ASL motion windows.',
        spec: 'Fast volatile cache rail',
      },
    ],
  },
  {
    code: '04',
    tag: 'STRATUM 04 · BEDROCK CHASSIS',
    title: 'The bedrock.',
    summary:
      'Two-zone AWS networking provisioned in Terraform and configured via Ansible alongside containerized Docker and CI runtimes.',
    metrics: ['2-AZ VPC', 'Terraform IaC', 'Docker + CI'],
    tools: [
      'AWS',
      'Terraform',
      'Ansible',
      'Docker',
      'Nginx',
      'GitHub Actions',
    ],
    responsibility:
      'Isolates public load balancers and bastions from private application and database subnets while automating reproducible builds.',
    evidenceLabel: 'Terraform ALB & Network IaC',
    evidenceHref: awsSrc + 'terraform/alb.tf',
    modules: [
      {
        id: 'chassis-dmz',
        label: 'Public Ingress & Security Rail',
        role: 'Routes HTTP/HTTPS traffic through ALB or reverse proxy across explicit security boundaries.',
        spec: 'Anodized front heat spreader',
      },
      {
        id: 'chassis-zones',
        label: 'Dual-AZ & Container Plane',
        role: 'Separates Zone A / Zone B private compute subnets, NAT gateways, and multi-container networks.',
        spec: 'Structural copper plane',
      },
    ],
  },
]

export const stackProfiles: readonly StackProfile[] = [
  {
    id: 'overview',
    label: 'All systems',
    subtitle: 'Unified 4-stratum computational metaphor across six projects',
    traceSteps: [
      {
        layerIndex: 3,
        entryLabel: '04 Bedrock · Public Ingress',
        summary:
          'Step 1/4 (Stratum 04): Client traffic crosses public ALB / Nginx perimeter into isolated runtime networks.',
      },
      {
        layerIndex: 1,
        entryLabel: '02 Engine · API Validation',
        summary:
          'Step 2/4 (Stratum 02): Spring Boot or FastAPI validates auth roles, schemas, and policy gates.',
      },
      {
        layerIndex: 0,
        entryLabel: '01 Models · Compute Dies',
        summary:
          'Step 3/4 (Stratum 01): Dedicated ML / vision dies return scores, categories, or normalized hand tokens.',
      },
      {
        layerIndex: 2,
        entryLabel: '03 Memory · State Commit',
        summary:
          'Step 4/4 (Stratum 03): Storage banks commit transactional audit logs or update the active stream buffer.',
      },
    ],
    layerOverrides: {},
  },
  {
    id: 'civic',
    label: 'CivicResolve AI',
    subtitle: 'Spring Boot + FastAPI NLP + PostgreSQL Optimistic Locking',
    traceSteps: [
      {
        layerIndex: 3,
        entryLabel: '04 Bedrock · Nginx / Docker',
        summary:
          'Step 1/4 (Stratum 04): Citizen submission enters through Docker Compose Nginx gateway to the API network.',
      },
      {
        layerIndex: 1,
        entryLabel: '02 Engine · Spring Boot',
        summary:
          'Step 2/4 (Stratum 02): Spring Boot validates intake payload & security context before requesting ML triage.',
      },
      {
        layerIndex: 0,
        entryLabel: '01 Models · FastAPI TF-IDF',
        summary:
          'Step 3/4 (Stratum 01): FastAPI classifier scores 8 financial complaint categories (83.80% val accuracy).',
      },
      {
        layerIndex: 2,
        entryLabel: '03 Memory · PostgreSQL',
        summary:
          'Step 4/4 (Stratum 03): GrievanceService persists grievance, prediction, JPA @Version lock, and AuditEvent.',
      },
    ],
    layerOverrides: {
      0: {
        summary:
          'TF-IDF + Logistic Regression trained on 12,726 held-out complaint splits across 8 financial product categories.',
        responsibility:
          'FastAPI predicts the suggested complaint category synchronously without bypassing human reviewer control.',
        metrics: ['83.80% Val Accuracy', '0.7453 Macro-F1', '8 Categories'],
        tools: ['Python', 'scikit-learn', 'TF-IDF', 'Logistic Regression'],
        evidenceLabel: 'CivicResolve MODEL_CARD.md',
        evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
        modules: [
          {
            id: 'die-tfidf',
            label: 'TF-IDF Vectorizer Die',
            role: 'Transforms free-text citizen narratives into weighted unigram/bigram sparse features.',
            spec: 'Text feature extractor',
          },
          {
            id: 'die-logreg',
            label: 'Linear Classifier Chiplet',
            role: 'Outputs 8-class calibrated probabilities with 83.80% validation accuracy & 0.7453 Macro-F1.',
            spec: '12,726 held-out splits',
          },
        ],
      },
      1: {
        summary:
          'Spring Boot coordinates complaint triage, BCrypt reviewer auth, and HTTP 409 conflict rejection via GlobalExceptionHandler.',
        responsibility:
          'Rejects stale edits during concurrent review so reviewers never silently overwrite newer case decisions.',
        metrics: ['HTTP 409 Lock Guard', 'Spring Security', 'FastAPI Bridge'],
        tools: ['Spring Boot', 'Spring Security', 'FastAPI', 'REST APIs'],
        evidenceLabel: 'GlobalExceptionHandler.java',
        evidenceHref:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/exception/GlobalExceptionHandler.java',
        modules: [
          {
            id: 'mod-spring',
            label: 'Spring Boot Triage Controller',
            role: 'Enforces RBAC routes and throws optimistic conflict (HTTP 409) when versions diverge.',
            spec: 'GlobalExceptionHandler.java',
          },
          {
            id: 'mod-worker',
            label: 'FastAPI Classifier Bridge',
            role: 'Proxies complaint text over internal HTTP to the Python NLP worker during intake.',
            spec: 'POST /predict bridge',
          },
        ],
      },
      2: {
        summary:
          'PostgreSQL commits grievances, predicted categories, JPA version counters, and append-only audit rows in one @Transactional block.',
        responsibility:
          'Flyway migrations version relational tables deterministically alongside every complaint write.',
        metrics: ['PostgreSQL Tx', 'Flyway Schema', 'JPA @Version Lock'],
        tools: ['PostgreSQL', 'Flyway', 'Spring Data JPA'],
        evidenceLabel: 'GrievanceService.java',
        evidenceHref:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
        modules: [
          {
            id: 'bank-pg',
            label: 'PostgreSQL Relational Core',
            role: 'Stores complaint records with optimistic JPA @Version locking counters.',
            spec: 'ACID transaction store',
          },
          {
            id: 'bank-audit',
            label: 'Flyway + Append Audit Log',
            role: 'Versions schema DDL and records every triage suggestion and status transition.',
            spec: 'Immutable history rows',
          },
        ],
      },
      3: {
        summary:
          'Containerized React, Spring Boot, FastAPI, and PostgreSQL runtime verified via Docker Compose and GitHub Actions CI.',
        responsibility:
          'Keeps browser client, JVM backend, Python NLP service, and relational database reproducibly wired.',
        metrics: ['Docker Compose', 'GitHub Actions', 'Nginx Proxy'],
        tools: ['Docker', 'GitHub Actions', 'Nginx'],
        evidenceLabel: 'CivicResolve Repository',
        evidenceHref: owner + '/CivicResolveAI',
        modules: [
          {
            id: 'chassis-nginx',
            label: 'Nginx Reverse Proxy',
            role: 'Terminates browser HTTP routes and dispatches API requests cleanly to backend services.',
            spec: 'Edge routing plane',
          },
          {
            id: 'chassis-compose',
            label: 'Docker Compose Network',
            role: 'Connects Spring Boot, FastAPI, and PostgreSQL containers over isolated service DNS.',
            spec: 'CI-verified topology',
          },
        ],
      },
    },
  },
  {
    id: 'mortgage',
    label: 'Mortgage AI',
    subtitle: 'XGBoost vs LightGBM + SHAP + 10k Monte Carlo Stress Scenarios',
    traceSteps: [
      {
        layerIndex: 1,
        entryLabel: '02 Engine · Policy & OCR Gate',
        summary:
          'Step 1/4 (Stratum 02): FastAPI extracts PDF/OCR income fields and enforces deterministic lending rules first.',
      },
      {
        layerIndex: 0,
        entryLabel: '01 Models · Ensemble & SHAP',
        summary:
          'Step 2/4 (Stratum 01): Eligible loans enter XGBoost (0.9438 AUC) + LightGBM + SHAP + Fairlearn audit.',
      },
      {
        layerIndex: 2,
        entryLabel: '03 Memory · 10k Stress Runs',
        summary:
          'Step 3/4 (Stratum 03): Backend computes 10,000 Monte Carlo rate/income shocks and persists benchmark JSON.',
      },
      {
        layerIndex: 3,
        entryLabel: '04 Bedrock · Vercel & Metrics',
        summary:
          'Step 4/4 (Stratum 04): Containerized runtime updates Prometheus scrape metrics and returns explainer UI.',
      },
    ],
    layerOverrides: {
      0: {
        summary:
          'Gradient-boosted classifiers (0.9438 XGBoost vs 0.9405 LightGBM ROC AUC) paired with SHAP attributions and Fairlearn parity checks.',
        responsibility:
          'Quantifies default risk on eligible borrowers and explains every contributing feature honestly.',
        metrics: ['0.9438 XGBoost AUC', '0.9405 LightGBM', 'SHAP + Fairlearn'],
        tools: ['XGBoost', 'LightGBM', 'SHAP', 'Fairlearn', 'scikit-learn'],
        evidenceLabel: 'comparison_report.json',
        evidenceHref: mortgageSrc + 'ml/models/comparison_report.json',
        modules: [
          {
            id: 'die-xgb',
            label: 'XGBoost & LightGBM Dies',
            role: 'Benchmarked gradient-boosted ensembles (0.9438 XGBoost vs 0.9405 LightGBM ROC AUC).',
            spec: 'ml/models/comparison_report.json',
          },
          {
            id: 'die-shap',
            label: 'SHAP + Fairlearn Coprocessor',
            role: 'Generates feature-level risk factors and group fairness disparity audits.',
            spec: 'Explainability + parity',
          },
        ],
      },
      1: {
        summary:
          'FastAPI applies hard lending eligibility rules, PDF/OCR document intake, and synchronous risk-scoring endpoints.',
        responsibility:
          'Blocks ineligible borrowers via hard policy rules before probabilistic ML risk adjustments run.',
        metrics: ['Policy Rule Gate', 'PDF / OCR Intake', 'FastAPI Scoring'],
        tools: ['FastAPI', 'REST APIs', 'OCR Extraction', 'React'],
        evidenceLabel: 'backend/api.py',
        evidenceHref: mortgageSrc + 'backend/api.py',
        modules: [
          {
            id: 'mod-gate',
            label: 'Deterministic Policy Gate',
            role: 'Evaluates DTI, credit floor, and LTV caps before calling ML scoring.',
            spec: 'Hard underwriting rules',
          },
          {
            id: 'mod-ocr',
            label: 'PDF / OCR + Scorer Worker',
            role: 'Parses uploaded income documents and invokes risk + shock endpoints.',
            spec: 'backend/api.py',
          },
        ],
      },
      2: {
        summary:
          'Stores structured underwriting comparison metrics alongside 10,000 Monte Carlo interest-rate and income shock paths.',
        responsibility:
          'Runs vectorized stochastic stress simulations without implying heavy transactional microservice queues.',
        metrics: ['10k Monte Carlo Runs', 'SQLite / Postgres', 'Comparison JSON'],
        tools: ['SQLite', 'PostgreSQL', 'Pandas', 'NumPy'],
        evidenceLabel: 'backend/monte_carlo.py',
        evidenceHref: mortgageSrc + 'backend/monte_carlo.py',
        modules: [
          {
            id: 'bank-mc',
            label: 'Monte Carlo Shock Bank',
            role: 'Simulates 10,000 household repayment paths under rate and income shocks.',
            spec: 'backend/monte_carlo.py',
          },
          {
            id: 'bank-sql',
            label: 'SQLite / Postgres Audit Store',
            role: 'Persists underwriting comparison outputs and benchmark JSON artifacts.',
            spec: 'Evaluation state store',
          },
        ],
      },
      3: {
        summary:
          'Containerized Python backend with Prometheus metrics and Grafana config backing the Vercel interactive frontend.',
        responsibility:
          'Provides deployable web delivery paired with container build and monitoring templates.',
        metrics: ['Vercel Web App', 'Docker Backend', 'Prometheus Config'],
        tools: ['Docker', 'GitHub Actions', 'Vercel'],
        evidenceLabel: 'monitoring/ configs',
        evidenceHref: owner + '/AI_Mortgage_Decision_System',
        modules: [
          {
            id: 'chassis-vercel',
            label: 'Vercel Frontend Host',
            role: 'Serves interactive underwriting explainability UI and live scenario charts.',
            spec: 'Deployed web client',
          },
          {
            id: 'chassis-obs',
            label: 'Docker + Prometheus Stack',
            role: 'Packages FastAPI worker alongside Prometheus scrape & Grafana dashboard files.',
            spec: 'Containerized observability',
          },
        ],
      },
    },
  },
  {
    id: 'asl',
    label: 'ASL Gesture Studio',
    subtitle: 'MediaPipe 21 XYZ Landmarks + PyTorch + WebSocket Stream + Web Speech',
    traceSteps: [
      {
        layerIndex: 3,
        entryLabel: '04 Bedrock · Browser Webcam UI',
        summary:
          'Step 1/4 (Stratum 04): Browser canvas captures live hand frames from the Vercel-hosted React client.',
      },
      {
        layerIndex: 0,
        entryLabel: '01 Models · 21 XYZ + PyTorch',
        summary:
          'Step 2/4 (Stratum 01): MediaPipe extracts 21 XYZ joints normalized to 63 floats for PyTorch classification.',
      },
      {
        layerIndex: 1,
        entryLabel: '02 Engine · WebSocket Gate',
        summary:
          'Step 3/4 (Stratum 02): FastAPI WebSocket stream stabilizes static letters and dynamic J/Z trajectories.',
      },
      {
        layerIndex: 2,
        entryLabel: '03 Memory · Frame Window & Speech',
        summary:
          'Step 4/4 (Stratum 03): Volatile sliding frame buffer commits the letter to client Web Speech output (no SQL DB).',
      },
    ],
    layerOverrides: {
      0: {
        summary:
          'MediaPipe extracts 21 3D hand landmarks normalized into 63 wrist-centered coordinates for PyTorch static and motion classification.',
        responsibility:
          'Removes camera distance and origin variance before predicting static letters and J/Z motion signs.',
        metrics: ['21 XYZ Landmarks', '63 Normalized Floats', 'PyTorch Classifier'],
        tools: ['PyTorch', 'MediaPipe', 'OpenCV', 'NumPy'],
        evidenceLabel: 'landmark normalizer.py',
        evidenceHref: aslSrc + 'src/landmarks/normalizer.py',
        modules: [
          {
            id: 'die-mp',
            label: 'MediaPipe 21-Joint Die',
            role: 'Extracts 21 3D anatomical coordinates and normalizes to wrist origin & palm scale.',
            spec: 'normalizer.py · 63 floats',
          },
          {
            id: 'die-torch',
            label: 'PyTorch Sign & Motion Core',
            role: 'Classifies static letters plus temporal hand motion sequences for J and Z.',
            spec: 'Real-time classifier',
          },
        ],
      },
      1: {
        summary:
          'FastAPI WebSocket server smooths transient hand tremor frames before emitting committed characters to the browser.',
        responsibility:
          'Debounces rapid landmark noise so accidental intermediate shapes do not pollute transcripts.',
        metrics: ['WebSocket Stream', 'Temporal J/Z Gate', 'FastAPI Worker'],
        tools: ['FastAPI', 'WebSockets', 'React', 'TypeScript'],
        evidenceLabel: 'recognition_service.py',
        evidenceHref: aslSrc + 'src/api/recognition_service.py',
        modules: [
          {
            id: 'mod-ws',
            label: 'WebSocket Stream Engine',
            role: 'Maintains persistent bidirectional frame streaming between browser and FastAPI.',
            spec: 'recognition_service.py',
          },
          {
            id: 'mod-jz',
            label: 'Temporal Debounce Filter',
            role: 'Confirms hold/motion thresholds prior to emitting committed letters.',
            spec: 'Jitter-free commit gate',
          },
        ],
      },
      2: {
        summary:
          'Volatile in-memory sliding frame window and client transcript buffer — no relational database required.',
        responsibility:
          'Keeps state ephemeral and low-latency using rolling NumPy windows and browser speech synthesis queues.',
        metrics: ['No Relational DB', 'Sliding Frame Buffer', 'Browser Speech API'],
        tools: ['NumPy Ring Buffer', 'Client Session State', 'Web Speech API'],
        evidenceLabel: 'landmarkRenderer.ts',
        evidenceHref: aslSrc + 'frontend/src/utils/landmarkRenderer.ts',
        notApplicable:
          'Ephemeral stream buffers only — does not use a server relational database.',
        modules: [
          {
            id: 'bank-ring',
            label: 'Volatile Frame Window',
            role: 'Holds recent 63-float landmark vectors for dynamic J/Z gesture recognition.',
            spec: 'No SQL database',
          },
          {
            id: 'bank-speech',
            label: 'Browser Transcript Queue',
            role: 'Appends recognized letters locally and drives client Web Speech utterance.',
            spec: 'landmarkRenderer.ts',
          },
        ],
      },
      3: {
        summary:
          'Static Vercel React frontend rendering 3D skeleton landmarks on Canvas 2D and communicating with Python FastAPI.',
        responsibility:
          'Delivers responsive browser interaction and webcam/voice access cleanly.',
        metrics: ['Vercel Frontend', 'Python Inference', 'Canvas Rendering'],
        tools: ['Vercel', 'Python', 'React'],
        evidenceLabel: 'ASL Repository',
        evidenceHref: owner + '/ASL-Gesture-Recognition',
        modules: [
          {
            id: 'chassis-ui',
            label: 'Vercel React + Canvas UI',
            role: 'Renders live 21-point hand skeleton overlays and controls.',
            spec: 'Browser delivery layer',
          },
          {
            id: 'chassis-api',
            label: 'Python Recognition Worker',
            role: 'Handles WebSocket tensor inference decoupled from static UI hosting.',
            spec: 'FastAPI inference host',
          },
        ],
      },
    },
  },
  {
    id: 'aws',
    label: 'Three-tier AWS',
    subtitle: 'Terraform 2-AZ VPC + Public ALB / Bastion + Private EC2 Nginx + RDS MySQL',
    traceSteps: [
      {
        layerIndex: 3,
        entryLabel: '04 Bedrock · Public ALB Ingress',
        summary:
          'Step 1/4 (Stratum 04): Client traffic arrives at the public Application Load Balancer spanning Zone A & Zone B.',
      },
      {
        layerIndex: 0,
        entryLabel: '01 Routing Control · ALB Probes',
        summary:
          'Step 2/4 (Stratum 01): No ML models — 30s deterministic ALB health probes evaluate healthy private EC2 targets.',
      },
      {
        layerIndex: 1,
        entryLabel: '02 Engine · Private Nginx EC2',
        summary:
          'Step 3/4 (Stratum 02): Private EC2 instances running Ansible-provisioned Nginx serve HTTP behind ALB security groups.',
      },
      {
        layerIndex: 2,
        entryLabel: '03 Memory · Private RDS MySQL',
        summary:
          'Step 4/4 (Stratum 03): Nginx tier queries Private RDS MySQL inside a two-zone isolated DB subnet group.',
      },
    ],
    layerOverrides: {
      0: {
        summary:
          'No ML inference in this infrastructure stack — automated ALB target health probes (30s interval, 2-check threshold) govern routing.',
        responsibility:
          'Evaluates instance readiness deterministically rather than probabilistic ML scoring.',
        metrics: ['Not Applicable (Non-ML)', '30s Health Probes', '2-Check Threshold'],
        tools: ['ALB Health Checks', 'Target Groups', 'Routing Rules'],
        evidenceLabel: 'terraform/alb.tf',
        evidenceHref: awsSrc + 'terraform/alb.tf',
        notApplicable:
          'Pure cloud infrastructure project — contains no machine learning layer (shown: ALB probe logic).',
        modules: [
          {
            id: 'die-probe',
            label: 'ALB Probe Evaluator (Non-ML)',
            role: 'Polls EC2 targets every 30s and drains failing AZ instances after 2 failed checks.',
            spec: 'terraform/alb.tf',
          },
          {
            id: 'die-sg',
            label: 'Security Group Filter Chain',
            role: 'Permits HTTP ingress from internet only at ALB while blocking direct EC2/RDS exposure.',
            spec: 'Zero public DB IP',
          },
        ],
      },
      1: {
        summary:
          'Two private EC2 instances running Nginx configured idempotently via Ansible over an SSH Bastion jump host.',
        responsibility:
          'Processes load-balanced application traffic while remaining unreachable from public internet IPs.',
        metrics: ['Private Nginx EC2', 'Ansible Playbook', 'Bastion SSH Jump'],
        tools: ['Nginx', 'Ansible', 'Linux'],
        evidenceLabel: 'ansible/site.yml',
        evidenceHref: awsSrc + 'ansible/site.yml',
        modules: [
          {
            id: 'mod-ec2',
            label: 'Zone A & Zone B EC2 Web Nodes',
            role: 'Twin private compute instances running Nginx across two Availability Zones.',
            spec: 'ansible/site.yml',
          },
          {
            id: 'mod-bastion',
            label: 'Bastion Configuration Jump',
            role: 'Channels Ansible SSH provisioning securely without exposing private web subnets.',
            spec: 'Admin jump control',
          },
        ],
      },
      2: {
        summary:
          'Private RDS MySQL instance hosted inside a dual-AZ DB subnet group with Multi-AZ standby option.',
        responsibility:
          'Stores structured relational data strictly inside isolated private database subnets.',
        metrics: ['Private RDS MySQL', '2-AZ DB Subnets', 'Multi-AZ Ready'],
        tools: ['MySQL', 'AWS RDS', 'Private Subnets'],
        evidenceLabel: 'terraform/rds.tf',
        evidenceHref: awsSrc + 'terraform/rds.tf',
        modules: [
          {
            id: 'bank-rds',
            label: 'RDS MySQL Private Subnet Group',
            role: 'Accepts port 3306 connections solely from the private EC2 security group.',
            spec: 'terraform/rds.tf',
          },
          {
            id: 'bank-azdb',
            label: 'Zone-B Standby Subnet Group',
            role: 'Provides multi-AZ subnet readiness across both Availability Zones.',
            spec: 'Isolated DB tier',
          },
        ],
      },
      3: {
        summary:
          'Dual-AZ AWS VPC defined in Terraform with public ALB/Bastion, private compute/DB subnets, and zone-local NAT gateways.',
        responsibility:
          'Enforces network isolation, high availability across two zones, and reproducible IaC.',
        metrics: ['Dual-AZ AWS VPC', 'Terraform IaC', 'Zone-Local NAT'],
        tools: ['AWS', 'Terraform', 'Ansible', 'Computer Networks'],
        evidenceLabel: 'terraform/variables.tf',
        evidenceHref: awsSrc + 'terraform/variables.tf',
        modules: [
          {
            id: 'chassis-za',
            label: 'Zone A Public + Private Subnets',
            role: 'Pairs public ALB/NAT A with isolated private EC2 & DB subnet A.',
            spec: 'Availability Zone A',
          },
          {
            id: 'chassis-zb',
            label: 'Zone B Public + Private Subnets',
            role: 'Pairs independent public ALB/NAT B with private EC2 & DB subnet B.',
            spec: 'Availability Zone B',
          },
        ],
      },
    },
  },
]
