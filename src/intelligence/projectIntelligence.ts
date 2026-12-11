import type { ExperimentId } from '../Lab'
import type { StackProfileId } from '../core/coreProfiles'
import type { SystemId } from '../data/architecture'
import {
  aslSrc,
  awsSrc,
  civicSrc,
  mortgageSrc,
  owner,
  projects,
} from '../data/projects'

export type ExplorationTarget =
  | 'overview'
  | 'core'
  | 'architecture'
  | 'dna'
  | 'experiment'
  | 'evidence'

export type ExplorationStep = {
  id: string
  target: ExplorationTarget
  sectionId: 'projects' | 'stack-story' | 'architecture' | 'skills' | 'experiments' | 'case-study'
  stageTag: string
  title: string
  summary: string
  simulationNote: string
  coreProfile?: StackProfileId
  coreLayer?: 0 | 1 | 2 | 3
  systemId?: SystemId
  archStepIndex?: number
  highlightSkill?: string
  experimentId?: ExperimentId
  evidenceLabel: string
  evidenceUrl: string
  caseStudySlug?: string
}

export type ProjectWalkthrough = {
  projectId: string
  slug: string
  title: string
  tagline: string
  overviewNote: string
  defaultSystemId?: SystemId
  defaultCoreProfile?: StackProfileId
  defaultExperimentId?: ExperimentId
  anchorSkill: string
  steps: readonly ExplorationStep[]
}

const collegeSrc =
  owner + '/CollegeFind/blob/55ae1687480fb6d67177cd695c8d5e9700e85529/'
const bankerSrc =
  owner +
  '/Deadlock-Prevention-Bankers_Algorithm-Toolkit/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/'

