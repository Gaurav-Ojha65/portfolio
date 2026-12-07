import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import {
  handPoints,
  systemIds,
  systems,
  type SystemId,
} from './data/architecture'
import { projectBySlug, projects } from './data/projects'
import { Disclosure } from './Disclosure'

function HandStudy() {
  const [yaw, setYaw] = useState(-12)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const radians = (yaw * Math.PI) / 180
  const points = handPoints.map(([x, y, z]) => {
    const rx = (x - 0.3) * Math.cos(radians) + (z + 0.06) * Math.sin(radians)
    const rz = -(x - 0.3) * Math.sin(radians) + (z + 0.06) * Math.cos(radians)
    const persp = 1 / (1 - rz * 1.1)
    return [175 + rx * 500 * persp, 120 + (y - 0.52) * 455 * persp, rz]
  })
  const fingers = [
    [0, 1, 2, 3, 4],
    [0, 5, 6, 7, 8],
    [0, 9, 10, 11, 12],
    [0, 13, 14, 15, 16],
    [0, 17, 18, 19, 20],
    [5, 9, 13, 17],
  ]
  return (
    <figure className="hand-study">
      <svg
        viewBox="0 0 350 244"
        role="img"
        aria-label="Measured 21-landmark hand from a Z sample frame"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, angle: yaw }
        }}
        onPointerMove={(e) => {
          if (drag.current)
            setYaw(
              Math.round(
                Math.max(
                  -100,
                  Math.min(
                    100,
                    drag.current.angle + (e.clientX - drag.current.x) * 0.55,
                  ),
                ),
              ),
            )
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <g opacity="0.16" stroke="#85a2ad" strokeWidth="0.7" fill="none">
          <ellipse cx="175" cy="212" rx="115" ry="18" />
          <line x1="60" y1="212" x2="290" y2="212" strokeDasharray="3 4" />
        </g>
        {fingers.map((chain, i) => (
          <polyline
            key={i}
            fill="none"
            stroke={i === 1 ? '#f1c784' : '#9cb2bb'}
            strokeWidth={i === 1 ? 2.6 : 1.7}
            strokeLinejoin="round"
            points={chain.map((j) => points[j].slice(0, 2).join(',')).join(' ')}
          />
        ))}
        {points.map(([x, y, z], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === 0 || i === 8 ? 4.9 : 3.2}
            fill={i === 0 || i === 8 ? '#f1c784' : '#e1efef'}
            stroke="#223743"
            strokeWidth={1 + Math.max(0, z) * 3}
          />
        ))}
      </svg>
      <figcaption>
        <label>
          Rotate hand{' '}
          <input
            type="range"
            min="-100"
            max="100"
            value={yaw}
            onChange={(e) => setYaw(+e.target.value)}
          />
        </label>
        <output>{yaw}°</output>
      </figcaption>
    </figure>
  )
}

