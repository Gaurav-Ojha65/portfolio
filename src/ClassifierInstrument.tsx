import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { Activity, Eye, HelpCircle, Target } from 'lucide-react'
import { Disclosure } from './Disclosure'
import { useCalmMode } from './Navigation'
import {
  knnDatasetPresets as datasetPresets,
  knnDefaultSamples as defaultSamples,
  knnEvaluateCellFast,
  knnPredict,
  type Point,
  type Sample,
} from './lab/labMath'

export type { Point, Sample }
export { knnPredict }

// Equal 1:1 square mathematical box inside 420x400 SVG coordinate view
const plot = { x: 46, y: 18, size: 344 }
const toX = (x: number) => plot.x + (x / 100) * plot.size
const toY = (y: number) => plot.y + (1 - y / 100) * plot.size
const toPercent = (fraction: number) =>
  Math.min(100, Math.max(0, Math.round(100 * fraction)))

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
}) {
  const id = useId()
  return (
    <div className="glab-slider">
      <label htmlFor={id}>
        {label}
        <span>{value}</span>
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

export default function ClassifierInstrument({
  active = true,
  challengeMode = false,
}: {
  active?: boolean
  challengeMode?: boolean
}) {
  const calm = useCalmMode()
  const [presetId, setPresetId] = useState<'default' | 'crescent' | 'pockets'>('default')
  const [sampleList, setSampleList] = useState<Sample[]>(defaultSamples)
  const [point, setPoint] = useState<Point>({ x: 52, y: 49 })
  const [k, setK] = useState(3)
  const [clickMode, setClickMode] = useState<'query' | 'addA' | 'addB'>('query')
  const [showBoundary, setShowBoundary] = useState(true)
  const [showLinks, setShowLinks] = useState(true)
  const surfaceCanvasRef = useRef<HTMLCanvasElement>(null)
  const dragQuery = useRef(false)
  const lastSurfaceSigRef = useRef('')

  const resetClassifierChallenge = () => {
    setPresetId('default')
    setSampleList(defaultSamples)
    setPoint({ x: 51, y: 55 })
    setK(3)
    setClickMode('query')
  }

  useEffect(() => {
    if (challengeMode) resetClassifierChallenge()
  }, [challengeMode])

  const { nearest, fringe, aVotes, bVotes, isTie, winner } = knnPredict(
    point.x,
    point.y,
    sampleList,
    k,
  )
  const knnChallengeSolved =
    challengeMode &&
    !isTie &&
    winner === 'A' &&
    Math.hypot(point.x - 51, point.y - 55) <= 15
  const winVotes = winner === 'A' ? aVotes : bVotes
  const voteSharePct = nearest.length
    ? Math.round((winVotes / nearest.length) * 100)
    : 0
  const maxNeighborDist = nearest.length
    ? nearest[nearest.length - 1].distance
    : 0
  const ringRadiusPx = (maxNeighborDist / 100) * plot.size
  const activeIndices = new Set(nearest.map((n) => n.index))

  // Render high-resolution smooth decision contour surface onto 2D canvas
  useEffect(() => {
    const canvas = surfaceCanvasRef.current
    if (!canvas || !active) return
    const sig = `${showBoundary}|${k}|${sampleList.length}|${sampleList.map((s) => `${s.kind}${s.x},${s.y}`).join(';')}`
    if (lastSurfaceSigRef.current === sig) return
    lastSurfaceSigRef.current = sig
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gridN = 96
    canvas.width = gridN
    canvas.height = gridN
    if (!showBoundary) {
      ctx.clearRect(0, 0, gridN, gridN)
      return
    }

    const img = ctx.createImageData(gridN, gridN)
    const winnerField = new Uint8Array(gridN * gridN)
    const topDistSq = new Float64Array(k)
    const topIdx = new Int32Array(k)

    for (let py = 0; py < gridN; py++) {
      const yVal = (1 - (py + 0.5) / gridN) * 100
      for (let px = 0; px < gridN; px++) {
        const xVal = ((px + 0.5) / gridN) * 100
        const { margin, winnerIsA } = knnEvaluateCellFast(
          xVal,
          yVal,
          sampleList,
          k,
          topDistSq,
          topIdx,
        )
        const cellIdx = py * gridN + px
        winnerField[cellIdx] = winnerIsA ? 1 : 0

        // Smooth contoured probability margin bands matching tiebreaker polarity identically
        const quant = Math.round(Math.abs(margin) * 5) / 5
        const alpha = Math.round(16 + quant * 44)
        const idx = cellIdx * 4
        if (winnerIsA) {
          img.data[idx] = 235
          img.data[idx + 1] = 185
          img.data[idx + 2] = 104
          img.data[idx + 3] = alpha
        } else {
          img.data[idx] = 104
          img.data[idx + 1] = 188
          img.data[idx + 2] = 222
          img.data[idx + 3] = alpha
        }
      }
    }

    // Crisp anti-aliased boundary isoline
    for (let py = 0; py < gridN - 1; py++) {
      for (let px = 0; px < gridN - 1; px++) {
        const c = py * gridN + px
        const w0 = winnerField[c]
        const wx = winnerField[c + 1]
        const wy = winnerField[c + gridN]
        if (w0 !== wx || w0 !== wy) {
          const idx = c * 4
          img.data[idx] = 240
          img.data[idx + 1] = 243
          img.data[idx + 2] = 246
          img.data[idx + 3] = 115
        }
      }
    }

    ctx.putImageData(img, 0, 0)
  }, [sampleList, k, showBoundary, active])

  function projectPointer(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget
    const matrix = svg.getScreenCTM()
    if (!matrix) return null
    const cursor = svg.createSVGPoint()
    cursor.x = event.clientX
    cursor.y = event.clientY
    const p = cursor.matrixTransform(matrix.inverse())
    return {
      x: toPercent((p.x - plot.x) / plot.size),
      y: toPercent(1 - (p.y - plot.y) / plot.size),
    }
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return
    const nextPt = projectPointer(event)
    if (!nextPt) return
    if (clickMode === 'query') {
      dragQuery.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setPoint(nextPt)
    } else if (sampleList.length < 36) {
      const kind = clickMode === 'addA' ? 'A' : 'B'
      setSampleList((prev) => [...prev, { ...nextPt, kind }])
    }
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!dragQuery.current || clickMode !== 'query') return
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const nextPt = projectPointer(event)
    if (nextPt) setPoint(nextPt)
  }

  const selectPreset = (id: 'default' | 'crescent' | 'pockets') => {
    const found = datasetPresets.find((d) => d.id === id)
    if (!found) return
    setPresetId(id)
    setSampleList([...found.data])
    setPoint(id === 'default' ? { x: 52, y: 49 } : { x: 50, y: 50 })
    setClickMode('query')
  }

  return (
    <div className="glab-split">
      <div className="glab-display classifier-stage-card">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">
              EXHIBIT 02 // DECISION INSTRUMENT
            </span>
            <h3>K-nearest neighbors</h3>
          </div>
          <span>
            {sampleList.length} samples · k={k} · 1:1 Euclidean
          </span>
        </div>

        {/* Two-column internal scientific instrument bay: 1:1 coordinate plot + live neighbor inspector */}
        <div className="knn-stage-grid">
          <div className="knn-instrument-frame">
            <div className="knn-plot-shell">
              <canvas
                ref={surfaceCanvasRef}
                className="knn-boundary-canvas"
                aria-hidden="true"
              />
              <svg
                className="knn-vector-svg"
                viewBox="0 0 420 400"
                role="img"
                aria-label={`Classifier scatter plot. Point at ${point.x}, ${point.y}. Prediction is class ${winner}.`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => {
                  dragQuery.current = false
                }}
                onPointerCancel={() => {
                  dragQuery.current = false
                }}
              >
                {/* Plot perimeter box */}
                <rect
                  x={plot.x}
                  y={plot.y}
                  width={plot.size}
                  height={plot.size}
                  fill="none"
                  stroke="rgba(198, 220, 234, 0.24)"
                  strokeWidth="1"
                />

                {/* Scientific coordinate ticks & grid */}
                {[0, 20, 40, 60, 80, 100].map((n) => (
                  <g key={n}>
                    <path
                      d={`M${toX(n)} ${plot.y}V${toY(0)} M${plot.x} ${toY(n)}H${toX(100)}`}
                      className="glab-grid-line"
                    />
                    <text
                      x={toX(n)}
                      y={plot.y + plot.size + 15}
                      textAnchor="middle"
                      className="glab-axis"
                    >
                      {n}
                    </text>
                    <text
                      x={plot.x - 8}
                      y={toY(n) + 4}
                      textAnchor="end"
                      className="glab-axis"
                    >
                      {n}
                    </text>
                  </g>
                ))}
                <text
                  x={plot.x + plot.size / 2}
                  y="393"
                  textAnchor="middle"
                  className="knn-axis-title"
                >
                  Feature X
                </text>
                <text
                  x="14"
                  y={plot.y + plot.size / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 14 ${plot.y + plot.size / 2})`}
                  className="knn-axis-title"
                >
                  Feature Y
                </text>

                {/* True circular Euclidean k-neighbor radius ring */}
                {maxNeighborDist > 0 && (
                  <circle
                    cx={toX(point.x)}
                    cy={toY(point.y)}
                    r={ringRadiusPx}
                    className="knn-radius-ring"
                  />
                )}

                {/* Distance-ordered vote spokes */}
                {showLinks &&
                  nearest.map((s) => (
                    <line
                      key={s.index}
                      x1={toX(s.x)}
                      y1={toY(s.y)}
                      x2={toX(point.x)}
                      y2={toY(point.y)}
                      className={`glab-connector ${s.kind === 'A' ? 'vote-a' : 'vote-b'}`}
                    />
                  ))}

                {/* Next fringe samples entering if k increases */}
                {showLinks &&
                  fringe.map((s) => (
                    <circle
                      key={`fringe-${s.index}`}
                      cx={toX(s.x)}
                      cy={toY(s.y)}
                      r="8"
                      fill="none"
                      stroke="rgba(182, 206, 222, 0.24)"
                      strokeDasharray="2 3"
                    />
                  ))}

                {/* Highlight halo around selected k voters + all sample points */}
                {sampleList.map((s, i) => {
                  const isVoter = activeIndices.has(i)
                  return (
                    <g key={i}>
                      {isVoter && (
                        <circle
                          cx={toX(s.x)}
                          cy={toY(s.y)}
                          r="8.5"
                          fill="none"
                          stroke={
                            s.kind === 'A'
                              ? 'rgba(237, 191, 119, 0.65)'
                              : 'rgba(124, 197, 224, 0.65)'
                          }
                          strokeWidth="1.2"
                        />
                      )}
                      {s.kind === 'A' ? (
                        <circle
                          cx={toX(s.x)}
                          cy={toY(s.y)}
                          r={isVoter ? '5.2' : '4.5'}
                          className="glab-sample-a"
                        />
                      ) : (
                        <path
                          transform={`translate(${toX(s.x)} ${toY(s.y)})`}
                          d={
                            isVoter
                              ? 'M0 -6.2L6.2 0 0 6.2 -6.2 0Z'
                              : 'M0 -5.2L5.2 0 0 5.2 -5.2 0Z'
                          }
                          className="glab-sample-b"
                        />
                      )}
                    </g>
                  )
                })}

                {/* Movable query crosshair beacon + coordinate badge */}
                <g
                  transform={`translate(${toX(point.x)} ${toY(point.y)})`}
                  className={`glab-query ${!calm ? 'is-animated' : ''}`}
                >
                  <circle
                    r="11"
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1"
                  />
                  <circle r="6.5" />
                  <path d="M-15 0h7m16 0h7M0 -15v7m0 16v7" />
                </g>
              </svg>
            </div>
          </div>

          <aside className="knn-side-inspector" aria-label="Neighborhood inspector">
            <div className="knn-side-block">
              <span className="knn-side-kicker">VIEW OPTIONS</span>
              <button
                type="button"
                className="lab-mini-btn"
                aria-pressed={showBoundary}
                onClick={() => setShowBoundary((b) => !b)}
              >
                <Eye size={12} aria-hidden="true" />
                Boundary field
              </button>
              <button
                type="button"
                className="lab-mini-btn"
                aria-pressed={showLinks}
                onClick={() => setShowLinks((l) => !l)}
              >
                Neighbor links
              </button>
            </div>

            <div className="knn-side-block" role="group" aria-label="Sample datasets">
              <span className="knn-side-kicker">DATASET</span>
              {datasetPresets.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="lab-mini-btn"
                  aria-pressed={presetId === d.id}
                  onClick={() => selectPreset(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="knn-side-block">
              <span className="knn-side-kicker">ORDERED POLL (k={nearest.length})</span>
              <ol className="knn-ranked-list">
                {nearest.slice(0, 5).map((s, idx) => (
                  <li key={s.index} className={s.kind === 'A' ? 'is-a' : 'is-b'}>
                    <span>#{idx + 1} · {s.kind}</span>
                    <em>({s.x},{s.y}) d={s.distance.toFixed(1)}</em>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {/* Local Vote Distribution Meter + Distance-Ordered Inspector */}
        <div className="knn-vote-meter" aria-hidden="true">
          <div className="knn-meter-head">
            <span>Class A ({aVotes})</span>
            <span>
              Local k={nearest.length} vote share · {voteSharePct}%{' '}
              (not calibrated confidence)
            </span>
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
            Class A circle
          </span>
          <span>
            <i className="glab-key-b" />
            Class B diamond
          </span>
          <span>
            <i className="glab-key-q" />
            Query + radius r={maxNeighborDist.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="glab-controls">
        {challengeMode && (
          <div className="lab-challenge-card" aria-live="polite">
            <div className="lab-challenge-top">
              <span className="lab-challenge-kicker">
                CHALLENGE 02 · EXPLORE THE DECISION BOUNDARY
              </span>
              <span
                className={`lab-challenge-badge ${knnChallengeSolved ? 'is-solved' : ''}`}
              >
                {knnChallengeSolved
                  ? `Solved · Class A (${aVotes}A vs ${bVotes}B)`
                  : isTie
                    ? `Tie (${aVotes}A vs ${bVotes}B)`
                    : `Class ${winner} (${aVotes}A vs ${bVotes}B)`}
              </span>
            </div>
            <p className="lab-challenge-goal">
              Query (51, 55) starts at K=3 classified as Class B (1A · 2B). Change
              neighborhood size K (e.g. K=5 yields 3A · 2B) or add local samples so
              Class A wins near the boundary.
            </p>
            <p className="lab-challenge-feedback">
              {knnChallengeSolved
                ? `Nearest-neighbor vote flipped to Class A (${aVotes} of ${nearest.length} neighbors) — vote share reflects local sample counts only, NOT calibrated probability confidence.`
                : Math.hypot(point.x - 51, point.y - 55) > 15
                  ? 'Keep the query within 15 units of boundary point (51, 55); reset or drag closer to inspect boundary voting.'
                  : `Current K=${k} gives ${aVotes} Class A vs ${bVotes} Class B votes (neighbor fraction is NOT calibrated probability).`}
            </p>
            <div className="lab-challenge-actions">
              <button
                type="button"
                className="lab-challenge-reset"
                onClick={resetClassifierChallenge}
              >
                Reset challenge
              </button>
            </div>
          </div>
        )}

        <div
          className="lab-hero-status"
          data-tone={winner === 'A' ? 'amber' : 'cyan'}
          role="status"
        >
          <div className="lab-hero-copy">
            <span>
              Predicted class · Query ({point.x}, {point.y})
            </span>
            <strong>
              Class {winner}
              <small>
                {winVotes} of {nearest.length} votes ({voteSharePct}% local vote
                share)
                {isTie ? ' · Tie broken by #1 closest sample' : ''}
              </small>
            </strong>
          </div>
          <span className="lab-status-pill is-safe">
            <Target size={13} aria-hidden="true" />
            {aVotes}A : {bVotes}B
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <HelpCircle size={13} aria-hidden="true" />
              Radius
            </span>
            <span className="lab-kv-val">
              {nearest.length} nearest Euclidean neighbors
            </span>
            <span className="lab-kv-badge">r = {maxNeighborDist.toFixed(1)}</span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Activity size={13} aria-hidden="true" />
              Border
            </span>
            <span className="lab-kv-val">
              {Math.abs(aVotes - bVotes) <= 1 ? '1-vote boundary sensitivity' : 'Stable cluster majority'}
            </span>
            <span className="lab-kv-badge">
              {Math.abs(aVotes - bVotes) <= 1 ? 'Close border' : 'Clear cluster'}
            </span>
          </div>
          <Disclosure
            label="Voter list &amp; model note"
            variant="dark"
            className="lab-theory-disclosure"
          >
            <p className="lab-theory-line">
              Educational k-NN surface (distinct from CivicResolve’s TF-IDF Logistic Regression model).
            </p>
            <div className="lab-vote-trace">
              <span>Nearest voters: </span>
              {nearest.slice(0, 6).map((s, idx) => (
                <span key={s.index} className="lab-vote-chip">
                  #{idx + 1} {s.kind} ({s.x},{s.y} · d={s.distance.toFixed(1)})
                </span>
              ))}
            </div>
          </Disclosure>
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
              setPresetId('default')
              setSampleList(defaultSamples)
              setPoint({ x: 52, y: 49 })
              setK(3)
              setClickMode('query')
              setShowBoundary(true)
              setShowLinks(true)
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
