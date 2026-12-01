import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import './lab.css'

type ExperimentId = 'classifier' | 'routing' | 'banker'
type Point = { x: number; y: number }
type Sample = Point & { kind: 'A' | 'B' }
type Resources = [number, number, number]

const experiments: { id: ExperimentId; label: string }[] = [
  { id: 'classifier', label: 'ML classifier' },
  { id: 'routing', label: 'Cloud routing' },
  { id: 'banker', label: 'Banker’s algorithm' },
]

function ExperimentIcon({ id }: { id: ExperimentId }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {id === 'classifier' ? (
        <>
          <path d="m6 6 11 5M6 18l11-6M6 8v8" />
          <circle cx="5" cy="5" r="2.3" />
          <circle cx="5" cy="19" r="2.3" />
          <circle cx="19" cy="11" r="2.3" />
        </>
      ) : id === 'routing' ? (
        <>
          <path d="M7 17H6a4 4 0 0 1-.8-7.9 6 6 0 0 1 11.6-1.2A4.6 4.6 0 0 1 18 17h-1M12 14v7m-3-3 3-4 3 4" />
        </>
      ) : (
        <>
          <rect x="3" y="3" width="6" height="6" rx="1" />
          <rect x="15" y="15" width="6" height="6" rx="1" />
          <path d="M12 6h6v6M6 12v6h6" />
        </>
      )}
    </svg>
  )
}

