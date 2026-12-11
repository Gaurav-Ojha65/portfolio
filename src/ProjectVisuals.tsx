import { useRef, useState } from 'react'
import { handPoints } from './data/architecture'

const civicSamples = [
  {
    id: 'card',
    label: 'Card dispute',
    category: 'Credit card · Billing dispute',
    trace: 'Sample preset · Audit txn committed · v2',
  },
  {
    id: 'credit',
    label: 'Credit report',
    category: 'Credit reporting · Bureau error',
    trace: 'Sample preset · Audit txn committed · v2',
  },
  {
    id: 'mortgage',
    label: 'Escrow check',
    category: 'Mortgage · Escrow servicing',
    trace: 'Sample preset · Audit txn committed · v2',
  },
] as const

const civicNodes = [
  'Citizen',
  'NLP triage',
  'Spring Boot',
  'PostgreSQL',
  'Review',
]

function CivicVisual() {
  const [sampleIdx, setSampleIdx] = useState(0)
  const [conflict, setConflict] = useState(false)
  const sample = civicSamples[sampleIdx]
  const activeStep = conflict ? 4 : 4

  return (
    <div className="stage-instrument">
      <div className="instrument-head">
        <span className="instrument-kicker">
          Illustrative simulation · Workflow preset
        </span>
        <div className="instrument-controls" role="group" aria-label="Complaint presets">
          {civicSamples.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="instrument-chip"
              aria-pressed={!conflict && sampleIdx === i}
              onClick={() => {
                setConflict(false)
                setSampleIdx(i)
              }}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            className="instrument-chip is-alert"
            aria-pressed={conflict}
            onClick={() => setConflict((c) => !c)}
          >
            Test HTTP 409
          </button>
        </div>
      </div>

      <div className="pipeline-bus" aria-hidden="true">
        {civicNodes.map((node, i) => (
          <div
            key={node}
            className={
              'pipeline-node' +
              (i <= activeStep ? ' is-lit' : '') +
              (conflict && i === 4 ? ' is-conflict' : '')
            }
          >
            <span className="node-dot" />
            <span>{node}</span>
          </div>
        ))}
      </div>

      <div className="instrument-readout" role="status" aria-live="polite">
        {conflict ? (
          <>
            <strong className="is-warn">HTTP 409 Conflict</strong>
            <span>Stale reviewer version rejected cleanly by JPA locking</span>
          </>
        ) : (
          <>
            <strong>{sample.category}</strong>
            <span>{sample.trace} · 8 classes benchmarked</span>
          </>
        )}
      </div>
    </div>
  )
}

function MortgageVisual() {
  const [tab, setTab] = useState<'shap' | 'stress'>('shap')
  const [shocked, setShocked] = useState(false)

  const bars = [
    { name: 'XGBoost', score: 0.9438, width: '94.38%' },
    { name: 'LightGBM', score: 0.9405, width: '94.05%' },
  ]

  return (
    <div className="stage-instrument">
      <div className="instrument-head">
        <span className="instrument-kicker">
          Evaluation ROC AUC · Illustrative factor view
        </span>
        <div className="instrument-controls" role="group" aria-label="Mortgage analytics view">
          <button
            type="button"
            className="instrument-chip"
            aria-pressed={tab === 'shap'}
            onClick={() => setTab('shap')}
          >
            ROC &amp; SHAP
          </button>
          <button
            type="button"
            className="instrument-chip"
            aria-pressed={tab === 'stress'}
            onClick={() => setTab('stress')}
          >
            10k Monte Carlo
          </button>
        </div>
      </div>

      {tab === 'shap' ? (
        <div className="mortgage-bars">
          {bars.map((b) => (
            <div key={b.name} className="roc-row">
              <span>{b.name}</span>
              <div className="roc-track" aria-hidden="true">
                <div className="roc-fill" style={{ width: b.width }} />
              </div>
              <b>{b.score.toFixed(4)}</b>
            </div>
          ))}
          <p className="instrument-meta">
            Paired with SHAP attribution weights, Fairlearn group checks &amp; PDF/OCR fallback.
          </p>
        </div>
      ) : (
        <div className="stress-panel">
          <div className="stress-head">
            <span>Illustrative 10,000-scenario curve</span>
            <button
              type="button"
              className="instrument-chip"
              aria-pressed={shocked}
              onClick={() => setShocked((s) => !s)}
            >
              {shocked ? 'Reset baseline' : 'Apply rate shock'}
            </button>
          </div>
          <svg viewBox="0 0 260 44" className="stress-curve" aria-hidden="true">
            <path
              d={
                shocked
                  ? 'M4 38 C 36 37, 68 30, 108 16 C 145 5, 192 22, 256 38'
                  : 'M4 38 C 44 37, 88 26, 134 10 C 176 4, 212 29, 256 38'
              }
              fill="none"
              stroke={shocked ? '#f0a672' : '#edbf77'}
              strokeWidth="2.2"
            />
          </svg>
          <p className="instrument-meta">
            {shocked
              ? 'Simulated shock profile: tail repayment pressure shifts rightward across 10k paths.'
              : 'Baseline distribution: stress-tests household income, rate and expense variance.'}
          </p>
        </div>
      )}
    </div>
  )
}

const handChains = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [0, 9, 10, 11, 12],
  [0, 13, 14, 15, 16],
  [0, 17, 18, 19, 20],
  [5, 9, 13, 17],
]

