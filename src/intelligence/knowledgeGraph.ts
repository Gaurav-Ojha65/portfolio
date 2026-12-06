import type { SystemId } from '../data/architecture'
import {
  aslSrc,
  awsSrc,
  civicSrc,
  mortgageSrc,
  owner,
} from '../data/projects'

export type DnaRelationKind =
  | 'powers'
  | 'persists_in'
  | 'implements'
  | 'deploys'
  | 'verifies'

export type DnaRelationship = {
  id: string
  source: string
  target: string
  kind: DnaRelationKind
  label: string
  concept: string
  explanation: string
  projectId: string
  projectTitle: string
  projectSlug: string
  systemId?: SystemId
  evidenceLabel: string
  evidenceHref: string
}

const collegeSrc =
  owner + '/CollegeFind/blob/55ae1687480fb6d67177cd695c8d5e9700e85529/'
const bankerSrc =
  owner +
  '/Deadlock-Prevention-Bankers_Algorithm-Toolkit/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/'

export const dnaRelationColors: Record<DnaRelationKind, string> = {
  powers: 'rgba(237, 191, 119, 0.78)',
  implements: 'rgba(124, 197, 224, 0.78)',
  persists_in: 'rgba(155, 224, 181, 0.78)',
  deploys: 'rgba(240, 158, 125, 0.78)',
  verifies: 'rgba(210, 180, 248, 0.78)',
}