export const projectWalkthroughs: readonly ProjectWalkthrough[] = [
  {
    projectId: 'civic',
    slug: 'civicresolve-ai',
    title: 'CivicResolve AI',
    tagline:
      'Follow a financial complaint from browser submission through Spring Boot orchestration, FastAPI NLP inference, PostgreSQL locking, and source evidence.',
    overviewNote:
      'Representative technical walkthrough based on GrievanceService, FastAPI MODEL_CARD, and Flyway schema commits.',
    defaultSystemId: 'civic',
    defaultCoreProfile: 'civic',
    defaultExperimentId: 'classifier',
    anchorSkill: 'Spring Boot',
    steps: [
      {
        id: 'civic-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Complaint intake & triage context',
        summary:
          'A citizen submits an unstructured financial complaint; FastAPI proposes one of 8 product categories (83.80% validation accuracy, 0.7453 macro-F1) before an authenticated reviewer confirms or overrides.',
        simulationNote:
          'Illustrative browser workflow grounded in repository code — no live backend database attached.',
        highlightSkill: 'Spring Boot',
        evidenceLabel: 'CivicResolve MODEL_CARD.md',
        evidenceUrl: civicSrc + 'docs/MODEL_CARD.md',
        caseStudySlug: 'civicresolve-ai',
      },
      {
        id: 'civic-core',
        target: 'core',
        sectionId: 'stack-story',
        stageTag: 'STEP 02 · COMPUTATIONAL CORE',
        title: 'Application Engine & NLP Silicon (Strata 01–03)',
        summary:
          'Inspect Stratum 02 (Spring Boot transactional service bridge) calling Stratum 01 (TF-IDF + Logistic Regression compute die) and committing atomically into Stratum 03 (Flyway-versioned PostgreSQL + AuditEvent).',
        simulationNote:
          '4-stratum hardware metaphor scoped exclusively to CivicResolve AI components.',
        coreProfile: 'civic',
        coreLayer: 1,
        evidenceLabel: 'GrievanceService.java',
        evidenceUrl:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
      },
      {
        id: 'civic-arch',
        target: 'architecture',
        sectionId: 'architecture',
        stageTag: 'STEP 03 · RUNTIME ARCHITECTURE',
        title: 'C4 Containers & HTTP 409 Optimistic Lock',
        summary:
          'Follow the runtime trace from Intake -> Spring Boot -> FastAPI /predict -> Case Record -> Reviewer, and test stale version conflicts returning HTTP 409.',
        simulationNote:
          'Derived from SecurityConfig.java, GrievanceService.java, and GlobalExceptionHandler.java.',
        systemId: 'civic',
        archStepIndex: 1,
        evidenceLabel: 'GlobalExceptionHandler.java',
        evidenceUrl:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/exception/GlobalExceptionHandler.java',
      },
      {
        id: 'civic-dna',
        target: 'dna',
        sectionId: 'skills',
        stageTag: 'STEP 04 · ENGINEERING DNA',
        title: 'Verified Dependency Graph (Spring Boot Hub)',
        summary:
          'Inspect how Java, Spring Boot, Spring Security, FastAPI, scikit-learn, PostgreSQL, and Flyway connect inside CivicResolve AI without fabricated proficiency bars.',
        simulationNote: 'Relationships trace directly to verified repository builds.',
        highlightSkill: 'Spring Boot',
        evidenceLabel: 'SecurityConfig.java',
        evidenceUrl:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/config/SecurityConfig.java',
      },
      {
        id: 'civic-exp',
        target: 'experiment',
        sectionId: 'experiments',
        stageTag: 'STEP 05 · CLASSIFICATION CONTRAST LAB',
        title: 'Interactive Classification Boundary Contrast',
        summary:
          'Explore how distance-weighted 2D k-NN decision surfaces partition feature space in the lab, contrasted clearly with CivicResolve’s sparse TF-IDF + Logistic Regression NLP classifier.',
        simulationNote:
          'Educational k-NN surface simulation; CivicResolve production classifier uses TF-IDF + Logistic Regression (83.80% val acc).',
        experimentId: 'classifier',
        evidenceLabel: 'MODEL_CARD.md (83.80% Val Acc)',
        evidenceUrl: civicSrc + 'docs/MODEL_CARD.md',
      },
      {
        id: 'civic-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 06 · CASE STUDY & SOURCE EVIDENCE',
        title: 'Editorial Case Study & Concurrency Contract',
        summary:
          'Open the dedicated CivicResolve AI case study to inspect full evaluation tables, Spring Security roles, Flyway migration design, and immutable commit links.',
        simulationNote: 'Opens dedicated /projects/civicresolve-ai route.',
        evidenceLabel: 'Read CivicResolve AI case study',
        evidenceUrl: civicSrc + 'docs/MODEL_CARD.md',
        caseStudySlug: 'civicresolve-ai',
      },
    ],
  },
  {
    projectId: 'mortgage',
    slug: 'mortgage-ai',
    title: 'Mortgage AI',
    tagline:
      'Trace an underwriting dossier through deterministic lending gates, XGBoost / LightGBM comparison, SHAP attributions, Fairlearn audits, and 10k shock simulations.',
    overviewNote:
      'Representative walkthrough backed by comparison_report.json, backend/api.py, fairness.py, and monte_carlo.py.',
    defaultSystemId: 'mortgage',
    defaultCoreProfile: 'mortgage',
    defaultExperimentId: 'network',
    anchorSkill: 'XGBoost',
    steps: [
      {
        id: 'mortgage-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Explainable Underwriting & Stress Simulation',
        summary:
          'Separates deterministic lending rules from tree-based probability scoring (0.9438 XGBoost ROC AUC vs 0.9405 LightGBM) alongside SHAP explanations and 10,000 Monte Carlo trials.',
        simulationNote:
          'Comparison report metrics reflect saved repo evaluation; portfolio stress curve is an interactive preview.',
        highlightSkill: 'XGBoost',
        evidenceLabel: 'comparison_report.json',
        evidenceUrl: mortgageSrc + 'ml/models/comparison_report.json',
        caseStudySlug: 'mortgage-ai',
      },
      {
        id: 'mortgage-core',
        target: 'core',
        sectionId: 'stack-story',
        stageTag: 'STEP 02 · COMPUTATIONAL CORE',
        title: 'Gradient-Boosted Silicon & 10k Risk Buffers',
        summary:
          'Inspect Stratum 01 (XGBoost / LightGBM dies + SHAP parity block) and Stratum 03 (10,000-trial Monte Carlo distress arrays backed by SQLite / PostgreSQL).',
        simulationNote: 'Repository metrics isolated cleanly per hardware stratum.',
        coreProfile: 'mortgage',
        coreLayer: 0,
        evidenceLabel: 'backend/monte_carlo.py',
        evidenceUrl: mortgageSrc + 'backend/monte_carlo.py',
      },
      {
        id: 'mortgage-arch',
        target: 'architecture',
        sectionId: 'architecture',
        stageTag: 'STEP 03 · RUNTIME ARCHITECTURE',
        title: 'Deterministic Policy Gate -> Conditional ML Score',
        summary:
          'Walk through OCR extraction, hard lending eligibility gating (`Rule pass` vs `Policy fail`), ensemble risk prediction, and Fairlearn cohort checks.',
        simulationNote:
          'Includes historical comparison note detailing proposed Redis cache vs live FastAPI path.',
        systemId: 'mortgage',
        archStepIndex: 1,
        evidenceLabel: 'backend/api.py',
        evidenceUrl: mortgageSrc + 'backend/api.py',
      },
      {
        id: 'mortgage-dna',
        target: 'dna',
        sectionId: 'skills',
        stageTag: 'STEP 04 · ENGINEERING DNA',
        title: 'ML Risk, Fairness & API Dependency Graph',
        summary:
          'Trace connections across Python, XGBoost, LightGBM, SHAP, Fairlearn, FastAPI, PostgreSQL, and Docker.',
        simulationNote: 'All links verified against repository files and CI config.',
        highlightSkill: 'XGBoost',
        evidenceLabel: 'risk/fairness.py',
        evidenceUrl: mortgageSrc + 'risk/fairness.py',
      },
      {
        id: 'mortgage-exp',
        target: 'experiment',
        sectionId: 'experiments',
        stageTag: 'STEP 05 · ACTIVATION SCORING LAB',
        title: 'Weighted Sum -> Non-Linear Score Mechanics',
        summary:
          'Adjust normalized financial inputs and hidden-node weights to observe how weighted sums convert into continuous sigmoid outputs σ(z).',
        simulationNote:
          'Conceptual forward-pass explainer complementing tabular tree ensembles.',
        experimentId: 'network',
        evidenceLabel: 'backend/api.py',
        evidenceUrl: mortgageSrc + 'backend/api.py',
      },
      {
        id: 'mortgage-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 06 · CASE STUDY & SOURCE EVIDENCE',
        title: 'Full Mortgage AI Case Study & Live Demo',
        summary:
          'Review benchmark comparison analytics, SHAP & Fairlearn audits, monitoring YAML configs, and live Vercel deployment.',
        simulationNote: 'Opens dedicated /projects/mortgage-ai route.',
        evidenceLabel: 'Read Mortgage AI case study',
        evidenceUrl: mortgageSrc + 'ml/models/comparison_report.json',
        caseStudySlug: 'mortgage-ai',
      },
    ],
  },
  {
    projectId: 'asl',
    slug: 'asl-gesture-studio',
    title: 'ASL Gesture Studio',
    tagline:
      'Follow 21 measured 3D hand landmarks from MediaPipe extraction through wrist-relative normalization (63 coordinates), PyTorch inference, J/Z state buffering, and speech.',
    overviewNote:
      'Uses real measured XYZ landmarks from repo frame detected_Z_Z683.jpg without forcing an unrelated backend DB tier.',
    defaultSystemId: 'asl',
    defaultCoreProfile: 'asl',
    anchorSkill: 'PyTorch',
    steps: [
      {
        id: 'asl-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Webcam-Free 21-Landmark Hand Inspection',
        summary:
          'Inspect real normalized 3D hand coordinates rendered directly inside the showcase, backing PyTorch static classification, J/Z trajectory detection, and browser Web Speech.',
        simulationNote:
          'Rotates single measured Z683 landmark frame locally — zero webcam permission requested.',
        highlightSkill: 'PyTorch',
        evidenceLabel: 'detected_Z_Z683.jpg landmarks',
        evidenceUrl: aslSrc + 'reports/pilot_examples/detected_Z_Z683.jpg',
        caseStudySlug: 'asl-gesture-studio',
      },
      {
        id: 'asl-core',
        target: 'core',
        sectionId: 'stack-story',
        stageTag: 'STEP 02 · COMPUTATIONAL CORE',
        title: 'Vision Compute Dies & Volatile Frame Buffer',
        summary:
          'Observe Stratum 01 (PyTorch + 63-float MediaPipe normalizer) and Stratum 03 (ephemeral sliding trajectory buffer — zero relational database persisted).',
        simulationNote:
          'Hardware morphology accurately swaps DB arrays for compact volatile SRAM rails.',
        coreProfile: 'asl',
        coreLayer: 0,
        evidenceLabel: 'src/landmarks/normalizer.py',
        evidenceUrl: aslSrc + 'src/landmarks/normalizer.py',
      },
      {
        id: 'asl-arch',
        target: 'architecture',
        sectionId: 'architecture',
        stageTag: 'STEP 03 · 3D HAND PIPELINE',
        title: '21 XYZ Landmarks -> 63 Features -> Speech Buffer',
        summary:
          'Rotate the 3D SVG Z-frame skeleton and trace wrist-centered translation/scale invariance before temporal letter stability gating.',
        simulationNote: 'Measured using repository hand_landmarker.task.',
        systemId: 'asl',
        archStepIndex: 1,
        evidenceLabel: 'recognition_service.py',
        evidenceUrl: aslSrc + 'src/api/recognition_service.py',
      },
      {
        id: 'asl-dna',
        target: 'dna',
        sectionId: 'skills',
        stageTag: 'STEP 04 · ENGINEERING DNA',
        title: 'Computer Vision & WebSocket Stack',
        summary:
          'Inspect links uniting Python, PyTorch, MediaPipe, OpenCV, NumPy, FastAPI, WebSockets, and React.',
        simulationNote: 'Scoped exclusively to real vision + streaming pipeline deps.',
        highlightSkill: 'PyTorch',
        evidenceLabel: 'landmarkRenderer.ts',
        evidenceUrl: aslSrc + 'frontend/src/utils/landmarkRenderer.ts',
      },
      {
        id: 'asl-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 05 · CASE STUDY & LIVE DEMO',
        title: 'Spatial Feature Study & Deployed App',
        summary:
          'Read the full normalization & state-machine writeup or launch the deployed ASL Gesture Studio frontend.',
        simulationNote: 'Opens dedicated /projects/asl-gesture-studio route.',
        evidenceLabel: 'Read ASL case study',
        evidenceUrl: aslSrc + 'src/api/recognition_service.py',
        caseStudySlug: 'asl-gesture-studio',
      },
    ],
  },
  {
    projectId: 'aws',
    slug: 'three-tier-aws',
    title: 'Three-tier AWS',
    tagline:
      'Trace internet ingress across public ALBs, private Dual-AZ Nginx EC2 nodes, NAT gateways, Bastion Ansible provisioning, and isolated RDS MySQL.',
    overviewNote:
      'Derived strictly from Terraform IaC and Ansible playbooks; infrastructure projects skip irrelevant ML strata.',
    defaultSystemId: 'aws',
    defaultCoreProfile: 'aws',
    defaultExperimentId: 'routing',
    anchorSkill: 'Terraform',
    steps: [
      {
        id: 'aws-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Two-Zone Terraform VPC & Bastion Isolation',
        summary:
          'Public ALB + Bastion subnets shield private EC2 web servers and RDS MySQL across two Availability Zones, with 30s×2 ALB health checks.',
        simulationNote:
          'Infrastructure screenshot captures real AWS VPC Resource Map from Terraform deployment.',
        highlightSkill: 'Terraform',
        evidenceLabel: 'terraform/alb.tf',
        evidenceUrl: awsSrc + 'terraform/alb.tf',
        caseStudySlug: 'three-tier-aws',
      },
      {
        id: 'aws-core',
        target: 'core',
        sectionId: 'stack-story',
        stageTag: 'STEP 02 · COMPUTATIONAL CORE',
        title: 'Bedrock Chassis & Private DB Plane (Strata 03–04)',
        summary:
          'Inspect Stratum 04 (Dual-AZ Ingress, NAT, Bastion security boundaries) and Stratum 03 (private RDS MySQL subnet group); Stratum 01 explicitly displays Non-ML Bypass.',
        simulationNote:
          'Shows honest non-applicable bypass states rather than inventing ML components.',
        coreProfile: 'aws',
        coreLayer: 3,
        evidenceLabel: 'terraform/rds.tf',
        evidenceUrl: awsSrc + 'terraform/rds.tf',
      },
      {
        id: 'aws-arch',
        target: 'architecture',
        sectionId: 'architecture',
        stageTag: 'STEP 03 · C4 TOPOLOGY & FAULTS',
        title: 'VPC Diagram, Failure Injection & Original Drawing',
        summary:
          'Step through Public ALB -> EC2 AZ-A/B -> RDS MySQL -> Bastion SSH flows, simulate AZ-A / Single-AZ RDS faults, and compare against original architecture SVG.',
        simulationNote:
          'Includes historical comparison documenting single-AZ default vs optional Multi-AZ flag.',
        systemId: 'aws',
        archStepIndex: 0,
        evidenceLabel: 'ansible/site.yml',
        evidenceUrl: awsSrc + 'ansible/site.yml',
      },
      {
        id: 'aws-exp',
        target: 'experiment',
        sectionId: 'experiments',
        stageTag: 'STEP 04 · ZONE FAILOVER INSTRUMENT',
        title: 'Miniature Cloud Data Centre Failover Lab',
        summary:
          'Take Zone A or Zone B offline or saturate request rates to see how dual-AZ capacity limits affect served vs unserved load.',
        simulationNote: 'Illustrative capacity simulation modeling zone health failover.',
        experimentId: 'routing',
        evidenceLabel: 'terraform/variables.tf',
        evidenceUrl: awsSrc + 'terraform/variables.tf',
      },
      {
        id: 'aws-dna-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 05 · CASE STUDY & IAC EVIDENCE',
        title: 'Infrastructure Case Study & Terraform Manifests',
        summary:
          'Review full subnet topology tables, Ansible playbook flow, and immutable Terraform evidence files.',
        simulationNote: 'Opens dedicated /projects/three-tier-aws route.',
        evidenceLabel: 'Read Three-tier AWS case study',
        evidenceUrl: awsSrc + 'terraform/alb.tf',
        caseStudySlug: 'three-tier-aws',
      },
    ],
  },
  {
    projectId: 'college',
    slug: 'collegefind',
    title: 'CollegeFind',
    tagline:
      'Explore full-stack college filtering, closing-rank predictor with automatic rank-fit fallback, and JWT-protected shortlisting backed by Express & PostgreSQL.',
    overviewNote:
      'Focused 4-step software walkthrough — avoids shoehorning into unrelated 3D infrastructure/ML diagrams.',
    anchorSkill: 'Next.js',
    steps: [
      {
        id: 'college-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Search, Comparison & Closing-Rank Fallback',
        summary:
          'Students filter by location, budget, and branch; when historical closing ranks are unavailable, the predictor computes an explicit rank-fit fallback.',
        simulationNote:
          'Preview UI reflects actual frontend; source repo documents development seed data and live API check caveats.',
        highlightSkill: 'Next.js',
        evidenceLabel: 'collegeController.js',
        evidenceUrl: collegeSrc + 'backend/src/controllers/collegeController.js',
        caseStudySlug: 'collegefind',
      },
      {
        id: 'college-dna',
        target: 'dna',
        sectionId: 'skills',
        stageTag: 'STEP 02 · ENGINEERING DNA',
        title: 'Next.js, Express, JWT & Supabase Graph',
        summary:
          'Inspect full-stack web engineering relationships uniting JavaScript, Next.js, React, Express.js, JWT, PostgreSQL, Supabase, Tailwind CSS, and Recharts.',
        simulationNote: 'All nodes grounded directly in verified package manifests and controllers.',
        highlightSkill: 'Next.js',
        evidenceLabel: 'backend/src/seed.js',
        evidenceUrl: collegeSrc + 'backend/src/seed.js',
      },
      {
        id: 'college-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 03 · CASE STUDY & SOURCE AUDIT',
        title: 'Full CollegeFind Case Study & API Transparency',
        summary:
          'Examine recommendation fallback rules, JWT bookmark flow, seeded dataset disclaimers, and observed endpoint status in the case study.',
        simulationNote: 'Opens dedicated /projects/collegefind route.',
        evidenceLabel: 'Read CollegeFind case study',
        evidenceUrl: collegeSrc + 'README.md',
        caseStudySlug: 'collegefind',
      },
    ],
  },
  {
    projectId: 'banker',
    slug: 'deadlock-toolkit',
    title: 'Deadlock Toolkit',
    tagline:
      'Step from the OS toolkit showcase directly into live Banker safety vectors, Wait-For cycle intuition, and simulator source verification.',
    overviewNote:
      'Focused CS & Systems walkthrough directly connecting the OS toolkit to interactive Banker experiments.',
    defaultExperimentId: 'banker',
    anchorSkill: 'Operating Systems',
    steps: [
      {
        id: 'banker-overview',
        target: 'overview',
        sectionId: 'projects',
        stageTag: 'STEP 01 · PROJECT OVERVIEW',
        title: 'Deadlock Safety, CPU Scheduling & Page Policies',
        summary:
          'Toggle Safe Sequence vs Wait-For Cycle analysis in the showcase before running real multi-process Banker resource checks.',
        simulationNote: 'Algorithms run deterministically from verified simulator logic.',
        highlightSkill: 'Operating Systems',
        evidenceLabel: 'Deadlock Toolkit App.jsx',
        evidenceUrl: bankerSrc + 'src/App.jsx#L109-L136',
        caseStudySlug: 'deadlock-toolkit',
      },
      {
        id: 'banker-exp',
        target: 'experiment',
        sectionId: 'experiments',
        stageTag: 'STEP 02 · RESOURCE SAFETY INSTRUMENT',
        title: 'Interactive Banker’s Safety & Unsafe State Lab',
        summary:
          'Inspect 3D Resource Vaults A, B, C, compare Need <= Available Work across P0–P4, override initial availability or allocations, and verify safe execution order.',
        simulationNote: 'Runs exact Need/Work/Finish matrix math in real time.',
        experimentId: 'banker',
        evidenceLabel: 'Safety Check Source (#L109-L136)',
        evidenceUrl: bankerSrc + 'src/App.jsx#L109-L136',
      },
      {
        id: 'banker-dna',
        target: 'dna',
        sectionId: 'skills',
        stageTag: 'STEP 03 · ENGINEERING DNA',
        title: 'OS Concepts, Algorithms & Native SVG Rendering',
        summary:
          'Explore relationships between Operating Systems, Algorithms, React, JavaScript, and custom SVG graph rendering.',
        simulationNote: 'Explicitly notes Wait-For graph uses native SVG rather than D3 runtime.',
        highlightSkill: 'Operating Systems',
        evidenceLabel: 'package.json & SVG graph',
        evidenceUrl: bankerSrc + 'package.json',
      },
      {
        id: 'banker-evidence',
        target: 'evidence',
        sectionId: 'case-study',
        stageTag: 'STEP 04 · CASE STUDY & SOURCE EVIDENCE',
        title: 'Deadlock Toolkit Interactive Ledger Case Study',
        summary:
          'Read the full scheduling, FIFO/LRU/Optimal/Clock comparison, distributed Wait-For demonstration scope, and source receipts.',
        simulationNote: 'Opens dedicated /projects/deadlock-toolkit route.',
        evidenceLabel: 'Read Deadlock Toolkit case study',
        evidenceUrl: bankerSrc + 'src/App.jsx',
        caseStudySlug: 'deadlock-toolkit',
      },
    ],
  },
]