const classA: Point[] = [
  { x: 11, y: 26 },
  { x: 17, y: 42 },
  { x: 23, y: 22 },
  { x: 25, y: 51 },
  { x: 29, y: 35 },
  { x: 36, y: 61 },
  { x: 39, y: 43 },
  { x: 44, y: 22 },
  { x: 49, y: 53 },
  { x: 57, y: 31 },
]
const classB: Point[] = [
  { x: 37, y: 78 },
  { x: 49, y: 69 },
  { x: 55, y: 56 },
  { x: 61, y: 85 },
  { x: 68, y: 63 },
  { x: 70, y: 44 },
  { x: 77, y: 75 },
  { x: 81, y: 54 },
  { x: 86, y: 84 },
  { x: 91, y: 64 },
]
const samples: Sample[] = [
  ...classA.map((p) => ({ ...p, kind: 'A' as const })),
  ...classB.map((p) => ({ ...p, kind: 'B' as const })),
]
const plot = { x: 36, y: 18, width: 422, height: 206 }
const toX = (x: number) => plot.x + (x / 100) * plot.width
const toY = (y: number) => plot.y + (1 - y / 100) * plot.height
const toPercent = (fraction: number) =>
  Math.min(100, Math.max(0, Math.round(100 * fraction)))

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}) {
  const id = useId()
  return (
    <div className="glab-slider">
      <label htmlFor={id}>
        {label}
        <span>
          {value}
          {suffix}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function Classifier() {
  const [point, setPoint] = useState<Point>({ x: 52, y: 49 })
  const [k, setK] = useState(3)
  const ranked = samples
    .map((s, index) => ({
      ...s,
      index,
      distance: Math.hypot(s.x - point.x, s.y - point.y),
    }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
  const nearest = ranked.slice(0, k)
  const aVotes = nearest.filter((s) => s.kind === 'A').length
  const winner = aVotes > k / 2 ? 'A' : 'B'
  function place(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const cursor = svg.createSVGPoint()
    cursor.x = event.clientX
    cursor.y = event.clientY
    const p = cursor.matrixTransform(matrix.inverse())
    setPoint({
      x: toPercent((p.x - plot.x) / plot.width),
      y: toPercent(1 - (p.y - plot.y) / plot.height),
    })
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>K-nearest neighbors</h3>
          <span>20 samples</span>
        </div>
        <svg
          className="glab-plot"
          viewBox="0 0 480 252"
          role="img"
          aria-label={`Classifier scatter plot. Point at ${point.x}, ${point.y}. Prediction is class ${winner}.`}
          onPointerDown={(e) => {
            if (e.button === 0) place(e)
          }}
        >
          {[0, 25, 50, 75, 100].map((n) => (
            <g key={n}>
              <path
                d={`M${toX(n)} ${plot.y}V${toY(0)} M${plot.x} ${toY(n)}H${toX(100)}`}
                className="glab-grid-line"
              />
              <text
                x={toX(n)}
                y={242}
                textAnchor="middle"
                className="glab-axis"
              >
                {n}
              </text>
              <text
                x={25}
                y={toY(n) + 4}
                textAnchor="end"
                className="glab-axis"
              >
                {n}
              </text>
            </g>
          ))}
          {nearest.map((s) => (
            <line
              key={s.index}
              x1={toX(s.x)}
              y1={toY(s.y)}
              x2={toX(point.x)}
              y2={toY(point.y)}
              className="glab-connector"
            />
          ))}
          {samples.map((s, i) =>
            s.kind === 'A' ? (
              <circle
                key={i}
                cx={toX(s.x)}
                cy={toY(s.y)}
                r="4.2"
                className="glab-sample-a"
              />
            ) : (
              <path
                key={i}
                transform={`translate(${toX(s.x)} ${toY(s.y)})`}
                d="M0 -5L5 0 0 5 -5 0Z"
                className="glab-sample-b"
              />
            ),
          )}
          <g
            transform={`translate(${toX(point.x)} ${toY(point.y)})`}
            className="glab-query"
          >
            <circle r="8" />
            <path d="M-12 0h6m12 0h6M0 -12v6m0 12v6" />
          </g>
        </svg>
        <div className="glab-legend">
          <span>
            <i className="glab-key-a" />
            Class A
          </span>
          <span>
            <i className="glab-key-b" />
            Class B
          </span>
          <span>
            <i className="glab-key-q" />
            Query
          </span>
        </div>
      </div>
      <div className="glab-controls">
        <p>
          Place a query on the plot or use the sliders. Nearby samples vote on
          its class.
        </p>
        <Slider
          label="Feature X"
          value={point.x}
          onChange={(x) => setPoint((p) => ({ ...p, x }))}
        />
        <Slider
          label="Feature Y"
          value={point.y}
          onChange={(y) => setPoint((p) => ({ ...p, y }))}
        />
        <Slider
          label="Neighbors (k)"
          min={1}
          max={9}
          step={2}
          value={k}
          onChange={setK}
        />
        <div className="glab-result" role="status">
          <span>Predicted class</span>
          <strong>
            Class {winner}
            <small>
              {Math.max(aVotes, k - aVotes)} of {k} votes
            </small>
          </strong>
        </div>
      </div>
    </div>
  )
}

function Routing() {
  const [rate, setRate] = useState(80)
  const [zones, setZones] = useState<[boolean, boolean]>([true, true])
  const active = zones.filter(Boolean).length
  const handled = Math.min(rate, active * 60)
  const first = zones[0] ? Math.ceil(handled / active) : 0
  const traffic = [first, handled - first]
  function toggleZone(i: number) {
    setZones((current) =>
      i === 0 ? [!current[0], current[1]] : [current[0], !current[1]],
    )
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>Multi-zone routing</h3>
          <span>Capacity model</span>
        </div>
        <div className="glab-routing">
          <div className="glab-balancer">
            <ExperimentIcon id="routing" />
            <strong>Load balancer</strong>
            <span>{rate} req/s in</span>
          </div>
          <div className="glab-zones">
            {zones.map((healthy, i) => (
              <div
                className={`glab-zone ${healthy ? '' : 'glab-offline'}`}
                key={i}
              >
                <span>Zone {i === 0 ? 'A' : 'B'}</span>
                <strong>
                  {traffic[i]} <small>req/s</small>
                </strong>
                <span>{healthy ? 'Online' : 'Offline'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="glab-controls">
        <p>
          Each zone serves 60 requests per second. Change the load or take a
          zone offline to test failover.
        </p>
        <Slider
          label="Incoming traffic"
          value={rate}
          min={0}
          max={160}
          step={5}
          suffix=" req/s"
          onChange={setRate}
        />
        <fieldset className="glab-options">
          <legend>Zone availability</legend>
          <div>
            {zones.map((healthy, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={healthy}
                onClick={() => toggleZone(i)}
              >
                Zone {i === 0 ? 'A' : 'B'} · {healthy ? 'On' : 'Off'}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="glab-result" role="status">
          <span>Requests served</span>
          <strong>
            {handled} req/s<small>{rate - handled} unserved / s</small>
          </strong>
        </div>
      </div>
    </div>
  )
}

const allocation: Resources[] = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2],
]
const maximum: Resources[] = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3],
]
const need = maximum.map((row, i) => row.map((n, j) => n - allocation[i][j]))
const capacities: Resources[] = [
  [3, 3, 2],
  [0, 1, 0],
]
function safetyTrace(initial: Resources) {
  const work = [...initial]
  const sequence: number[] = []
  while (sequence.length < need.length) {
    const next = need.findIndex(
      (row, i) => !sequence.includes(i) && row.every((n, j) => n <= work[j]),
    )
    if (next === -1) break
    sequence.push(next)
    allocation[next].forEach((value, j) => {
      work[j] += value
    })
  }
  return sequence
}

function Banker() {
  const [preset, setPreset] = useState(0)
  const [step, setStep] = useState(0)
  const sequence = safetyTrace(capacities[preset])
  const done = sequence.slice(0, step)
  const work = capacities[preset].map(
    (n, j) => n + done.reduce((sum, i) => sum + allocation[i][j], 0),
  )
  const terminal = step === sequence.length
  const outcome = terminal
    ? step === allocation.length
      ? 'Safe sequence found'
      : 'No safe sequence'
    : `P${sequence[step]} can finish`
  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>Resource safety check</h3>
          <span>3 resource types</span>
        </div>
        <table className="glab-table">
          <caption className="glab-sr">
            Process allocation, remaining need, and completion state. Triples
            list resource types A, B and C.
          </caption>
          <thead>
            <tr>
              <th scope="col">Process</th>
              <th scope="col">Allocated</th>
              <th scope="col">Need</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {need.map((row, i) => (
              <tr key={i} data-ready={sequence[step] === i}>
                <th scope="row">P{i}</th>
                <td>{allocation[i].join(' · ')}</td>
                <td>{row.join(' · ')}</td>
                <td>
                  {done.includes(i)
                    ? 'Finished'
                    : row.every((n, j) => n <= work[j])
                      ? 'Ready'
                      : 'Waiting'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="glab-sequence">
          Sequence{' '}
          <strong>
            {done.length ? done.map((i) => 'P' + i).join(' → ') : '—'}
          </strong>
        </div>
      </div>
      <div className="glab-controls">
        <p>
          Finish a process whose remaining needs fit the available resources.
          Its allocation returns to the pool.
        </p>
        <fieldset className="glab-options">
          <legend>Initial availability (A, B, C)</legend>
          <div>
            {capacities.map((values, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={preset === i}
                onClick={() => {
                  setPreset(i)
                  setStep(0)
                }}
              >
                {values.join(' · ')}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="glab-step">
          <button
            className="glab-primary"
            type="button"
            disabled={terminal}
            onClick={() => setStep((n) => Math.min(sequence.length, n + 1))}
          >
            Run next step
          </button>
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep(0)}
          >
            Reset
          </button>
        </div>
        <div className="glab-result" role="status">
          <span>Available · {work.join(' / ')}</span>
          <strong>{outcome}</strong>
        </div>
      </div>
    </div>
  )
}

export default function Lab() {
  const [selected, setSelected] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prefix = useId()
  const items = [Classifier, Routing, Banker]
  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = (i + 1) % experiments.length
        break
      case 'ArrowLeft':
        next = (i + experiments.length - 1) % experiments.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = experiments.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    setSelected(next)
    tabRefs.current[next]?.focus()
  }
  return (
    <section id="lab" className="glab" aria-labelledby={`${prefix}-heading`}>
      <div className="glab-heading">
        <p className="glab-eyebrow">Engineering lab</p>
        <h2 id={`${prefix}-heading`}>
          Run an experiment<span>.</span>
        </h2>
      </div>
      <div className="glab-bench">
        <div
          role="tablist"
          aria-label="Engineering experiments"
          className="glab-tabs"
        >
          {experiments.map(({ id, label }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${prefix}-${id}`}
              aria-controls={`${prefix}-panel-${id}`}
              aria-selected={selected === i}
              tabIndex={selected === i ? 0 : -1}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <ExperimentIcon id={id} />
              {label}
            </button>
          ))}
        </div>
        {items.map((Panel, i) => (
          <div
            key={experiments[i].id}
            role="tabpanel"
            hidden={selected !== i}
            id={`${prefix}-panel-${experiments[i].id}`}
            aria-labelledby={`${prefix}-${experiments[i].id}`}
          >
            <Panel />
          </div>
        ))}
      </div>
    </section>
  )
}