export const dnaRelationships: readonly DnaRelationship[] = [
  {
    id: 'java-springboot',
    source: 'Java',
    target: 'Spring Boot',
    kind: 'powers',
    label: 'Backend REST orchestration',
    concept: 'Transactional Service Layer',
    explanation:
      'Java powers CivicResolve AI’s Spring Boot coordinator managing citizen submissions, security roles, and audit commits.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'GrievanceService.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
  },
  {
    id: 'springboot-security',
    source: 'Spring Boot',
    target: 'Spring Security',
    kind: 'verifies',
    label: 'RBAC & BCrypt reviewer protection',
    concept: 'Role-Based Access Control',
    explanation:
      'Spring Security enforces reviewer authorization boundaries and hashes stored credentials with BCrypt before triage mutations proceed.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'SecurityConfig.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/config/SecurityConfig.java',
  },
  {
    id: 'springboot-rest',
    source: 'Spring Boot',
    target: 'REST APIs',
    kind: 'implements',
    label: 'HTTP 409 optimistic concurrency API',
    concept: 'Optimistic Version Locking',
    explanation:
      'REST handlers expose versioned grievance updates and translate stale concurrent edits into HTTP 409 Conflict responses.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'GlobalExceptionHandler.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/exception/GlobalExceptionHandler.java',
  },
  {
    id: 'springboot-postgres',
    source: 'Spring Boot',
    target: 'PostgreSQL',
    kind: 'persists_in',
    label: 'Atomic grievance & audit commits',
    concept: 'ACID Persistence Boundary',
    explanation:
      'Commits the complaint entity, initial model suggestion, and immutable AuditEvent inside one @Transactional database boundary.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'GrievanceService.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
  },
  {
    id: 'postgres-flyway',
    source: 'PostgreSQL',
    target: 'Flyway',
    kind: 'implements',
    label: 'Versioned schema migrations',
    concept: 'Deterministic Schema Evolution',
    explanation:
      'Flyway tracks repeatable DDL versions across CivicResolve AI PostgreSQL deployments without manual table drift.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'GrievanceService.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
  },
  {
    id: 'python-fastapi',
    source: 'Python',
    target: 'FastAPI',
    kind: 'powers',
    label: 'Async ML & risk inference endpoints',
    concept: 'Decoupled Model Serving',
    explanation:
      'Python FastAPI services host NLP prediction (CivicResolve AI), underwriting risk inference (Mortgage AI), and WebSocket gesture recognition (ASL Studio).',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'backend/api.py',
    evidenceHref: mortgageSrc + 'backend/api.py',
  },
  {
    id: 'nlp-logreg',
    source: 'NLP',
    target: 'Logistic Regression',
    kind: 'implements',
    label: 'TF-IDF 8-class complaint triage',
    concept: 'Sparse Linear Classification',
    explanation:
      'TF-IDF n-grams paired with Logistic Regression score 8 financial product classes at 83.80% validation accuracy across 12,726 narratives.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'docs/MODEL_CARD.md',
    evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
  },
  {
    id: 'sklearn-logreg',
    source: 'scikit-learn',
    target: 'Logistic Regression',
    kind: 'powers',
    label: 'Reproducible validation benchmark',
    concept: 'Held-Out Evaluation Split',
    explanation:
      'scikit-learn vectorizers and linear classifiers power both CivicResolve AI triage and Mortgage AI baseline comparisons.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'docs/MODEL_CARD.md',
    evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
  },
  {
    id: 'python-xgboost',
    source: 'Python',
    target: 'XGBoost',
    kind: 'powers',
    label: 'Primary tabular risk ensemble',
    concept: 'Gradient-Boosted Decision Trees',
    explanation:
      'XGBoost achieved 0.9438 ROC AUC on the Mortgage AI evaluation set alongside a deterministic rule gate.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'comparison_report.json',
    evidenceHref: mortgageSrc + 'ml/models/comparison_report.json',
  },
  {
    id: 'xgboost-lightgbm',
    source: 'XGBoost',
    target: 'LightGBM',
    kind: 'verifies',
    label: 'Benchmarked ensemble comparison',
    concept: 'Model Selection Trade-off',
    explanation:
      'Side-by-side comparison tracks XGBoost (0.9438 AUC) and LightGBM (0.9405 AUC) against logistic regression baselines.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'comparison_report.json',
    evidenceHref: mortgageSrc + 'ml/models/comparison_report.json',
  },
  {
    id: 'xgboost-shap',
    source: 'XGBoost',
    target: 'SHAP',
    kind: 'verifies',
    label: 'Local feature credit attributions',
    concept: 'Explainable Underwriting',
    explanation:
      'SHAP computes additive feature deltas showing which applicant variables push an underwriting risk score up or down.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'backend/api.py',
    evidenceHref: mortgageSrc + 'backend/api.py',
  },
  {
    id: 'lightgbm-fairlearn',
    source: 'LightGBM',
    target: 'Fairlearn',
    kind: 'verifies',
    label: 'Demographic parity checks',
    concept: 'Fairness Auditing',
    explanation:
      'Fairlearn evaluates group-level error and selection disparities across applicant cohorts independent of raw accuracy.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'risk/fairness.py',
    evidenceHref: mortgageSrc + 'risk/fairness.py',
  },
  {
    id: 'pandas-numpy',
    source: 'Pandas',
    target: 'NumPy',
    kind: 'powers',
    label: '10k-trial Monte Carlo distress kernel',
    concept: 'Stochastic Rate Shocks',
    explanation:
      'Vectorized NumPy arrays simulate 10,000 correlated income, interest-rate, and expense shocks around base applicant debt schedules.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'backend/monte_carlo.py',
    evidenceHref: mortgageSrc + 'backend/monte_carlo.py',
  },
  {
    id: 'fastapi-sqlite',
    source: 'FastAPI',
    target: 'SQLite',
    kind: 'persists_in',
    label: 'Lightweight local prototype persistence',
    concept: 'Embedded State Store',
    explanation:
      'SQLite supports fast local prototyping alongside PostgreSQL schemas inside Mortgage AI workflows.',
    projectId: 'mortgage',
    projectTitle: 'Mortgage AI',
    projectSlug: 'mortgage-ai',
    systemId: 'mortgage',
    evidenceLabel: 'backend/api.py',
    evidenceHref: mortgageSrc + 'backend/api.py',
  },
  {
    id: 'mediapipe-opencv',
    source: 'MediaPipe',
    target: 'OpenCV',
    kind: 'powers',
    label: '21-point 3D hand landmark capture',
    concept: 'Wrist-Relative Geometry',
    explanation:
      'OpenCV image frames pass into MediaPipe HandLandmarker to extract 21 XYZ coordinates centered and scaled around landmark #0.',
    projectId: 'asl',
    projectTitle: 'ASL Gesture Studio',
    projectSlug: 'asl-gesture-studio',
    systemId: 'asl',
    evidenceLabel: 'normalizer.py',
    evidenceHref: aslSrc + 'src/landmarks/normalizer.py',
  },
  {
    id: 'python-pytorch',
    source: 'Python',
    target: 'PyTorch',
    kind: 'powers',
    label: '63-dim ASL sign classifier',
    concept: 'Static Pose + Temporal State',
    explanation:
      'PyTorch scores 63 normalized XYZ features while a stateful buffer resolves dynamic J and Z motion trajectories.',
    projectId: 'asl',
    projectTitle: 'ASL Gesture Studio',
    projectSlug: 'asl-gesture-studio',
    systemId: 'asl',
    evidenceLabel: 'recognition_service.py',
    evidenceHref: aslSrc + 'src/api/recognition_service.py',
  },
  {
    id: 'pytorch-websockets',
    source: 'PyTorch',
    target: 'WebSockets',
    kind: 'implements',
    label: 'Bidirectional low-latency frame stream',
    concept: 'Real-Time Sign Buffer',
    explanation:
      'WebSockets stream normalized landmark payloads to PyTorch and commit stabilized letters to browser Web Speech synthesis.',
    projectId: 'asl',
    projectTitle: 'ASL Gesture Studio',
    projectSlug: 'asl-gesture-studio',
    systemId: 'asl',
    evidenceLabel: 'recognition_service.py',
    evidenceHref: aslSrc + 'src/api/recognition_service.py',
  },
  {
    id: 'terraform-aws',
    source: 'Terraform',
    target: 'AWS',
    kind: 'deploys',
    label: 'Dual-AZ VPC & public/private CIDR subnets',
    concept: 'Infrastructure as Code',
    explanation:
      'Terraform declares a 2-AZ VPC, Internet Gateway, public ALBs, private EC2 subnets, NAT gateways, and RDS subnet groups.',
    projectId: 'aws',
    projectTitle: 'Three-tier AWS',
    projectSlug: 'three-tier-aws',
    systemId: 'aws',
    evidenceLabel: 'terraform/alb.tf',
    evidenceHref: awsSrc + 'terraform/alb.tf',
  },
  {
    id: 'ansible-nginx',
    source: 'Ansible',
    target: 'Nginx',
    kind: 'deploys',
    label: 'Bastion-proxied web tier config',
    concept: 'Zero-Public-IP App Servers',
    explanation:
      'Ansible connects through the public Bastion jump host to install Nginx on private Zone A and Zone B EC2 hosts.',
    projectId: 'aws',
    projectTitle: 'Three-tier AWS',
    projectSlug: 'three-tier-aws',
    systemId: 'aws',
    evidenceLabel: 'ansible/site.yml',
    evidenceHref: awsSrc + 'ansible/site.yml',
  },
  {
    id: 'aws-mysql',
    source: 'AWS',
    target: 'MySQL',
    kind: 'persists_in',
    label: 'Private subnet RDS database',
    concept: 'Security-Group Isolation (:3306)',
    explanation:
      'RDS MySQL runs across both private AZ subnets with public access disabled and ingress restricted to the web tier security group.',
    projectId: 'aws',
    projectTitle: 'Three-tier AWS',
    projectSlug: 'three-tier-aws',
    systemId: 'aws',
    evidenceLabel: 'terraform/rds.tf',
    evidenceHref: awsSrc + 'terraform/rds.tf',
  },
  {
    id: 'linux-networks',
    source: 'Linux',
    target: 'Computer Networks',
    kind: 'implements',
    label: 'NAT egress, route tables & SSH proxy jumps',
    concept: 'Subnet Perimeter Defense',
    explanation:
      'Custom route tables steer public ALB traffic vs private NAT outbound flows while blocking direct external SSH to web hosts.',
    projectId: 'aws',
    projectTitle: 'Three-tier AWS',
    projectSlug: 'three-tier-aws',
    systemId: 'aws',
    evidenceLabel: 'terraform/variables.tf',
    evidenceHref: awsSrc + 'terraform/variables.tf',
  },
  {
    id: 'docker-actions',
    source: 'Docker',
    target: 'GitHub Actions',
    kind: 'deploys',
    label: 'Reproducible multi-service CI checks',
    concept: 'Automated Verification Pipeline',
    explanation:
      'GitHub Actions workflows pair with Docker container definitions across CivicResolve AI and Mortgage AI.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'CivicResolveAI repository',
    evidenceHref: owner + '/CivicResolveAI',
  },
  {
    id: 'nextjs-react',
    source: 'Next.js',
    target: 'React',
    kind: 'implements',
    label: 'Student discovery & comparison client',
    concept: 'Component State & Filtering',
    explanation:
      'Next.js and React render multi-criteria college search, side-by-side comparison tables, and closing-rank estimation UI.',
    projectId: 'college',
    projectTitle: 'CollegeFind',
    projectSlug: 'collegefind',
    evidenceLabel: 'README.md',
    evidenceHref: collegeSrc + 'README.md',
  },
  {
    id: 'nodejs-express',
    source: 'Node.js',
    target: 'Express.js',
    kind: 'powers',
    label: 'Cutoff lookup & rank-fit fallback API',
    concept: 'Deterministic Predictor Fallback',
    explanation:
      'Express routes match exam/branch cutoffs and automatically apply a mathematical rank-fit heuristic when historical cutoffs are absent.',
    projectId: 'college',
    projectTitle: 'CollegeFind',
    projectSlug: 'collegefind',
    evidenceLabel: 'collegeController.js',
    evidenceHref: collegeSrc + 'backend/src/controllers/collegeController.js',
  },
  {
    id: 'express-jwt',
    source: 'Express.js',
    target: 'JWT',
    kind: 'verifies',
    label: 'Authenticated student shortlist sessions',
    concept: 'Stateless Bearer Auth',
    explanation:
      'JWT tokens protect personalized student bookmarks and shortlist updates inside the Express backend.',
    projectId: 'college',
    projectTitle: 'CollegeFind',
    projectSlug: 'collegefind',
    evidenceLabel: 'collegeController.js',
    evidenceHref: collegeSrc + 'backend/src/controllers/collegeController.js',
  },
  {
    id: 'postgres-supabase',
    source: 'PostgreSQL',
    target: 'Supabase',
    kind: 'persists_in',
    label: 'Managed PostgreSQL catalog storage',
    concept: 'Relational Cutoff Records',
    explanation:
      'Supabase hosts the PostgreSQL institution and seeded development cutoff catalog queried by CollegeFind.',
    projectId: 'college',
    projectTitle: 'CollegeFind',
    projectSlug: 'collegefind',
    evidenceLabel: 'backend/src/seed.js',
    evidenceHref: collegeSrc + 'backend/src/seed.js',
  },
  {
    id: 'tailwind-recharts',
    source: 'Tailwind CSS',
    target: 'Recharts',
    kind: 'implements',
    label: 'Responsive comparison & fee charts',
    concept: 'Data-Driven UI Composition',
    explanation:
      'Tailwind CSS utilities and Recharts SVG series present placement, budget, and fee trends cleanly.',
    projectId: 'college',
    projectTitle: 'CollegeFind',
    projectSlug: 'collegefind',
    evidenceLabel: 'README.md',
    evidenceHref: collegeSrc + 'README.md',
  },
  {
    id: 'typescript-react',
    source: 'TypeScript',
    target: 'React',
    kind: 'implements',
    label: 'Strictly typed frontend state & UI',
    concept: 'Compile-Time Contract Safety',
    explanation:
      'TypeScript backs React UI components in CivicResolve AI, ASL Gesture Studio, and this Living Intelligence portfolio.',
    projectId: 'asl',
    projectTitle: 'ASL Gesture Studio',
    projectSlug: 'asl-gesture-studio',
    systemId: 'asl',
    evidenceLabel: 'landmarkRenderer.ts',
    evidenceHref: aslSrc + 'frontend/src/utils/landmarkRenderer.ts',
  },
  {
    id: 'javascript-svg',
    source: 'JavaScript',
    target: 'SVG',
    kind: 'implements',
    label: 'Native SVG wait-for & Gantt visualizers',
    concept: 'Interactive Algorithm Graphs',
    explanation:
      'Deadlock Toolkit renders dependency wait-for graphs and CPU scheduling Gantt charts directly in DOM SVG.',
    projectId: 'banker',
    projectTitle: 'Deadlock Toolkit',
    projectSlug: 'deadlock-toolkit',
    evidenceLabel: 'Deadlock Toolkit App.jsx',
    evidenceHref: bankerSrc + 'src/App.jsx#L109-L136',
  },
  {
    id: 'os-algorithms',
    source: 'Operating Systems',
    target: 'Algorithms',
    kind: 'verifies',
    label: 'Banker’s safety sequence & cycle check',
    concept: 'Deadlock Avoidance vs Detection',
    explanation:
      'Implements Need[i] <= Work safety ordering alongside cycle detection for allocated/requested system resources.',
    projectId: 'banker',
    projectTitle: 'Deadlock Toolkit',
    projectSlug: 'deadlock-toolkit',
    evidenceLabel: 'App.jsx#L109-L136',
    evidenceHref: bankerSrc + 'src/App.jsx#L109-L136',
  },
  {
    id: 'sql-postgres',
    source: 'SQL',
    target: 'PostgreSQL',
    kind: 'persists_in',
    label: 'Indexed relational queries & schemas',
    concept: 'Structured Query Reliability',
    explanation:
      'SQL queries drive case history auditing in CivicResolve AI, risk records in Mortgage AI, and shortlist filtering in CollegeFind.',
    projectId: 'civic',
    projectTitle: 'CivicResolve AI',
    projectSlug: 'civicresolve-ai',
    systemId: 'civic',
    evidenceLabel: 'GrievanceService.java',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
  },
]

export function getEdgesForSkill(skillName: string): DnaRelationship[] {
  return dnaRelationships.filter(
    (edge) => edge.source === skillName || edge.target === skillName,
  )
}