export function getWalkthroughByProjectId(id: string): ProjectWalkthrough | undefined {
  return projectWalkthroughs.find(
    (w) => w.projectId === id || w.slug === id,
  )
}

export function resolveExplorationFromSearch(search: string): {
  projectId: string
  stepIndex: number
} | null {
  if (!search) return null
  const params = new URLSearchParams(search)
  const rawProject = params.get('explore')
  if (!rawProject) return null
  const walkthrough = getWalkthroughByProjectId(rawProject)
  if (!walkthrough) return null
  const rawStep = Number(params.get('step') || '1')
  const zeroIdx = Number.isFinite(rawStep)
    ? Math.max(0, Math.min(walkthrough.steps.length - 1, Math.round(rawStep) - 1))
    : 0
  return {
    projectId: walkthrough.projectId,
    stepIndex: zeroIdx,
  }
}

export function buildExplorationSearch(
  projectId: string | null,
  stepIndex: number,
  extraMode?: string | null,
): string {
  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : '',
  )
  if (extraMode && extraMode !== 'explorer') {
    params.set('mode', extraMode)
  } else if (extraMode === 'explorer') {
    params.delete('mode')
  }
  if (!projectId) {
    params.delete('explore')
    params.delete('step')
  } else {
    const wt = getWalkthroughByProjectId(projectId)
    if (wt) {
      params.set('explore', wt.slug)
      params.set('step', String(stepIndex + 1))
    }
  }
  const str = params.toString()
  return str ? '?' + str : ''
}

export function shareableExplorationUrl(
  projectId: string,
  stepIndex: number,
): string {
  const wt = getWalkthroughByProjectId(projectId)
  if (!wt || typeof window === 'undefined') return ''
  const origin = window.location.origin
  return `${origin}/?explore=${encodeURIComponent(wt.slug)}&step=${stepIndex + 1}#${wt.steps[stepIndex].sectionId === 'case-study' ? 'projects' : wt.steps[stepIndex].sectionId}`
}

export function getProjectForSystem(systemId: SystemId) {
  return projects.find((p) => p.id === systemId)
}