function Walkthrough({
  id,
  initialStep = 0,
  onOpenStudy,
}: {
  id: SystemId
  initialStep?: number
  onOpenStudy?: (slug: string, opener?: HTMLElement | null) => void
}) {
  const system = systems[id]
  const [index, setIndex] = useState(() =>
    Math.max(0, Math.min(system.steps.length - 1, initialStep)),
  )
  const [viewMode, setViewMode] = useState<'containers' | 'trace' | 'decisions'>(
    'containers',
  )
  const [specOpen, setSpecOpen] = useState(() => initialStep > 0)
  const [zoom, setZoom] = useState(1)
  const [version, setVersion] = useState(1)
  const [review, setReview] = useState('')
  const [awsFault, setAwsFault] = useState<'healthy' | 'ec2a' | 'rds'>('healthy')
  const [mortgageRule, setMortgageRule] = useState<'eligible' | 'blocked'>(
    'eligible',
  )

  useEffect(() => {
    setIndex(Math.max(0, Math.min(system.steps.length - 1, initialStep)))
    setSpecOpen(initialStep > 0)
  }, [id, initialStep, system.steps.length])

  function submitReview(submitted: number) {
    if (submitted !== version) {
      setReview('HTTP 409 · Reload the case before reviewing.')
      return
    }
    setVersion(version + 1)
    setReview(
      'Accepted · Case advanced from version ' +
      version +
      ' to ' +
      (version + 1) +
      '.',
    )
  }

  const step = system.steps[index]
  const linkedProject = projects.find((p) => p.id === id) ?? projectBySlug(id)
  return (
    <div className="arch-walkthrough-wrap">
      <div className="arch-c4-overview">
        <Disclosure
          label="System overview & scope"
          variant="light"
          className="arch-overview-disclosure"
        >
          <p>{system.overview}</p>
          <span className="arch-scope-badge">{system.implementationNote}</span>
        </Disclosure>
        {linkedProject && onOpenStudy && (
          <button
            type="button"
            className="arch-study-jump"
            onClick={(e) => onOpenStudy(linkedProject.slug, e.currentTarget)}
          >
            Open {linkedProject.title} case study <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="system-layout">
        <div className="system-art">
          <div className="arch-art-bar">
            <div className="drawing-caption">{system.caption}</div>
            {id !== 'asl' ? (
              <div className="arch-art-controls">
                <div
                  className="arch-view-toggle"
                  role="group"
                  aria-label="Diagram abstraction level"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === 'containers'}
                    onClick={() => setViewMode('containers')}
                  >
                    Containers
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'trace'}
                    onClick={() => setViewMode('trace')}
                  >
                    Dynamic trace
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'decisions'}
                    onClick={() => setViewMode('decisions')}
                  >
                    Decisions & Deploy
                  </button>
                </div>
                {viewMode !== 'decisions' && (
                  <div
                    className="arch-zoom-controls"
                    role="group"
                    aria-label="Topology zoom controls"
                  >
                    <button
                      type="button"
                      aria-label="Zoom out diagram"
                      disabled={zoom <= 0.85}
                      onClick={() =>
                        setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))
                      }
                    >
                      <Minus size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Reset diagram zoom ${Math.round(zoom * 100)}%`}
                      onClick={() => setZoom(1)}
                    >
                      {Math.round(zoom * 100)}%
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom in diagram"
                      disabled={zoom >= 1.3}
                      onClick={() =>
                        setZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))))
                      }
                    >
                      <Plus size={13} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="arch-art-controls">
                <div
                  className="arch-view-toggle"
                  role="group"
                  aria-label="Pipeline view mode"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode !== 'decisions'}
                    onClick={() => setViewMode('containers')}
                  >
                    3D Landmarks
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'decisions'}
                    onClick={() => setViewMode('decisions')}
                  >
                    Decisions & Deploy
                  </button>
                </div>
              </div>
            )}
          </div>

          {viewMode === 'decisions' ? (
            <div className="arch-decisions-panel" role="region" aria-label={`${system.name} deployment and architecture decisions`}>
              {system.deploymentNote && (
                <div className="arch-deploy-card">
                  <span className="arch-c4-tag">DEPLOYMENT &amp; RUNTIME TOPOLOGY</span>
                  <p>{system.deploymentNote}</p>
                </div>
              )}
              <div className="arch-decision-list">
                <span className="arch-c4-tag">KEY ARCHITECTURE DECISIONS</span>
                {system.decisions.map((item) => (
                  <article key={item.decision} className="arch-decision-item">
                    <h3>{item.decision}</h3>
                    <p>{item.rationale}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : id === 'asl' ? (
            <>
              <HandStudy />
              <div
                className="hand-steps"
                role="group"
                aria-label="Recognition pipeline"
              >
                {system.steps.map((s, i) => (
                  <button
                    key={s.label}
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="drawing-viewport">
              <div
                className={'drawing drawing-' + id}
                style={{ transform: `scale(${zoom})` }}
                role="group"
                aria-label={system.name + ' workflow stages'}
              >
                {id === 'aws' && (
                  <>
                    <span className="vpc-label">VPC · Dual Availability Zones</span>
                    <div className="az az-a">Zone A</div>
                    <div className="az az-b">Zone B</div>
                    <span className="subnet-name subnet-public">
                      Public subnets
                    </span>
                    <span className="subnet-name subnet-private">
                      Private subnets
                    </span>
                  </>
                )}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {system.paths.map(([a, b], i) => {
                    const [x, y] = system.steps[a].at,
                      [tx, ty] = system.steps[b].at
                    const isFaultEdge =
                      id === 'aws' &&
                      ((awsFault === 'ec2a' && (a === 1 || b === 1)) ||
                        (awsFault === 'rds' && (a === 3 || b === 3)))
                    const active = !isFaultEdge && (index === a || index === b)
                    const d =
                      Math.abs(y - ty) < 1
                        ? 'M ' + x + ' ' + y + ' L ' + tx + ' ' + ty
                        : 'M ' +
                        x +
                        ' ' +
                        y +
                        ' C ' +
                        x +
                        ' ' +
                        (y + ty) / 2 +
                        ' ' +
                        tx +
                        ' ' +
                        (y + ty) / 2 +
                        ' ' +
                        tx +
                        ' ' +
                        ty
                    return (
                      <g key={i}>
                        <path
                          d={d}
                          className={
                            isFaultEdge
                              ? 'path-fault'
                              : active
                                ? 'path-active'
                                : ''
                          }
                          vectorEffect="non-scaling-stroke"
                        />
                        {active && (
                          <circle r="1.4" className="flow-orb">
                            <animateMotion
                              dur="2.1s"
                              repeatCount="indefinite"
                              path={d}
                            />
                          </circle>
                        )}
                      </g>
                    )
                  })}
                </svg>

                {viewMode === 'trace' &&
                  system.paths.map(([a, b, edgeLabel], i) => {
                    const activeEdge = index === a || index === b
                    if (!activeEdge) return null
                    const [x1, y1] = system.steps[a].at
                    const [x2, y2] = system.steps[b].at
                    const t = i % 2 === 0 ? 0.38 : 0.62
                    const px = x1 + (x2 - x1) * t
                    let py = y1 + (y2 - y1) * t
                    if (Math.abs(py - 33) < 6) py = 25
                    if (Math.abs(py - 59) < 6) py = 66.5
                    return (
                      <span
                        key={edgeLabel + i}
                        className="arch-edge-badge"
                        style={{
                          left: px.toFixed(1) + '%',
                          top: py.toFixed(1) + '%',
                        }}
                      >
                        {edgeLabel}
                      </span>
                    )
                  })}

                {system.steps.map((s, i) => {
                  const isFaultNode =
                    id === 'aws' &&
                    ((awsFault === 'ec2a' && i === 1) ||
                      (awsFault === 'rds' && i === 3))
                  return (
                    <button
                      key={s.label}
                      data-fault={isFaultNode ? 'true' : undefined}
                      style={{ left: s.at[0] + '%', top: s.at[1] + '%' }}
                      aria-pressed={i === index}
                      onClick={() => {
                        setIndex(i)
                        setSpecOpen(true)
                      }}
                    >
                      {s.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <div className="system-reading">
          <div className="system-pager">
            <span>
              Step {index + 1} of {system.steps.length}
            </span>
            <div>
              <button
                className="icon-button"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
                aria-label="Previous architecture step"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button"
                disabled={index === system.steps.length - 1}
                onClick={() => setIndex(index + 1)}
                aria-label="Next architecture step"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div
            key={step.label}
            className="step-prose"
            aria-live="polite"
            aria-atomic="true"
          >
            <h3>{step.heading}</h3>
            <p>{step.note}</p>
            <div className="arch-node-chip-row">
              <span>{step.container}</span>
              <span>{step.technology}</span>
            </div>
            <Disclosure
              label="Component I/O &amp; failure spec"
              expanded={specOpen}
              onToggle={setSpecOpen}
              variant="light"
              className="arch-spec-disclosure"
            >
              <dl className="arch-c4-spec">
                <div>
                  <dt>Container</dt>
                  <dd>{step.container}</dd>
                </div>
                <div>
                  <dt>Technology</dt>
                  <dd>{step.technology}</dd>
                </div>
                <div>
                  <dt>Inputs</dt>
                  <dd>{step.inputs}</dd>
                </div>
                <div>
                  <dt>Outputs</dt>
                  <dd>{step.outputs}</dd>
                </div>
                <div>
                  <dt>Dependencies</dt>
                  <dd>{step.dependencies}</dd>
                </div>
                <div>
                  <dt>Boundary</dt>
                  <dd>{step.boundary}</dd>
                </div>
                <div className="arch-c4-full">
                  <dt>Failure scenario</dt>
                  <dd>{step.failureScenario}</dd>
                </div>
              </dl>
            </Disclosure>
          </div>

          {id === 'civic' && index === 4 && (
            <div className="review-demo">
              <p>Simulate a review · stored version {version}</p>
              <button onClick={() => submitReview(version)}>
                Current version
              </button>
              <button onClick={() => submitReview(version - 1)}>
                Stale version
              </button>
              <p role="status">{review}</p>
            </div>
          )}

          {id === 'aws' && (
            <div className="review-demo arch-fault-box">
              <p>Representative topology failure mode (Terraform config):</p>
              <div className="arch-fault-btns">
                <button
                  type="button"
                  aria-pressed={awsFault === 'healthy'}
                  onClick={() => setAwsFault('healthy')}
                >
                  Healthy 2-AZ
                </button>
                <button
                  type="button"
                  aria-pressed={awsFault === 'ec2a'}
                  onClick={() => setAwsFault('ec2a')}
                >
                  Fail EC2 · A
                </button>
                <button
                  type="button"
                  aria-pressed={awsFault === 'rds'}
                  onClick={() => setAwsFault('rds')}
                >
                  Single-AZ RDS
                </button>
                {awsFault !== 'healthy' && (
                  <button
                    type="button"
                    onClick={() => setAwsFault('healthy')}
                  >
                    Reset
                  </button>
                )}
              </div>
              <p role="status">
                {awsFault === 'healthy'
                  ? 'ALB splits checks across private EC2 · A and EC2 · B every 30s.'
                  : awsFault === 'ec2a'
                    ? 'After 2 failed 30s health probes, Public ALB stops sending traffic to EC2 · A and drains via EC2 · B.'
                    : 'Default terraform/rds.tf runs single-AZ MySQL; enabling Multi-AZ standby adds cross-zone failover.'}
              </p>
            </div>
          )}

          {id === 'mortgage' && (
            <div className="review-demo arch-fault-box">
              <p>Deterministic eligibility gate vs ML boundary:</p>
              <div className="arch-fault-btns">
                <button
                  type="button"
                  aria-pressed={mortgageRule === 'eligible'}
                  onClick={() => setMortgageRule('eligible')}
                >
                  Rule pass
                </button>
                <button
                  type="button"
                  aria-pressed={mortgageRule === 'blocked'}
                  onClick={() => setMortgageRule('blocked')}
                >
                  Policy fail
                </button>
              </div>
              <p role="status">
                {mortgageRule === 'eligible'
                  ? 'Eligibility rules pass -> FastAPI evaluates XGBoost / LightGBM risk score + SHAP attributions.'
                  : 'Hard lending rule failed -> Application blocked with explicit policy reasons without overriding via ML.'}
              </p>
            </div>
          )}

          <a
            className="text-evidence"
            href={step.source}
            target="_blank"
            rel="noreferrer"
          >
            Inspect source
          </a>
          {system.archive && (
            <details className="arch-archive">
              <summary>Original design drawing</summary>
              <p>{system.archiveNote}</p>
              <a href={system.archive} target="_blank" rel="noreferrer">
                Open original drawing
              </a>
            </details>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Architecture({
  active,
  onSelect,
  stepIndex,
  explorationTag,
  onOpenStudy,
}: {
  active: SystemId
  onSelect: (id: SystemId) => void
  stepIndex?: number
  explorationTag?: string
  onOpenStudy?: (slug: string, opener?: HTMLElement | null) => void
}) {
  return (
    <section
      id="architecture"
      className="systems-section"
      tabIndex={-1}
      aria-labelledby="systems-title"
    >
      <div className="wrap">
        <div className="section-line" data-reveal>
          <div>
            <p className="overline">03 // SYSTEM STUDIES</p>
            <h2 className="display-title" id="systems-title">
              System studies<span>.</span>
            </h2>
          </div>
          <p>
            Interactive C4 diagrams, traces and failure checks across four systems.
          </p>
        </div>
        {explorationTag && (
          <p className="section-intel-banner is-light" aria-label="Active guided exploration">
            <span>Guided exploration active:</span>
            <strong>{explorationTag}</strong>
          </p>
        )}
        <div
          className="system-nav"
          role="group"
          aria-label="Architecture studies"
        >
          {systemIds.map((id) => (
            <button
              key={id}
              aria-pressed={id === active}
              onClick={() => onSelect(id)}
            >
              {systems[id].name}
            </button>
          ))}
        </div>
        <Walkthrough
          key={active}
          id={active}
          initialStep={stepIndex ?? 0}
          onOpenStudy={onOpenStudy}
        />
      </div>
    </section>
  )
}
