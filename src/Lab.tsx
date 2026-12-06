import { useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import {
  Activity,
  CheckCircle2,
  Crosshair,
  GitCommitHorizontal,
  HelpCircle,
  Layers,
  Network,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react'
import SpatialFigure from './SpatialFigure'
import NeuralExperiment from './NeuralExperiment'
import { useCalmMode } from './Navigation'
import './lab.css'

export type ExperimentId = 'classifier' | 'routing' | 'banker' | 'network'
type Point = { x: number; y: number }
type Sample = Point & { kind: 'A' | 'B' }
type Resources = [number, number, number]

const experiments: {
  id: ExperimentId
  label: string
  subtitle: string
  icon: typeof ShieldCheck
}[] = [
  {
    id: 'banker',
    label: 'Resource safety',
    subtitle: 'Banker’s algorithm',
    icon: Layers,
  },
  {
    id: 'classifier',
    label: 'ML classifier',
    subtitle: 'k-NN classification',
    icon: Crosshair,
  },
  {
    id: 'routing',
    label: 'Cloud routing',
    subtitle: 'Failover & load routing',
    icon: Server,
  },
  {
    id: 'network',
    label: 'Neural network',
    subtitle: 'Forward propagation',
    icon: Network,
  },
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
  const bVotes = nearest.length - aVotes
  const winVotes = Math.max(aVotes, bVotes)
  const voteSharePct = nearest.length
    ? Math.round((winVotes / nearest.length) * 100)
    : 0
  const maxNeighborDist = nearest.length ? nearest[nearest.length - 1].distance : 0
  const ringRadiusX = (maxNeighborDist / 100) * plot.width
  const ringRadiusY = (maxNeighborDist / 100) * plot.height

  const boundaryCells = useMemo(() => {
    const cols = 22
    const rows = 11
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
          <div>
            <span className="lab-exhibit-tag">EXHIBIT 02 // DECISION BOUNDARY</span>
            <h3>K-nearest neighbors</h3>
          </div>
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
              width={c.w + 0.5}
              height={c.h + 0.5}
              fill={
                c.kind === 'A'
                  ? 'rgba(237, 191, 119, 0.1)'
                  : 'rgba(124, 197, 224, 0.1)'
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
          {/* K-th neighbor search radius envelope */}
          {maxNeighborDist > 0 && (
            <ellipse
              cx={toX(point.x)}
              cy={toY(point.y)}
              rx={ringRadiusX}
              ry={ringRadiusY}
              className="knn-radius-ring"
            />
          )}
          {nearest.map((s) => (
            <line
              key={s.index}
              x1={toX(s.x)}
              y1={toY(s.y)}
              x2={toX(point.x)}
              y2={toY(point.y)}
              className={`glab-connector ${s.kind === 'A' ? 'vote-a' : 'vote-b'}`}
            />
          ))}
          {sampleList.map((s, i) =>
            s.kind === 'A' ? (
              <circle
                key={i}
                cx={toX(s.x)}
                cy={toY(s.y)}
                r="4.3"
                className="glab-sample-a"
              />
            ) : (
              <path
                key={i}
                transform={`translate(${toX(s.x)} ${toY(s.y)})`}
                d="M0 -5.2L5.2 0 0 5.2 -5.2 0Z"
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

        {/* Live local vote breakdown bar */}
        <div className="knn-vote-meter" aria-hidden="true">
          <div className="knn-meter-head">
            <span>Class A ({aVotes})</span>
            <span>Local k={k} Vote Split · {voteSharePct}% majority</span>
            <span>Class B ({bVotes})</span>
          </div>
          <div className="knn-meter-track">
            <i
              style={{
                width: `${nearest.length ? (aVotes / nearest.length) * 100 : 50}%`,
              }}
            />
          </div>
        </div>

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
            Query + k-neighborhood ring
          </span>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Educational k-NN surface (separate from CivicResolve’s TF-IDF Logistic
          Regression model). Move the query, add sample points, or tune k.
        </p>

        <div className="lab-hero-status" data-tone={winner === 'A' ? 'amber' : 'cyan'} role="status">
          <div className="lab-hero-copy">
            <span>Predicted class</span>
            <strong>
              Class {winner}
              <small>
                {winVotes} of {nearest.length} votes ({voteSharePct}% share)
              </small>
            </strong>
          </div>
          <span className="lab-status-pill is-safe">
            <Target size={13} aria-hidden="true" />
            {voteSharePct}% share
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <HelpCircle size={13} aria-hidden="true" />
              Why
            </span>
            <span className="lab-kv-val">
              Query ({point.x}, {point.y}) polls {k} closest neighbors (Class A {aVotes} : Class B {bVotes})
            </span>
            <span className="lab-kv-badge">r = {maxNeighborDist.toFixed(1)}</span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Activity size={13} aria-hidden="true" />
              Margin
            </span>
            <span className="lab-kv-val">
              {Math.abs(aVotes - bVotes) === 1
                ? 'Tight decision border — 1-vote swing flips prediction'
                : 'Clear local neighborhood cluster around query'}
            </span>
            <span className="lab-kv-badge">
              {Math.abs(aVotes - bVotes) === 1 ? 'Close border' : 'Clear cluster'}
            </span>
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
      </div>
    </div>
  )
}

function Routing() {
  const calm = useCalmMode()
  const [rate, setRate] = useState(80)
  const [zoneCap, setZoneCap] = useState(60)
  const [zones, setZones] = useState<[boolean, boolean]>([true, true])
  const active = zones.filter(Boolean).length
  const totalCapacity = active * zoneCap
  const handled = Math.min(rate, totalCapacity)
  const unserved = rate - handled
  const first = zones[0] ? Math.ceil(handled / Math.max(1, active)) : 0
  const traffic = [first, handled - first]
  const utilPct = totalCapacity > 0 ? Math.min(100, Math.round((handled / totalCapacity) * 100)) : 100

  function toggleZone(i: number) {
    setZones((current) =>
      i === 0 ? [!current[0], current[1]] : [current[0], !current[1]],
    )
  }

  const companionMsg =
    active === 0
      ? `Both AZ targets are offline — all ${rate} req/s are dropped with 0 active capacity.`
      : active === 1
        ? `Failover active: Zone ${zones[0] ? 'A' : 'B'} absorbs ${handled} req/s alone${unserved > 0 ? ` while ${unserved} req/s shed above its ${zoneCap} req/s limit` : ' within zone headroom'}.`
        : `Active-active load split distributes ${traffic[0]} req/s to Zone A and ${traffic[1]} req/s to Zone B (${totalCapacity} req/s ceiling).`

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">EXHIBIT 03 // MULTI-AZ FAILOVER</span>
            <h3>Multi-zone routing</h3>
          </div>
          <span>Simulation (illustrative model)</span>
        </div>
        <SpatialFigure
          units="requests"
          calm={calm}
          routingRate={rate}
          routingCap={zoneCap}
          unservedRate={unserved}
          columns={zones.map((online, i) => ({
            label: i === 0 ? 'Zone A' : 'Zone B',
            value: traffic[i],
            online,
          }))}
        />
        <div className="routing-util-wrap" aria-hidden="true">
          <div className="routing-util-meta">
            <span>Pool utilization · {utilPct}%</span>
            <span>
              {unserved > 0
                ? `${unserved} req/s shed (saturated)`
                : `${Math.max(0, totalCapacity - handled)} req/s headroom remaining`}
            </span>
          </div>
          <div className="routing-util-bar">
            <i
              style={{
                width: `${utilPct}%`,
                background: unserved > 0 ? '#f09474' : '#7cc5e0',
              }}
            />
          </div>
        </div>
        <div className="lab-sim-note">
          Simulated {zoneCap} req/s max per zone · {totalCapacity} req/s total
          capacity
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Illustrative availability-zone capacity simulation (not live cloud
          monitoring). Adjust traffic, zone limit or take a zone offline.
        </p>

        <div
          className="lab-hero-status"
          data-tone={unserved > 0 ? 'warn' : 'amber'}
          role="status"
        >
          <div className="lab-hero-copy">
            <span>Requests served</span>
            <strong>
              {handled} req/s<small>{unserved} unserved / s</small>
            </strong>
          </div>
          <span className={`lab-status-pill ${unserved > 0 ? 'is-warn' : 'is-safe'}`}>
            {unserved > 0 ? (
              <ShieldAlert size={13} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={13} aria-hidden="true" />
            )}
            {unserved > 0 ? 'Shedding load' : `${active}/2 AZ healthy`}
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Server size={13} aria-hidden="true" />
              Routing
            </span>
            <span className="lab-kv-val">{companionMsg}</span>
            <span className="lab-kv-badge">Cap {totalCapacity}/s</span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Activity size={13} aria-hidden="true" />
              Next
            </span>
            <span className="lab-kv-val">
              {unserved > 0
                ? 'Bring the offline zone online or widen Zone capacity to absorb queue shed.'
                : 'Take Zone A or B offline to test single-AZ saturation failover.'}
            </span>
          </div>
        </div>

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
  const calm = useCalmMode()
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
  const nextProc = !terminal ? sequence[step] : null
  const justReleasedProc = done.length ? done[done.length - 1] : null

  const outcome = terminal
    ? step === alloc.length
      ? 'Safe sequence found'
      : 'No safe sequence'
    : `P${sequence[step]} can finish`

  const prevStepEffect =
    justReleasedProc !== null
      ? `P${justReleasedProc} completed Need (${needMatrix[justReleasedProc].join('·')}) and returned Allocated (${alloc[justReleasedProc].join('·')}) into the pool → Available is now ${work.join(' / ')}.`
      : 'No resources returned yet. System holds initial Free Pool (' +
        activeAvailable.join(' / ') +
        ').'

  const currentWhy =
    nextProc !== null
      ? `P${nextProc} remaining Need (${needMatrix[nextProc].join('·')}) fits inside Available Work (${work.join('·')}).`
      : step === alloc.length
        ? 'All 5 processes completed cleanly without circular deadlock.'
        : 'Every waiting process needs more units than Work (' +
          work.join('·') +
          ') currently holds.'

  const nextLookahead =
    nextProc !== null
      ? `Running step will claim & release P${nextProc}’s Allocated (${alloc[nextProc].join('·')}), expanding Work to ${work.map((w, j) => w + alloc[nextProc][j]).join(' / ')}.`
      : 'Reset or edit Initial availability to test a different allocation schedule.'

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
          <div>
            <span className="lab-exhibit-tag">EXHIBIT 01 // DEADLOCK SAFETY</span>
            <h3>Banker’s algorithm</h3>
          </div>
          <span>3 resource types · Step {step}/{alloc.length}</span>
        </div>

        <SpatialFigure
          units="resources"
          stepKey={step}
          calm={calm}
          highlightProcs={alloc.length}
          activeProcIdx={nextProc}
          releasedProcIdx={justReleasedProc}
          columns={work.map((value, j) => ({
            label: ['A', 'B', 'C'][j],
            value,
            returned: justReleasedProc !== null ? alloc[justReleasedProc][j] : 0,
          }))}
        />

        {/* Visual 5-process readiness & Need <= Work comparison strip */}
        <div className="banker-process-strip" aria-label="Process readiness overview">
          {needMatrix.map((row, idx) => {
            const isDone = done.includes(idx)
            const isNext = nextProc === idx
            const isJustReleased = justReleasedProc === idx
            const fitsNow = !isDone && row.every((n, j) => n <= work[j])
            const stateTag = isDone
              ? 'Finished'
              : isNext
                ? 'Next'
                : fitsNow
                  ? 'Ready'
                  : terminal
                    ? 'Blocked'
                    : 'Waiting'
            return (
              <div
                key={idx}
                className={`banker-proc-chip ${isNext ? 'is-next' : ''} ${isDone ? 'is-done' : ''} ${isJustReleased ? 'is-just-released' : ''} ${!isDone && terminal ? 'is-deadlocked' : ''}`}
              >
                <div className="banker-proc-head">
                  <strong>P{idx}</strong>
                  <span>{stateTag}</span>
                </div>
                <small>Need {row.join('·')}</small>
                <small>Alloc {alloc[idx].join('·')}</small>
              </div>
            )
          })}
        </div>

        {/* Visual Need vs Available check for active candidate */}
        {nextProc !== null && (
          <div className="banker-fit-bar">
            <span>Check P{nextProc}:</span>
            {['A', 'B', 'C'].map((resLbl, j) => (
              <span key={resLbl} className="banker-fit-cell">
                {resLbl}: {needMatrix[nextProc][j]} ≤ {work[j]} ✓
              </span>
            ))}
            <span className="banker-fit-release">
              + returns ({alloc[nextProc].join('·')})
            </span>
          </div>
        )}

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
                <tr
                  key={i}
                  data-ready={sequence[step] === i}
                  data-done={done.includes(i) || undefined}
                >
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
          <span>Safe sequence</span>
          <strong className="glab-sequence-pills">
            {done.length
              ? done.map((i, idx) => (
                  <span key={i} className="glab-seq-node">
                    {idx > 0 && (
                      <span className="glab-seq-arrow" aria-hidden="true">
                        {' → '}
                      </span>
                    )}
                    <span className="glab-seq-pill">P{i}</span>
                  </span>
                ))
              : '—'}
          </strong>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Finish any process whose remaining needs fit available units. Each
          gold block represents a freed resource returning to the shared pool.
        </p>

        {/* Highlighted Hero Step Status Box */}
        <div
          className="lab-hero-status"
          data-tone={terminal && step < alloc.length ? 'warn' : 'amber'}
          role="status"
        >
          <div className="lab-hero-copy">
            <span>
              Current step · {step}/{alloc.length} · Available · {work.join(' / ')}
            </span>
            <strong>{outcome}</strong>
          </div>
          <span
            className={`lab-status-pill ${terminal && step < alloc.length ? 'is-warn' : 'is-safe'}`}
          >
            {terminal && step < alloc.length ? (
              <ShieldAlert size={13} aria-hidden="true" />
            ) : (
              <ShieldCheck size={13} aria-hidden="true" />
            )}
            {nextProc !== null
              ? 'Safe state'
              : terminal && step === alloc.length
                ? 'Verified safe'
                : 'Unsafe'}
          </span>
        </div>

        {/* Structured Analytical Companion (Why / Effect / Safe sequence / Next) */}
        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <HelpCircle size={13} aria-hidden="true" />
              Why
            </span>
            <span className="lab-kv-val">{currentWhy}</span>
            <span className="lab-kv-badge">
              {nextProc !== null
                ? `(${needMatrix[nextProc].join(',')}) ≤ (${work.join(',')})`
                : terminal && step === alloc.length
                  ? '5 / 5 done'
                  : 'Blocked'}
            </span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Layers size={13} aria-hidden="true" />
              Effect
            </span>
            <span className="lab-kv-val">{prevStepEffect}</span>
            <span
              className={`lab-kv-badge ${justReleasedProc !== null ? 'is-delta' : ''}`}
            >
              {justReleasedProc !== null
                ? `+${alloc[justReleasedProc].join(' / ')}`
                : 'Initial pool'}
            </span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <GitCommitHorizontal size={13} aria-hidden="true" />
              Next
            </span>
            <span className="lab-kv-val">{nextLookahead}</span>
          </div>
        </div>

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
            <Play size={13} fill="currentColor" aria-hidden="true" />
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
            <RotateCcw size={13} aria-hidden="true" />
            Reset
          </button>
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
  const calm = useCalmMode()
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
      data-calm={calm ? 'true' : undefined}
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
            Interactive systems laboratory: step-by-step deadlock avoidance,
            local decision boundaries, zone failover, and neural forward passes.
          </p>
        </div>

        <div className="glab-bench">
          <div
            role="tablist"
            aria-label="Engineering experiments"
            className="glab-tabs"
          >
            {experiments.map(({ id, label, subtitle, icon: Icon }, i) => (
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
                <span className="glab-tab-icon-wrap" aria-hidden="true">
                  <Icon size={16} className="glab-tab-icon" />
                </span>
                <span className="glab-tab-copy">
                  <strong>{label}</strong>
                  <small>{subtitle}</small>
                </span>
              </button>
            ))}
          </div>
          {items.map((Panel, i) => (
            <div
              key={experiments[i].id}
              role="tabpanel"
              className="glab-panel-wrap"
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
