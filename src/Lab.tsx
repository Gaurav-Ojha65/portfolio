import { useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import SpatialFigure from './SpatialFigure'
import NeuralExperiment from './NeuralExperiment'
import './lab.css'

export type ExperimentId = 'classifier' | 'routing' | 'banker' | 'network'
type Point = { x: number; y: number }
type Sample = Point & { kind: 'A' | 'B' }
type Resources = [number, number, number]

const experiments: { id: ExperimentId; label: string }[] = [
  { id: 'banker', label: 'Resource safety' },
  { id: 'classifier', label: 'ML classifier' },
  { id: 'routing', label: 'Cloud routing' },
  { id: 'network', label: 'Neural network' },
]

const initialClassA: Point[] = [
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
const initialClassB: Point[] = [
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
const defaultSamples: Sample[] = [
  ...initialClassA.map((p) => ({ ...p, kind: 'A' as const })),
  ...initialClassB.map((p) => ({ ...p, kind: 'B' as const })),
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

function knnPredict(x: number, y: number, list: readonly Sample[], k: number) {
  const ranked = list
    .map((s, index) => ({
      ...s,
      index,
      distance: Math.hypot(s.x - x, s.y - y),
    }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
  const nearest = ranked.slice(0, Math.min(k, ranked.length))
  const aVotes = nearest.filter((s) => s.kind === 'A').length
  const winner: 'A' | 'B' = aVotes > nearest.length / 2 ? 'A' : 'B'
  return { nearest, aVotes, winner }
}

function Classifier() {
  const [sampleList, setSampleList] = useState<Sample[]>(defaultSamples)
  const [point, setPoint] = useState<Point>({ x: 52, y: 49 })
  const [k, setK] = useState(3)
  const [clickMode, setClickMode] = useState<'query' | 'addA' | 'addB'>('query')

  const { nearest, aVotes, winner } = knnPredict(
    point.x,
    point.y,
    sampleList,
    k,
  )

  const boundaryCells = useMemo(() => {
    const cols = 18
    const rows = 9
    const cells: {
      x: number
      y: number
      w: number
      h: number
      kind: 'A' | 'B'
    }[] = []
    for (let cx = 0; cx < cols; cx++) {
      for (let cy = 0; cy < rows; cy++) {
        const px = ((cx + 0.5) / cols) * 100
        const py = ((cy + 0.5) / rows) * 100
        const { winner: cellWinner } = knnPredict(px, py, sampleList, k)
        cells.push({
          x: plot.x + (cx / cols) * plot.width,
          y: toY(((cy + 1) / rows) * 100),
          w: plot.width / cols,
          h: plot.height / rows,
          kind: cellWinner,
        })
      }
    }
    return cells
  }, [sampleList, k])

  function handleCanvasClick(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const cursor = svg.createSVGPoint()
    cursor.x = event.clientX
    cursor.y = event.clientY
    const p = cursor.matrixTransform(matrix.inverse())
    const nx = toPercent((p.x - plot.x) / plot.width)
    const ny = toPercent(1 - (p.y - plot.y) / plot.height)
    if (clickMode === 'query') {
      setPoint({ x: nx, y: ny })
    } else if (sampleList.length < 36) {
      const kind = clickMode === 'addA' ? 'A' : 'B'
      setSampleList((prev) => [...prev, { x: nx, y: ny, kind }])
    }
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>K-nearest neighbors</h3>
          <span>{sampleList.length} samples · educational lab</span>
        </div>
        <svg
          className="glab-plot"
          viewBox="0 0 480 252"
          role="img"
          aria-label={`Classifier scatter plot. Point at ${point.x}, ${point.y}. Prediction is class ${winner}.`}
          onPointerDown={(e) => {
            if (e.button === 0) handleCanvasClick(e)
          }}
        >
          {boundaryCells.map((c, idx) => (
            <rect
              key={idx}
              x={c.x}
              y={c.y}
              width={c.w + 0.4}
              height={c.h + 0.4}
              fill={
                c.kind === 'A'
                  ? 'rgba(237, 191, 119, 0.085)'
                  : 'rgba(124, 197, 224, 0.085)'
              }
            />
          ))}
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
          {sampleList.map((s, i) =>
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
            Query + shaded decision region
          </span>
        </div>
      </div>
      <div className="glab-controls">
        <p>
          Educational k-NN surface (separate from CivicResolve’s TF-IDF Logistic
          Regression model). Move the query, add sample points, or tune k.
        </p>

        <div
          className="lab-mode-row"
          role="group"
          aria-label="Canvas click action"
        >
          <button
            type="button"
            className="lab-mini-btn"
            aria-pressed={clickMode === 'query'}
            onClick={() => setClickMode('query')}
          >
            Move query
          </button>
          <button
            type="button"
            className="lab-mini-btn"
            aria-pressed={clickMode === 'addA'}
            onClick={() => setClickMode('addA')}
          >
            + Add Class A
          </button>
          <button
            type="button"
            className="lab-mini-btn"
            aria-pressed={clickMode === 'addB'}
            onClick={() => setClickMode('addB')}
          >
            + Add Class B
          </button>
          <button
            type="button"
            className="lab-mini-btn"
            onClick={() => {
              setSampleList(defaultSamples)
              setPoint({ x: 52, y: 49 })
              setK(3)
              setClickMode('query')
            }}
          >
            Reset samples
          </button>
        </div>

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
              {Math.max(aVotes, nearest.length - aVotes)} of {nearest.length}{' '}
              votes
            </small>
          </strong>
        </div>
        <div className="lab-vote-trace">
          <span>Nearest voters: </span>
          {nearest.slice(0, 5).map((s, idx) => (
            <span key={s.index} className="lab-vote-chip">
              #{idx + 1} {s.kind} (d={s.distance.toFixed(1)})
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function Routing() {
  const [rate, setRate] = useState(80)
  const [zoneCap, setZoneCap] = useState(60)
  const [zones, setZones] = useState<[boolean, boolean]>([true, true])
  const active = zones.filter(Boolean).length
  const handled = Math.min(rate, active * zoneCap)
  const first = zones[0] ? Math.ceil(handled / Math.max(1, active)) : 0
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
          <span>Simulation (illustrative model)</span>
        </div>
        <SpatialFigure
          units="requests"
          columns={zones.map((online, i) => ({
            label: i === 0 ? 'Zone A' : 'Zone B',
            value: traffic[i],
            online,
          }))}
        />
        <div className="lab-sim-note">
          Simulated {zoneCap} req/s max per zone · {active * zoneCap} req/s total
          capacity
        </div>
      </div>
      <div className="glab-controls">
        <p>
          Illustrative availability-zone capacity simulation (not live cloud
          monitoring). Adjust traffic, zone limit or take a zone offline.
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
        <Slider
          label="Zone capacity"
          value={zoneCap}
          min={40}
          max={100}
          step={10}
          suffix=" req/s"
          onChange={setZoneCap}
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
            <button
              type="button"
              onClick={() => {
                setRate(80)
                setZoneCap(60)
                setZones([true, true])
              }}
            >
              Reset routing
            </button>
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

const initialAllocation: Resources[] = [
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
const capacities: Resources[] = [
  [3, 3, 2],
  [0, 1, 0],
]

function safetyTrace(initial: Resources, allocMatrix: Resources[]) {
  const needMatrix = maximum.map((row, i) =>
    row.map((n, j) => n - allocMatrix[i][j]),
  )
  const work = [...initial]
  const sequence: number[] = []
  while (sequence.length < needMatrix.length) {
    const next = needMatrix.findIndex(
      (row, i) => !sequence.includes(i) && row.every((n, j) => n <= work[j]),
    )
    if (next === -1) break
    sequence.push(next)
    allocMatrix[next].forEach((value, j) => {
      work[j] += value
    })
  }
  return { sequence, needMatrix }
}

function Banker() {
  const [preset, setPreset] = useState(0)
  const [customAvailable, setCustomAvailable] = useState<Resources>([3, 3, 2])
  const [isCustom, setIsCustom] = useState(false)
  const [alloc, setAlloc] = useState<Resources[]>(() =>
    initialAllocation.map((r) => [...r] as Resources),
  )
  const [guardMsg, setGuardMsg] = useState('')
  const [step, setStep] = useState(0)

  const activeAvailable = isCustom ? customAvailable : capacities[preset]
  const { sequence, needMatrix } = safetyTrace(activeAvailable, alloc)
  const done = sequence.slice(0, step)
  const work = activeAvailable.map(
    (n, j) => n + done.reduce((sum, i) => sum + alloc[i][j], 0),
  )
  const terminal = step === sequence.length
  const outcome = terminal
    ? step === alloc.length
      ? 'Safe sequence found'
      : 'No safe sequence'
    : `P${sequence[step]} can finish`

  function updateAvail(idx: number, val: number) {
    const clamped = Math.max(0, Math.min(9, Math.round(val || 0)))
    setIsCustom(true)
    setStep(0)
    setGuardMsg('')
    setCustomAvailable((prev) => {
      const next = [...prev] as Resources
      next[idx] = clamped
      return next
    })
  }

  function updateAlloc(proc: number, res: number, val: number) {
    const maxAllowed = maximum[proc][res]
    if (val > maxAllowed || val < 0) {
      setGuardMsg(
        `P${proc} ${['A', 'B', 'C'][res]} allocation must stay between 0 and Max (${maxAllowed}).`,
      )
      return
    }
    setGuardMsg('')
    setStep(0)
    setAlloc((prev) =>
      prev.map((row, idx) =>
        idx === proc
          ? (row.map((v, rIdx) => (rIdx === res ? val : v)) as Resources)
          : row,
      ),
    )
  }

  const resetAll = (targetPreset = preset) => {
    setIsCustom(false)
    setPreset(targetPreset)
    setCustomAvailable([...capacities[targetPreset]] as Resources)
    setAlloc(initialAllocation.map((r) => [...r] as Resources))
    setGuardMsg('')
    setStep(0)
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>Banker’s algorithm</h3>
          <span>3 resource types</span>
        </div>
        <SpatialFigure
          units="resources"
          columns={work.map((value, j) => ({
            label: ['A', 'B', 'C'][j],
            value,
            returned: done.length ? alloc[done[done.length - 1]][j] : 0,
          }))}
        />
        <details className="allocation-details">
          <summary>Inspect process allocations</summary>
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
              {needMatrix.map((row, i) => (
                <tr key={i} data-ready={sequence[step] === i}>
                  <th scope="row">P{i}</th>
                  <td>
                    <div className="banker-cell-edit">
                      {[0, 1, 2].map((rIdx) => (
                        <input
                          key={rIdx}
                          type="number"
                          min={0}
                          max={maximum[i][rIdx]}
                          aria-label={`P${i} allocated ${['A', 'B', 'C'][rIdx]}`}
                          value={alloc[i][rIdx]}
                          onChange={(e) =>
                            updateAlloc(i, rIdx, Number(e.target.value))
                          }
                        />
                      ))}
                    </div>
                  </td>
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
          {guardMsg && (
            <p className="banker-guard-msg" role="alert">
              {guardMsg}
            </p>
          )}
        </details>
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
          Each block is one available unit. Newly released units appear in gold.
        </p>
        <fieldset className="glab-options">
          <legend>Initial availability (A, B, C)</legend>
          <div>
            {capacities.map((values, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={!isCustom && preset === i}
                onClick={() => resetAll(i)}
              >
                {values.join(' · ')}
              </button>
            ))}
          </div>
          <div className="banker-custom-row">
            {['A', 'B', 'C'].map((lbl, rIdx) => (
              <label key={lbl} className="banker-avail-input">
                <span>{lbl}</span>
                <input
                  type="number"
                  min={0}
                  max={9}
                  aria-label={`Edit available ${lbl}`}
                  value={activeAvailable[rIdx]}
                  onChange={(e) => updateAvail(rIdx, Number(e.target.value))}
                />
              </label>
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
            onClick={() => setStep((n) => Math.max(0, n - 1))}
          >
            Previous step
          </button>
          <button
            type="button"
            disabled={step === 0 && !isCustom && alloc === initialAllocation}
            onClick={() => resetAll(preset)}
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

export default function Lab({
  active,
  onSelect,
}: {
  active: ExperimentId
  onSelect: (id: ExperimentId) => void
}) {
  const selected = experiments.findIndex((item) => item.id === active)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prefix = useId()
  const items = [Banker, Classifier, Routing, NeuralExperiment]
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
    onSelect(experiments[next].id)
    tabRefs.current[next]?.focus()
  }
  return (
    <section
      id="experiments"
      className="glab"
      aria-labelledby={prefix + '-heading'}
      tabIndex={-1}
    >
      <span className="anchor-alias" id="lab" tabIndex={-1} />
      <div className="wrap">
        <div className="glab-heading" data-reveal>
          <div>
            <p className="overline">04 // INTERACTIVE LAB</p>
            <h2 className="display-title" id={prefix + '-heading'}>
              Experiments<span>.</span>
            </h2>
          </div>
          <p>
            Explore real-time calculations: deadlock safety, k-NN voting, zone
            capacity failover and neural activations.
          </p>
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
                onClick={() => onSelect(id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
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
      </div>
    </section>
  )
}
