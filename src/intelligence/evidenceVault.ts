import { aslSrc, awsSrc, civicSrc, legacy, mortgageSrc, owner, projects } from '../data/projects'

export type EvidenceCategory =
  | 'All'
  | 'Repositories'
  | 'Source code'
  | 'Model evaluations'
  | 'Architecture'
  | 'Credentials & academic'
  | 'Engineering reports'

export type EvidenceEntry = {
  id: string
  title: string
  subject: string
  category: Exclude<EvidenceCategory, 'All'>
  provenance: string
  summary: string
  href: string
  external?: boolean
  caseSlug?: string
  routePath?: string
}

export type MetricProofLink = {
  metric: string
  claim: string
  projectTitle: string
  sourceLabel: string
  href: string
  external?: boolean
  routePath?: string
}

export const evidenceCategories: readonly EvidenceCategory[] = [
  'All',
  'Repositories',
  'Source code',
  'Model evaluations',
  'Architecture',
  'Credentials & academic',
  'Engineering reports',
]

const collegeSrc =
  owner + '/CollegeFind/blob/55ae1687480fb6d67177cd695c8d5e9700e85529/'
const bankerSrc =
  owner +
  '/Deadlock-Prevention-Bankers_Algorithm-Toolkit/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/'

export const metricProofs: readonly MetricProofLink[] = [
  {
    metric: '83.80% Val Acc · 0.7453 Macro-F1',
    claim: '12,726 held-out complaint validation narratives across 8 classes',
    projectTitle: 'CivicResolve AI',
    sourceLabel: 'MODEL_CARD.md',
    href: civicSrc + 'docs/MODEL_CARD.md',
    external: true,
  },
  {
    metric: '0.9438 XGBoost · 0.9405 LightGBM',
    claim: 'Saved underwriting evaluation ROC AUC comparison artifact',
    projectTitle: 'Mortgage AI',
    sourceLabel: 'comparison_report.json',
    href: mortgageSrc + 'ml/models/comparison_report.json',
    external: true,
  },
  {
    metric: '21 XYZ Landmarks · 63 Features',
    claim: 'Wrist-relative normalization measured on repo frame Z683',
    projectTitle: 'ASL Gesture Studio',
    sourceLabel: 'normalizer.py',
    href: aslSrc + 'src/landmarks/normalizer.py',
    external: true,
  },
  {
    metric: '2-AZ VPC · 30s×2 Probes',
    claim: 'Terraform ALB health interval & two-subnet availability zones',
    projectTitle: 'Three-tier AWS',
    sourceLabel: 'terraform/alb.tf',
    href: awsSrc + 'terraform/alb.tf',
    external: true,
  },
  {
    metric: '8.47 CGPA · 250+ DSA',
    claim: 'Third-year B.Tech CSE standing & problem-solving résumé record',
    projectTitle: 'Engineering Journey',
    sourceLabel: 'Public Résumé PDF',
    href: '/assets/Gaurav.pdf',
    external: true,
  },
  {
    metric: '0 Axe Auto · WebGL + 2D Fallback',
    claim: 'Throttled mobile LCP, Cross-Browser Playwright & Vite static pipeline',
    projectTitle: 'Portfolio V4 System',
    sourceLabel: 'Behind the Engineering',
    href: '/behind-the-engineering',
    routePath: '/behind-the-engineering',
  },
]