function AslVisual() {
  const [yaw, setYaw] = useState(-14)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const radians = (yaw * Math.PI) / 180

  const pts = handPoints.map(([x, y, z]) => {
    const rx = (x - 0.3) * Math.cos(radians) + (z + 0.06) * Math.sin(radians)
    const rz = -(x - 0.3) * Math.sin(radians) + (z + 0.06) * Math.cos(radians)
    const persp = 1 / (1 - rz * 1.1)
    return [90 + rx * 235 * persp, 60 + (y - 0.52) * 210 * persp, rz]
  })

  return (
    <div className="stage-instrument stage-instrument-asl">
      <div className="asl-mini-stage">
        <svg
          viewBox="0 0 180 116"
          className="asl-mini-svg"
          role="img"
          aria-label="Interactive 21-landmark Z gesture geometry (drag or step presets to rotate)"
          onPointerDown={(e) => {
            if (e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { x: e.clientX, angle: yaw }
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            const next = Math.round(
              Math.max(-90, Math.min(90, drag.current.angle + (e.clientX - drag.current.x) * 0.7)),
            )
            setYaw(next)
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
        >
          {handChains.map((chain, i) => (
            <polyline
              key={i}
              fill="none"
              stroke={i === 1 ? '#edbf77' : '#8da9b5'}
              strokeWidth={i === 1 ? 2.1 : 1.3}
              strokeLinejoin="round"
              points={chain.map((j) => pts[j].slice(0, 2).join(',')).join(' ')}
            />
          ))}
          {pts.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === 0 || i === 8 ? 3.5 : 2.1}
              fill={i === 0 || i === 8 ? '#edbf77' : '#f4f2ec'}
            />
          ))}
        </svg>

        <div className="asl-mini-info">
          <div className="instrument-head">
            <span className="instrument-kicker">21 landmarks → 63 normalized coords</span>
            <div className="instrument-controls">
              {[-36, -14, 34].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  className="instrument-chip"
                  aria-pressed={Math.abs(yaw - deg) <= 4}
                  onClick={() => setYaw(deg)}
                >
                  {deg > 0 ? '+' + deg : deg}°
                </button>
              ))}
            </div>
          </div>
          <p className="instrument-meta">
            Wrist-centered XYZ vectors feed PyTorch + J/Z motion detector → speech. Zero webcam requested in preview.
          </p>
        </div>
      </div>
    </div>
  )
}

function AwsVisual() {
  const [degradedA, setDegradedA] = useState(false)

  return (
    <div className="stage-instrument">
      <div className="instrument-head">
        <span className="instrument-kicker">
          Terraform 2-AZ topology · 30s health probes
        </span>
        <button
          type="button"
          className="instrument-chip"
          aria-pressed={degradedA}
          onClick={() => setDegradedA((v) => !v)}
        >
          {degradedA ? 'Restore Zone A' : 'Simulate AZ-A unhealthy'}
        </button>
      </div>
      <div className="aws-topology" aria-hidden="true">
        <span className="topo-node is-lit">Public ALB</span>
        <span className="topo-arrow">→</span>
        <span className={'topo-node' + (degradedA ? ' is-down' : ' is-lit')}>
          {degradedA ? 'EC2 Zone A (Out)' : 'EC2 Zone A'}
        </span>
        <span className="topo-arrow">+</span>
        <span className="topo-node is-lit">EC2 Zone B</span>
        <span className="topo-arrow">→</span>
        <span className="topo-node is-lit">Private RDS</span>
      </div>
      <p className="instrument-meta">
        {degradedA
          ? 'Two failed probes drain Zone A; ALB holds traffic on healthy private Nginx in Zone B.'
          : 'Bastion configures private Nginx instances via Ansible; private subnets egress over NAT.'}
      </p>
    </div>
  )
}

function CollegeVisual() {
  const [fallback, setFallback] = useState(false)

  return (
    <div className="stage-instrument">
      <div className="instrument-head">
        <span className="instrument-kicker">
          Next.js + Express + PostgreSQL predictor
        </span>
        <button
          type="button"
          className="instrument-chip"
          aria-pressed={fallback}
          onClick={() => setFallback((f) => !f)}
        >
          {fallback ? 'View cutoff mode' : 'Test fallback mode'}
        </button>
      </div>
      <p className="instrument-meta">
        {fallback
          ? 'Cutoff row missing → computes deterministic rank-fit match while keeping JWT shortlist active.'
          : 'Filters budget, location & placements → matches stored closing rank per branch/category.'}
      </p>
    </div>
  )
}

function BankerVisual() {
  const [cyclic, setCyclic] = useState(false)

  return (
    <div className="stage-instrument">
      <div className="instrument-head">
        <span className="instrument-kicker">
          OS deadlock safety &amp; memory policies
        </span>
        <button
          type="button"
          className="instrument-chip"
          aria-pressed={cyclic}
          onClick={() => setCyclic((c) => !c)}
        >
          {cyclic ? 'Show safe sequence' : 'Show Wait-For cycle'}
        </button>
      </div>
      <p className="instrument-meta">
        {cyclic
          ? 'Wait-For Graph flags cyclic dependency across blocked processes · Need exceeds Work.'
          : 'Safe sequence trace + Wait-For Graph + FIFO, LRU, Optimal and Clock page-replacement comparison.'}
      </p>
    </div>
  )
}

export default function ProjectVisuals({ id }: { id: string }) {
  switch (id) {
    case 'civic':
      return <CivicVisual />
    case 'mortgage':
      return <MortgageVisual />
    case 'asl':
      return <AslVisual />
    case 'aws':
      return <AwsVisual />
    case 'college':
      return <CollegeVisual />
    case 'banker':
      return <BankerVisual />
    default:
      return null
  }
}
