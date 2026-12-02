import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  handPoints,
  systemIds,
  systems,
  type SystemId,
} from './data/architecture'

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

function Walkthrough({ id }: { id: SystemId }) {
  const system = systems[id]
  const [index, setIndex] = useState(0)
  const [version, setVersion] = useState(1)
  const [review, setReview] = useState('')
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
  return (
    <div className="system-layout">
      <div className="system-art">
        <div className="drawing-caption">{system.caption}</div>
        {id === 'asl' ? (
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
          <div
            className={'drawing drawing-' + id}
            role="group"
            aria-label={system.name + ' workflow stages'}
          >
            {id === 'aws' && (
              <>
                <span className="vpc-label">VPC</span>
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
                const active = index === a || index === b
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
                      className={active ? 'path-active' : ''}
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
            {system.steps.map((s, i) => (
              <button
                key={s.label}
                style={{ left: s.at[0] + '%', top: s.at[1] + '%' }}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                {s.label}
              </button>
            ))}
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
  )
}

export default function Architecture({
  active,
  onSelect,
}: {
  active: SystemId
  onSelect: (id: SystemId) => void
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
          <p>Explore the decisions inside four projects.</p>
        </div>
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
        <Walkthrough key={active} id={active} />
      </div>
    </section>
  )
}