export const evidenceItems: readonly EvidenceEntry[] = [
  {
    id: 'be-report',
    title: 'Behind the Engineering · Portfolio Architecture Case Study',
    subject: 'Portfolio V4 (Living Intelligence System)',
    category: 'Engineering reports',
    provenance: 'Live portfolio engineering report & git history comparison',
    summary:
      'Documents React/Vite WebGL rendering, lazy loading, solved layout/z-index defects, dated browser benchmarks, and honest AI-assisted tooling scope.',
    href: '/behind-the-engineering',
    routePath: '/behind-the-engineering',
  },
  {
    id: 'civic-model-card',
    title: 'TF-IDF & Logistic Regression Model Card',
    subject: 'CivicResolve AI',
    category: 'Model evaluations',
    provenance: 'Pinned commit 0a8a1dc5 · docs/MODEL_CARD.md',
    summary:
      'Reports 83.80% validation accuracy and 0.7453 macro-F1 over 12,726 financial complaint narratives across 8 categories.',
    href: civicSrc + 'docs/MODEL_CARD.md',
    external: true,
    caseSlug: 'civicresolve-ai',
  },
  {
    id: 'civic-grievance-service',
    title: 'GrievanceService.java · Transactional Locking',
    subject: 'CivicResolve AI',
    category: 'Source code',
    provenance: 'Pinned commit 0a8a1dc5 · Spring Boot service',
    summary:
      'Calls FastAPI /predict, persists complaint and AuditEvent atomically, and enforces JPA @Version concurrency checks.',
    href:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
    external: true,
    caseSlug: 'civicresolve-ai',
  },
  {
    id: 'civic-security-config',
    title: 'SecurityConfig.java & GlobalExceptionHandler.java',
    subject: 'CivicResolve AI',
    category: 'Source code',
    provenance: 'Pinned commit 0a8a1dc5 · Spring Security & HTTP 409 handler',
    summary:
      'Enforces reviewer role protection, BCrypt credential hashing, and HTTP 409 Conflict serialization for stale case versions.',
    href:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/config/SecurityConfig.java',
    external: true,
    caseSlug: 'civicresolve-ai',
  },
  {
    id: 'mortgage-comparison',
    title: 'XGBoost vs LightGBM Evaluation Report',
    subject: 'Mortgage AI',
    category: 'Model evaluations',
    provenance: 'Pinned commit 4f150d52 · comparison_report.json',
    summary:
      'Benchmark comparison documenting 0.9438 ROC AUC (XGBoost) and 0.9405 ROC AUC (LightGBM) alongside logistic baseline.',
    href: mortgageSrc + 'ml/models/comparison_report.json',
    external: true,
    caseSlug: 'mortgage-ai',
  },
  {
    id: 'mortgage-fairness',
    title: 'fairness.py, api.py & monte_carlo.py',
    subject: 'Mortgage AI',
    category: 'Source code',
    provenance: 'Pinned commit 4f150d52 · FastAPI risk backend',
    summary:
      'Deterministic policy gate separated from ML risk adjustment, Fairlearn cohort parity check, SHAP explanations, and 10,000-trial shock engine.',
    href: mortgageSrc + 'risk/fairness.py',
    external: true,
    caseSlug: 'mortgage-ai',
  },
  {
    id: 'mortgage-original-svg',
    title: 'Historical Mortgage Architecture Drawing',
    subject: 'Mortgage AI',
    category: 'Architecture',
    provenance: 'Archived design diagram · 04593a4 (with live implementation diff)',
    summary:
      'Original design sketch proposing Redis cache alongside FastAPI scoring, annotated explicitly against verified repo code.',
    href: '/architecture/mortgage-original.svg',
    external: true,
    caseSlug: 'mortgage-ai',
  },
  {
    id: 'asl-landmarks',
    title: 'Measured 21-Point Landmark Sample (detected_Z_Z683.jpg)',
    subject: 'ASL Gesture Studio',
    category: 'Model evaluations',
    provenance: 'Pinned commit ae8f2d4e · hand_landmarker.task output',
    summary:
      'Source hand sample measured into 21 XYZ coordinates and flattened into 63 wrist-normalized features by normalizer.py.',
    href: aslSrc + 'reports/pilot_examples/detected_Z_Z683.jpg',
    external: true,
    caseSlug: 'asl-gesture-studio',
  },
  {
    id: 'asl-recognition',
    title: 'recognition_service.py & normalizer.py',
    subject: 'ASL Gesture Studio',
    category: 'Source code',
    provenance: 'Pinned commit ae8f2d4e · PyTorch + MediaPipe worker',
    summary:
      'PyTorch static sign classification paired with trajectory state handling for J/Z and WebSocket streaming.',
    href: aslSrc + 'src/api/recognition_service.py',
    external: true,
    caseSlug: 'asl-gesture-studio',
  },
  {
    id: 'aws-terraform',
    title: 'Terraform Dual-AZ VPC, ALB & RDS Manifests',
    subject: 'Three-tier AWS',
    category: 'Architecture',
    provenance: 'Pinned commit 42d89682 · terraform/*.tf & ansible/site.yml',
    summary:
      'Declares public ALB/Bastion subnets, private Nginx EC2 instances across 2 AZs, NAT gateways, and private RDS MySQL subnet groups.',
    href: awsSrc + 'terraform/alb.tf',
    external: true,
    caseSlug: 'three-tier-aws',
  },
  {
    id: 'aws-original-svg',
    title: 'Historical AWS 3-Tier VPC Diagram',
    subject: 'Three-tier AWS',
    category: 'Architecture',
    provenance: 'Archived SVG · 04593a4 (compared against Terraform defaults)',
    summary:
      'Shows separate DB subnets and Multi-AZ standby, documented cleanly against single-AZ default and Multi-AZ variable toggle.',
    href: '/architecture/aws-original.svg',
    external: true,
    caseSlug: 'three-tier-aws',
  },
  {
    id: 'college-controller',
    title: 'collegeController.js & Development Seed Data',
    subject: 'CollegeFind',
    category: 'Source code',
    provenance: 'Pinned commit 55ae1687 · Express controller & seed',
    summary:
      'Implements branch/exam cutoff matching, deterministic rank-fit fallback when cutoffs are absent, and JWT shortlists.',
    href: collegeSrc + 'backend/src/controllers/collegeController.js',
    external: true,
    caseSlug: 'collegefind',
  },
  {
    id: 'banker-source',
    title: 'Deadlock Toolkit Safety Trace (App.jsx#L109-L136)',
    subject: 'Deadlock Toolkit',
    category: 'Source code',
    provenance: 'Pinned commit b67e48f3 · React + Native SVG simulator',
    summary:
      'Computes Need[i] <= Work ordering, Wait-For cycles, CPU Gantt charts, and FIFO/LRU/Optimal/Clock policies.',
    href: bankerSrc + 'src/App.jsx#L109-L136',
    external: true,
    caseSlug: 'deadlock-toolkit',
  },
  ...projects.map((p) => ({
    id: 'repo-' + p.id,
    title: `${p.title} · Source Code Repository`,
    subject: p.title,
    category: 'Repositories' as const,
    provenance: 'GitHub public repository · @Gaurav-Ojha65',
    summary: p.description,
    href: p.repo,
    external: true,
    caseSlug: p.slug,
  })),
  {
    id: 'cert-oracle',
    title: 'Oracle Agentic AI Certified Foundations Associate',
    subject: 'Credentials & AI Foundations',
    category: 'Credentials & academic',
    provenance: 'Redacted certificate PDF · 13 September 2026',
    summary:
      'Verified completion of Oracle University Agentic AI Foundations curriculum (personal identifiers redacted for web publishing).',
    href: '/certs/oracle-agentic-ai.pdf',
    external: true,
  },
  {
    id: 'cert-cipher-devops',
    title: 'CipherSchools DevOps to Cloud Engineer',
    subject: 'Cloud & DevOps Training',
    category: 'Credentials & academic',
    provenance: 'Redacted PDF + public issuer verification ID · August 2026',
    summary:
      'DevOps training supporting Terraform, Ansible, Linux networking, and AWS dual-AZ builds.',
    href: 'https://cipherschools.com/certificate/preview?id=6a79e5d6b520d6e01cee2d21',
    external: true,
  },
  {
    id: 'cert-java-examly',
    title: 'Programming in Java (iamNeo / LPU)',
    subject: 'Java & Object-Oriented Engineering',
    category: 'Credentials & academic',
    provenance: 'Redacted PDF + Examly public verification URL · 21 May 2026',
    summary:
      'Formal Java coursework foundation underlying Spring Boot backend services in CivicResolve AI.',
    href: 'https://lpucolab438.examly.io/certificate/U2FsdGVkX188cpJ4lLFD5s7AsqbyaRRQIJL7DrVuEOA%3D',
    external: true,
  },
  {
    id: 'record-wns',
    title: 'WNS Care Foundation · CyberSmart Volunteering',
    subject: 'Community Digital Safety',
    category: 'Credentials & academic',
    provenance: 'Public archived portfolio entry (04593a4#L897-L898)',
    summary:
      'Volunteer instructor teaching school students online privacy and digital safety (third-party details excluded for privacy).',
    href: legacy + '#L897-L898',
    external: true,
  },
]
