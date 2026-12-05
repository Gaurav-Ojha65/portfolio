import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play, RotateCcw, Square } from 'lucide-react'
import { owner, civicSrc, mortgageSrc, aslSrc, awsSrc } from './data/projects'
import type { SystemId } from './data/architecture'
import { useCalmMode } from './Navigation'

const StackScene3D = lazy(() => import('./StackScene3D'))

type StackLayer = {
  code: string
  tag: string
  title: string
  summary: string
  metrics: readonly string[]
  tools: readonly string[]
  responsibility: string
  evidenceLabel: string
  evidenceHref: string
}

type StackProfileId = 'overview' | SystemId

type StackProfile = {
  id: StackProfileId
  label: string
  traceSummary: readonly [string, string, string, string]
  layerOverrides: Partial<
    Record<
      number,
      {
        summary: string
        responsibility: string
        metrics: readonly string[]
        tools: readonly string[]
        evidenceLabel: string
        evidenceHref: string
      }
    >
  >
}

const layers: readonly StackLayer[] = [
  {
    code: '01',
    tag: 'LAYER 01 · INTELLIGENCE & VISION',
    title: 'The models.',
    summary:
      'Predictive pipelines, fairness auditing and real time landmark inference backed by held out evaluation splits.',
    metrics: [
      '0.9438 ROC AUC',
      '83.80% Validation Accuracy',
      '0.7453 Macro-F1',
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
      'Transforms raw narratives, tabular borrower features and hand frames into deterministic scores, attributions and normalized tensors.',
    evidenceLabel: 'CivicResolve Model Card',
    evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
  },
  {
    code: '02',
    tag: 'LAYER 02 · SERVICES & CONTRACTS',
    title: 'The engine.',
    summary:
      'Spring Boot and FastAPI services with version checked updates, BCrypt security and WebSocket inference streams.',
    metrics: ['HTTP 409 Locking', 'FastAPI Bridge', 'JWT Auth'],
    tools: [
      'Spring Boot',
      'FastAPI',
      'Node.js',
      'Express.js',
      'REST APIs',
      'WebSockets',
    ],
    responsibility:
      'Enforces access roles, validation boundaries, optimistic locking and low-latency bridges between clients and ML workers.',
    evidenceLabel: 'GrievanceService (Spring Boot)',
    evidenceHref:
      civicSrc +
      'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
  },
  {
    code: '03',
    tag: 'LAYER 03 · DATA & PERSISTENCE',
    title: 'The memory.',
    summary:
      'Transactional case histories, Flyway schema migrations and Monte Carlo stress testing across 10,000 scenarios.',
    metrics: ['12,726 Val Splits', 'Flyway Schema', '10k Risk Trials'],
    tools: ['PostgreSQL', 'MySQL', 'SQLite', 'Supabase', 'Flyway', 'Pandas'],
    responsibility:
      'Commits complaint state alongside audit trails atomically and structures relational/analytical state for reproducible checks.',
    evidenceLabel: 'Database Subnet Group (RDS)',
    evidenceHref: awsSrc + 'terraform/rds.tf',
  },
  {
    code: '04',
    tag: 'LAYER 04 · CLOUD & INFRASTRUCTURE',
    title: 'The bedrock.',
    summary:
      'Two zone AWS networking provisioned in Terraform, configured via Ansible over a public bastion and isolated behind an ALB.',
    metrics: ['2-AZ VPC', 'Terraform IaC', 'Private RDS'],
    tools: [
      'AWS',
      'Terraform',
      'Ansible',
      'Docker',
      'Nginx',
      'GitHub Actions',
    ],
    responsibility:
      'Defines reproducible VPC isolation, health-checked public-to-private ingress, container packaging and automated server configuration.',
    evidenceLabel: 'Terraform ALB & Network IaC',
    evidenceHref: awsSrc + 'terraform/alb.tf',
  },
]

const stackProfiles: readonly StackProfile[] = [
  {
    id: 'overview',
    label: 'All systems',
    traceSummary: [
      '01 Models score signals (NLP / XGBoost / PyTorch landmarks)',
      '02 Services authenticate & validate contracts (Spring / FastAPI)',
      '03 Persistence commits state & audit history (PostgreSQL / RDS)',
      '04 Infrastructure isolates traffic across Docker & two AWS zones',
    ],
    layerOverrides: {},
  },
  {
    id: 'civic',
    label: 'CivicResolve AI',
    traceSummary: [
      '01 FastAPI TF-IDF + Logistic Regression predicts 8 financial categories',
      '02 Spring Boot validates roles, BCrypt auth & optimistic version lock',
      '03 PostgreSQL + Flyway persist complaint & audit row in one transaction',
      '04 Docker Compose & GitHub Actions package Spring, FastAPI & PostgreSQL',
    ],
    layerOverrides: {
      0: {
        summary:
          'TF-IDF + Logistic Regression trained across 8 financial complaint categories with 83.80% validation accuracy (12,726 held-out splits).',
        responsibility:
          'FastAPI endpoint classifies raw citizen narratives synchronously on submission without blocking reviewer overrides.',
        metrics: ['83.80% Val Accuracy', '0.7453 Macro-F1', '8 Categories'],
        tools: ['Python', 'scikit-learn', 'TF-IDF', 'Logistic Regression'],
        evidenceLabel: 'CivicResolve MODEL_CARD.md',
        evidenceHref: civicSrc + 'docs/MODEL_CARD.md',
      },
      1: {
        summary:
          'Spring Boot coordinates triage workflow, reviewer permissions and HTTP 409 stale-version rejection via GlobalExceptionHandler.',
        responsibility:
          'Guards state transitions and prevents overwriting newer triage edits during concurrent review sessions.',
        metrics: ['HTTP 409 Conflict Guard', 'Role-Gated Workflow', 'FastAPI ML Bridge'],
        tools: ['Spring Boot', 'Spring Security', 'FastAPI', 'REST APIs'],
        evidenceLabel: 'GlobalExceptionHandler.java',
        evidenceHref:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/exception/GlobalExceptionHandler.java',
      },
      2: {
        summary:
          'PostgreSQL stores complaints, predicted suggestions, JPA version counters and append-only audit history atomically.',
        responsibility:
          'Flyway migrations version relational constraints cleanly alongside transactional triage writes.',
        metrics: ['PostgreSQL Tx', 'Flyway Schema', 'JPA Version Lock'],
        tools: ['PostgreSQL', 'Flyway', 'JPA Versioning'],
        evidenceLabel: 'GrievanceService.java',
        evidenceHref:
          civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java',
      },
      3: {
        summary:
          'Containerized React, Spring Boot, FastAPI and PostgreSQL runtime packaged with Docker Compose and CI builds.',
        responsibility:
          'Keeps browser client, Java API, Python ML worker and PostgreSQL reproducibly wired.',
        metrics: ['Docker Compose', 'GitHub Actions', 'Nginx Proxy'],
        tools: ['Docker', 'GitHub Actions', 'Nginx'],
        evidenceLabel: 'CivicResolve Repository',
        evidenceHref: owner + '/CivicResolveAI',
      },
    },
  },
  {
    id: 'mortgage',
    label: 'Mortgage AI',
    traceSummary: [
      '01 XGBoost (0.9438 AUC) + LightGBM + SHAP + Fairlearn audit risk',
      '02 FastAPI applies policy eligibility gates & PDF/OCR document extraction',
      '03 SQLite/PostgreSQL store benchmark comparisons & 10k Monte Carlo runs',
      '04 Vercel frontend pairs with Dockerized backend & Prometheus metrics config',
    ],
    layerOverrides: {
      0: {
        summary:
          'Gradient-boosted risk classifiers (0.9438 XGBoost vs 0.9405 LightGBM ROC AUC) paired with SHAP attributions and Fairlearn checks.',
        responsibility:
          'Separates deterministic lending policy checks from probabilistic model adjustments and group parity comparisons.',
        metrics: ['0.9438 XGBoost AUC', '0.9405 LightGBM', 'SHAP + Fairlearn'],
        tools: ['XGBoost', 'LightGBM', 'SHAP', 'Fairlearn', 'scikit-learn'],
        evidenceLabel: 'comparison_report.json',
        evidenceHref: mortgageSrc + 'ml/models/comparison_report.json',
      },
      1: {
        summary:
          'FastAPI endpoint handles loan scoring, PDF/OCR document extraction and 10,000-scenario Monte Carlo shock simulations.',
        responsibility:
          'Combines OCR fallback extraction with synchronous risk scoring and stress-test APIs.',
        metrics: ['Policy Rule Gate', 'PDF / OCR Intake', 'FastAPI Scoring'],
        tools: ['FastAPI', 'REST APIs', 'OCR Extraction', 'React'],
        evidenceLabel: 'backend/api.py',
        evidenceHref: mortgageSrc + 'backend/api.py',
      },
      2: {
        summary:
          'Structured underwriting inputs, evaluation metrics and stochastic shock trajectories across income/rate stress tests.',
        responsibility:
          'Persists auditable model comparison artifacts alongside 10,000 Monte Carlo cashflow paths.',
        metrics: ['10k Monte Carlo Runs', 'SQLite / Postgres', 'Comparison JSON'],
        tools: ['SQLite', 'PostgreSQL', 'Pandas', 'NumPy'],
        evidenceLabel: 'backend/monte_carlo.py',
        evidenceHref: mortgageSrc + 'backend/monte_carlo.py',
      },
      3: {
        summary:
          'Containerized backend with Prometheus scrape & Grafana dashboard configurations.',
        responsibility:
          'Supports Vercel web delivery and structured observability configuration in source.',
        metrics: ['Vercel Web App', 'Docker Backend', 'Prometheus Config'],
        tools: ['Docker', 'GitHub Actions', 'Vercel'],
        evidenceLabel: 'monitoring/ configs',
        evidenceHref: owner + '/AI_Mortgage_Decision_System',
      },
    },
  },
  {
    id: 'asl',
    label: 'ASL Gesture Studio',
    traceSummary: [
      '01 MediaPipe extracts 21 XYZ points; PyTorch classifies static & motion signs',
      '02 FastAPI + WebSockets stream normalized coordinates & commit letters',
      '03 Wrist-relative 63-float normalization standardizes frame variance',
      '04 React + Web Speech client deployed on Vercel renders landmarks & voice',
    ],
    layerOverrides: {
      0: {
        summary:
          'MediaPipe extracts 21 3D landmarks normalized into 63 wrist-centered coordinates for PyTorch classification.',
        responsibility:
          'Converts raw webcam hand poses into camera-scale-invariant tensors plus temporal trajectory logic for J and Z.',
        metrics: ['21 XYZ Landmarks', '63 Normalized Floats', 'PyTorch Classifier'],
        tools: ['PyTorch', 'MediaPipe', 'OpenCV', 'NumPy'],
        evidenceLabel: 'landmark normalizer.py',
        evidenceHref: aslSrc + 'src/landmarks/normalizer.py',
      },
      1: {
        summary:
          'FastAPI + WebSocket recognition service stabilizes predictions before pushing letters into the spoken buffer.',
        responsibility:
          'Filters transient hand movement via session state before committing characters.',
        metrics: ['WebSocket Stream', 'Temporal J/Z Gate', 'FastAPI Worker'],
        tools: ['FastAPI', 'WebSockets', 'React', 'TypeScript'],
        evidenceLabel: 'recognition_service.py',
        evidenceHref: aslSrc + 'src/api/recognition_service.py',
      },
      2: {
        summary:
          'Session frame buffer, motion history window for J/Z trajectories and spoken transcript state.',
        responsibility:
          'Coordinates temporal sliding windows rather than heavyweight server DB persistence.',
        metrics: ['Sliding Frame Buffer', 'Browser Speech API', 'Zero Server DB'],
        tools: ['NumPy', 'Session Buffer', 'Browser Speech API'],
        evidenceLabel: 'landmarkRenderer.ts',
        evidenceHref: aslSrc + 'frontend/src/utils/landmarkRenderer.ts',
      },
      3: {
        summary:
          'Static Vercel frontend communicating with Python FastAPI recognition service.',
        responsibility:
          'Delivers interactive browser canvas visualization and speech synthesis.',
        metrics: ['Vercel Frontend', 'Python Inference', 'Canvas Rendering'],
        tools: ['Vercel', 'Python', 'React'],
        evidenceLabel: 'ASL Repository',
        evidenceHref: owner + '/ASL-Gesture-Recognition',
      },
    },
  },
  {
    id: 'aws',
    label: 'Three-tier AWS',
    traceSummary: [
      '01 Health checks & routing rules govern target group failover (2 × 30s checks)',
      '02 Nginx web servers inside private subnets serve application traffic behind ALB',
      '03 Private RDS MySQL subnet group spans both Availability Zones',
      '04 Terraform provisions VPC/NAT/Bastion while Ansible deploys configuration',
    ],
    layerOverrides: {
      0: {
        summary:
          'Deterministic health probe logic (30s interval, 2-check healthy/unhealthy threshold) drives ALB target selection.',
        responsibility:
          'Evaluates target instance health via load-balancer probes rather than ML scoring.',
        metrics: ['30s Health Probes', '2-Check Threshold', 'ALB Target Rules'],
        tools: ['ALB Health Checks', 'Routing Policies'],
        evidenceLabel: 'terraform/alb.tf',
        evidenceHref: awsSrc + 'terraform/alb.tf',
      },
      1: {
        summary:
          'Two private EC2 instances running Nginx configured idempotently through Ansible over a bastion host.',
        responsibility:
          'Accepts ingress strictly from the public Application Load Balancer security group.',
        metrics: ['Private Nginx EC2', 'Ansible Roles', 'Bastion SSH Jump'],
        tools: ['Nginx', 'Ansible', 'Linux'],
        evidenceLabel: 'ansible/site.yml',
        evidenceHref: awsSrc + 'ansible/site.yml',
      },
      2: {
        summary:
          'Private RDS MySQL instance placed inside a two-zone DB subnet group with configurable Multi-AZ standby.',
        responsibility:
          'Isolated from direct internet routing inside private subnets via Terraform & Ansible configuration.',
        metrics: ['Private RDS MySQL', '2-AZ DB Subnets', 'Multi-AZ Option'],
        tools: ['MySQL', 'AWS RDS', 'Private Subnets'],
        evidenceLabel: 'terraform/rds.tf',
        evidenceHref: awsSrc + 'terraform/rds.tf',
      },
      3: {
        summary:
          'Dual-AZ AWS VPC built in Terraform with public ALB/Bastion, private subnets and zone-local NAT gateways.',
        responsibility:
          'Enforces subnet boundary separation cleanly as code across Availability Zones A and B.',
        metrics: ['Dual-AZ AWS VPC', 'Terraform IaC', 'Zone-Local NAT'],
        tools: ['AWS', 'Terraform', 'Ansible', 'Computer Networks'],
        evidenceLabel: 'terraform/variables.tf',
        evidenceHref: awsSrc + 'terraform/variables.tf',
      },
    },
  },
]

const marqueeItems = [
  'ML MODELS',
  'FASTAPI',
  'SPRING BOOT',
  'POSTGRESQL',
  'PYTORCH',
  'TERRAFORM',
  'ANSIBLE',
  'REACT',
  'AWS 2-AZ VPC',
  'DOCKER',
]

export default function StackStory({
  onOpenSystem,
}: {
  onOpenSystem?: (id: SystemId) => void
}) {
  const section = useRef<HTMLElement>(null)
  const manualLock = useRef<{ layer: number; y: number } | null>(null)
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const [profileId, setProfileId] = useState<StackProfileId>('overview')
  const [explode, setExplode] = useState<number | null>(null)
  const [orbitYaw, setOrbitYaw] = useState(0)
  const [orbitPitch, setOrbitPitch] = useState(0)
  const [tracing, setTracing] = useState(false)
  const [traceHop, setTraceHop] = useState(0)
  const calm = useCalmMode()

  const profile =
    stackProfiles.find((p) => p.id === profileId) ?? stackProfiles[0]

  const selectLayer = (index: number) => {
    manualLock.current = { layer: index, y: window.scrollY }
    setActive(index)
    setProgress(index / 3)
  }

  useEffect(() => {
    if (!tracing) return
    const timer = window.setInterval(() => {
      setTraceHop((curr) => {
        const next = (curr + 1) % 4
        setActive(next)
        return next
      })
    }, 1350)
    return () => window.clearInterval(timer)
  }, [tracing])

  useEffect(() => {
    const el = section.current
    if (!el || calm) return
    const narrow = matchMedia('(max-width: 820px)')
    let visible = false
    let raf = 0

    const sync = () => {
      raf = 0
      if (!visible || narrow.matches || tracing) return
      if (manualLock.current !== null) {
        if (Math.abs(window.scrollY - manualLock.current.y) < 42) return
        manualLock.current = null
      }
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const ratio = Math.max(0, Math.min(1, -rect.top / total))
      setProgress(ratio)
      const next = Math.min(3, Math.floor(ratio * 3.999))
      setActive((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (!raf && visible && !narrow.matches && !tracing) {
        raf = requestAnimationFrame(sync)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) schedule()
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [tracing, calm])

  const baseLayer = layers[active]
  const override = profile.layerOverrides[active]
  const shownSummary = override?.summary ?? baseLayer.summary
  const shownResponsibility =
    override?.responsibility ?? baseLayer.responsibility
  const shownMetrics = override?.metrics ?? baseLayer.metrics
  const shownTools = override?.tools ?? baseLayer.tools
  const shownEvidenceLabel = override?.evidenceLabel ?? baseLayer.evidenceLabel
  const shownEvidenceHref = override?.evidenceHref ?? baseLayer.evidenceHref

  const explodePct = Math.round(
    (explode !== null ? explode : 0.34 + progress * 0.38) * 100,
  )

  const resetMachine = () => {
    setTracing(false)
    setTraceHop(0)
    setExplode(null)
    setOrbitYaw(0)
    setOrbitPitch(0)
    setProfileId('overview')
    selectLayer(0)
  }

  return (
    <section
      id="stack-story"
      ref={section}
      className="stack-story"
      data-calm={calm ? 'true' : undefined}
      aria-labelledby="stack-story-heading"
    >
      <div className="stack-pin">
        <div className="wrap stack-head">
          <div className="stack-kicker">
            <span>Architecture in four strata</span>
            <h2 id="stack-story-heading" className="stack-heading">
              End to end, without handoffs<span>.</span>
            </h2>
          </div>
          <div
            className="stack-selector"
            role="group"
            aria-label="Engineering stack layers"
          >
            {layers.map((layer, i) => (
              <button
                key={layer.code}
                type="button"
                aria-pressed={active === i}
                onClick={() => selectLayer(i)}
              >
                <span>{layer.code}</span>
                {layer.title.replace('.', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="wrap stack-profiles-bar">
          <div
            className="stack-profile-group"
            role="group"
            aria-label="Project stack configurations"
          >
            {stackProfiles.map((p) => (
              <button
                key={p.id}
                type="button"
                className="stack-profile-pill"
                aria-pressed={profileId === p.id}
                onClick={() => setProfileId(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="stack-metaphor-note">
            Conceptual 4-layer model · workloads execute on FastAPI, Spring Boot,
            PostgreSQL &amp; AWS
          </span>
        </div>

        <div className="wrap stack-grid">
          <div className="stack-copy" key={`${baseLayer.code}-${profileId}`}>
            <p className="stack-tag">{baseLayer.tag}</p>
            <h3>{baseLayer.title}</h3>
            <p className="stack-summary">{shownSummary}</p>

            <div className="stack-responsibility">
              <span>Role in {profile.label}</span>
              <p>{shownResponsibility}</p>
            </div>

            <div className="stack-metrics">
              {shownMetrics.map((metric) => (
                <span key={metric}>{metric}</span>
              ))}
            </div>
            <ul className="stack-tools" aria-label="Layer technologies">
              {shownTools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>

            <div className="stack-links-row">
              <a
                href={shownEvidenceHref}
                target="_blank"
                rel="noreferrer"
                className="stack-evidence-link"
              >
                {shownEvidenceLabel} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              {profile.id !== 'overview' && onOpenSystem && (
                <button
                  type="button"
                  className="stack-arch-jump"
                  onClick={() => onOpenSystem(profile.id as SystemId)}
                >
                  Open {profile.label} study ↓
                </button>
              )}
            </div>
          </div>

          <div className="stack-stage-column">
            <div className="stack-stage">
              <Suspense
                fallback={<div className="stack-canvas-host" aria-hidden="true" />}
              >
                <StackScene3D
                  layers={layers}
                  active={active}
                  progress={progress}
                  profileId={profileId}
                  calm={calm}
                  explode={explode}
                  orbitYawDeg={orbitYaw}
                  orbitPitchDeg={orbitPitch}
                  tracing={tracing}
                  tracePhase={traceHop}
                  onOrbitChange={(yaw, pitch) => {
                    setOrbitYaw(yaw)
                    setOrbitPitch(pitch)
                  }}
                  onSelect={selectLayer}
                />
              </Suspense>
            </div>

            <div className="stack-machine-controls" aria-label="Stack inspection controls">
              <label className="stack-control-slider">
                <span>Explode · {explodePct}%</span>
                <input
                  type="range"
                  aria-label="Explode stack layers"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(e) => setExplode(Number(e.target.value) / 100)}
                />
              </label>

              <label className="stack-control-slider">
                <span>Orbit · {orbitYaw}°</span>
                <input
                  type="range"
                  aria-label="Orbit stack view"
                  min={-36}
                  max={36}
                  value={orbitYaw}
                  onChange={(e) => setOrbitYaw(Number(e.target.value))}
                />
              </label>

              <div className="stack-control-buttons">
                <button
                  type="button"
                  className="stack-ctrl-btn"
                  aria-pressed={tracing}
                  onClick={() => {
                    if (!tracing) {
                      setTraceHop(0)
                      setActive(0)
                    }
                    setTracing((v) => !v)
                  }}
                >
                  {tracing ? (
                    <>
                      <Square size={13} aria-hidden="true" /> Stop trace
                    </>
                  ) : (
                    <>
                      <Play size={13} aria-hidden="true" /> Trace request
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="stack-ctrl-btn is-quiet"
                  onClick={resetMachine}
                >
                  <RotateCcw size={13} aria-hidden="true" /> Reset view
                </button>
              </div>
            </div>

            {tracing && (
              <p className="stack-trace-readout" role="status">
                <strong>Trace active:</strong> {profile.traceSummary[traceHop]}
              </p>
            )}
          </div>
        </div>

        <div className="stack-ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx}>
                {item}
                <i />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
