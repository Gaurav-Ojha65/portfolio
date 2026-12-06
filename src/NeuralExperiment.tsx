import { useEffect, useMemo, useState } from 'react'
import { Activity, GitCommitHorizontal, Zap } from 'lucide-react'
import { useCalmMode } from './Navigation'

const inputWeights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
] as const

const hiddenBias = -0.5
const outBias = -1.3
const defaultOutputWeights = [1.6, -0.9, 0.8, 1.1]
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

export default function NeuralExperiment({
  challengeMode = false,
}: {
  challengeMode?: boolean
}) {
  const calm = useCalmMode()
  const [signals, setSignals] = useState<number[]>([1, 0, 1])
  const [outWeights, setOutWeights] = useState<number[]>(defaultOutputWeights)
  const [inspectHidden, setInspectHidden] = useState(0)
  const [lastEvent, setLastEvent] = useState(
    'Baseline forward pass with Inputs 1 & 3 active.',
  )

  const resetNeuralChallenge = () => {
    setSignals([0, 1, 0])
    setOutWeights(defaultOutputWeights)
    setInspectHidden(0)
    setLastEvent(
      'Challenge 04 scenario loaded: Inputs [0, 1, 0] give baseline σ(z)=0.305.',
    )
  }

  useEffect(() => {
    if (challengeMode) resetNeuralChallenge()
  }, [challengeMode])

  const hiddenPre = inputWeights.map(
    (row) => row.reduce((sum, w, i) => sum + signals[i] * w, hiddenBias),
  )
  const hidden = hiddenPre.map(sigmoid)
  const outPre = hidden.reduce((sum, h, i) => sum + h * outWeights[i], outBias)
  const score = sigmoid(outPre)
  const contributions = hidden.map((h, i) => h * outWeights[i])

  const inputX = 72
  const hiddenX = 228
  const outX = 398
  const outY = 152
  const inputY = [72, 152, 232]
  const hiddenY = [58, 122, 186, 250]

  const toggleInput = (i: number) => {
    setSignals((before) => {
      const next = before.map((v, n) => (n === i ? (v > 0 ? 0 : 1) : v))
      setLastEvent(
        `Input ${i + 1} switched to ${next[i].toFixed(1)}, updating hidden logits & sigmoid operating point.`,
      )
      return next
    })
  }

  const maxAbsContrib = Math.max(0.35, ...contributions.map((c) => Math.abs(c)))
  const confidencePct = Math.round(score * 100)

  // Embedded live sigmoid curve σ(z) over z ∈ [-4, +4] in right instrument bay
  const sigBox = { x: 468, y: 58, w: 112, h: 174 }
  const sigPathD = useMemo(() => {
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const z = -4 + (i / 40) * 8
      const sVal = sigmoid(z)
      const px = sigBox.x + (i / 40) * sigBox.w
      const py = sigBox.y + (1 - sVal) * sigBox.h
      pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
    }
    return pts.join(' ')
  }, [sigBox.h, sigBox.w, sigBox.x, sigBox.y])

  const clampedZ = Math.max(-4, Math.min(4, outPre))
  const opDotX = sigBox.x + ((clampedZ + 4) / 8) * sigBox.w
  const opDotY = sigBox.y + (1 - score) * sigBox.h

  const gaugeCircumference = 2 * Math.PI * 22
  const outCircumference = 2 * Math.PI * 30

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">
              EXHIBIT 04 // SIGNAL PROPAGATION MACHINE
            </span>
            <h3>Forward pass</h3>
          </div>
          <span>3 inputs · 4 hidden · sigmoid transfer</span>
        </div>

        <svg
          className="network-plot neural-machine-svg"
          viewBox="0 0 600 296"
          role="img"
          aria-label={'Neural network with output ' + score.toFixed(3)}
        >
          <defs>
            <radialGradient id="nn-out-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(237, 191, 119, 0.42)" />
              <stop offset="55%" stopColor="rgba(124, 197, 224, 0.14)" />
              <stop offset="100%" stopColor="rgba(237, 191, 119, 0)" />
            </radialGradient>
            <linearGradient id="nn-core-lit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffebb9" />
              <stop offset="100%" stopColor="#df9f44" />
            </linearGradient>
            <linearGradient id="nn-board" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(22, 36, 48, 0.65)" />
              <stop offset="100%" stopColor="rgba(10, 17, 24, 0.72)" />
            </linearGradient>
          </defs>

          {/* Precision layer substrate bays */}
          <rect
            x="16"
            y="14"
            width="426"
            height="270"
            rx="12"
            fill="url(#nn-board)"
            stroke="rgba(190, 214, 228, 0.12)"
          />
          <rect
            x="452"
            y="14"
            width="136"
            height="270"
            rx="12"
            fill="url(#nn-board)"
            stroke="rgba(190, 214, 228, 0.14)"
          />

          {/* Column Labels */}
          <text x="72" y="25" textAnchor="middle" className="nn-col-label">
            INPUTS
          </text>
          <text x="228" y="25" textAnchor="middle" className="nn-col-label">
            HIDDEN CORES (σ)
          </text>
          <text x="398" y="25" textAnchor="middle" className="nn-col-label">
            OUTPUT
          </text>
          <text x="520" y="25" textAnchor="middle" className="nn-col-label">
            SIGMOID σ(z)
          </text>

          {/* Soft glow behind output neuron scaled subtly by output activation */}
          <circle
            cx={outX}
            cy={outY}
            r={38 + score * 24}
            fill="url(#nn-out-glow)"
          />

          {/* Input -> Hidden & Hidden -> Output Cubic Bezier Synaptic Filaments */}
          {hidden.map((h, j) => {
            const focused = j === inspectHidden
            const wOut = outWeights[j]
            const outNeg = wOut < 0
            const outW = 1 + Math.min(3.4, Math.abs(wOut) * 1.45 * h)
            const c1x = hiddenX + 66
            const c2x = outX - 66
            return (
              <g key={j}>
                {signals.map((sig, i) => {
                  const wIn = inputWeights[j][i]
                  const activeSig = sig > 0.05
                  const neg = wIn < 0
                  const mx = (inputX + hiddenX) / 2
                  const d = `M ${inputX + 16} ${inputY[i]} C ${mx} ${inputY[i]}, ${mx} ${hiddenY[j]}, ${hiddenX - 20} ${hiddenY[j]}`
                  return (
                    <g key={i}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          activeSig
                            ? neg
                              ? focused
                                ? '#f6a78b'
                                : 'rgba(240, 158, 125, 0.62)'
                              : focused
                                ? '#ffe09b'
                                : 'rgba(237, 191, 119, 0.56)'
                            : 'rgba(170, 194, 210, 0.14)'
                        }
                        strokeWidth={
                          activeSig
                            ? (focused ? 1.5 : 0.9) + Math.abs(wIn) * 0.95
                            : 0.75
                        }
                        strokeDasharray={
                          neg ? '5 4' : activeSig && !calm ? '8 14' : undefined
                        }
                        className={
                          activeSig && !calm && !neg
                            ? 'nn-signal-edge'
                            : undefined
                        }
                      />
                      {/* Weight annotation pill along focused neuron's incoming fibers */}
                      {focused && (
                        <g
                          transform={`translate(${(inputX + 54 + i * 18).toFixed(1)}, ${(inputY[i] + (hiddenY[j] - inputY[i]) * (0.28 + i * 0.14)).toFixed(1)})`}
                        >
                          <rect
                            x="-16"
                            y="-8"
                            width="32"
                            height="14"
                            rx="4"
                            fill="#0d1720"
                            fillOpacity="0.92"
                            stroke="rgba(255,255,255,0.14)"
                            strokeWidth="0.6"
                          />
                          <text
                            x="0"
                            y="2"
                            textAnchor="middle"
                            className={`nn-weight-chip ${neg ? 'is-neg' : 'is-pos'}`}
                          >
                            {wIn >= 0 ? '+' : ''}
                            {wIn.toFixed(1)}
                          </text>
                        </g>
                      )}
                    </g>
                  )
                })}

                <path
                  d={`M ${hiddenX + 20} ${hiddenY[j]} C ${c1x} ${hiddenY[j]}, ${c2x} ${outY}, ${outX - 30} ${outY}`}
                  fill="none"
                  stroke={
                    outNeg
                      ? focused
                        ? '#ffb49a'
                        : '#e0896b'
                      : focused
                        ? '#ade6fc'
                        : '#67b4d3'
                  }
                  strokeOpacity={Math.abs(wOut) < 0.18 ? 0.28 : focused ? 0.98 : 0.72}
                  strokeWidth={outW}
                  strokeDasharray={
                    outNeg
                      ? '5 4'
                      : !calm && Math.abs(wOut) > 0.15
                        ? '10 14'
                        : undefined
                  }
                  className={
                    !calm && !outNeg && Math.abs(wOut) > 0.15
                      ? 'nn-signal-edge-out'
                      : undefined
                  }
                />
                {focused && (
                  <g
                    transform={`translate(${((hiddenX + outX) / 2 + 4).toFixed(1)}, ${(hiddenY[j] + (outY - hiddenY[j]) * 0.45 - 6).toFixed(1)})`}
                  >
                    <rect
                      x="-22"
                      y="-8"
                      width="44"
                      height="15"
                      rx="4"
                      fill="#0d1720"
                      fillOpacity="0.92"
                      stroke="rgba(124,197,224,0.32)"
                      strokeWidth="0.6"
                    />
                    <text
                      x="0"
                      y="2.5"
                      textAnchor="middle"
                      className={`nn-weight-chip ${outNeg ? 'is-neg' : 'is-pos'}`}
                    >
                      w={wOut >= 0 ? '+' : ''}
                      {wOut.toFixed(1)}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* Clickable Input Transmitter Nodes */}
          {signals.map((sig, i) => {
            const on = sig > 0.05
            return (
              <g
                key={i}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleInput(i)}
              >
                <circle
                  cx={inputX}
                  cy={inputY[i]}
                  r="17"
                  fill={on ? 'url(#nn-core-lit)' : '#13202c'}
                  stroke={on ? '#fff1cb' : '#526b7d'}
                  strokeWidth="1.6"
                />
                <text
                  x={inputX}
                  y={inputY[i] + 4}
                  textAnchor="middle"
                  className={`nn-in-val ${on ? 'is-on' : ''}`}
                >
                  {sig.toFixed(0)}
                </text>
                <text x={inputX - 24} y={inputY[i] + 4} textAnchor="end" className="nn-in-tag">
                  X{i + 1}
                </text>
              </g>
            )
          })}

          {/* Dimensional Hidden Neurons with Circumference Gauge Arcs */}
          {hidden.map((h, i) => {
            const isSel = inspectHidden === i
            return (
              <g
                key={i}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setInspectHidden(i)
                  setLastEvent(
                    `Focused hidden neuron H${i + 1} (σ=${h.toFixed(3)}, w=${outWeights[i].toFixed(1)}).`,
                  )
                }}
              >
                <circle
                  cx={hiddenX}
                  cy={hiddenY[i]}
                  r="22"
                  fill={isSel ? '#233c50' : '#152330'}
                  stroke="rgba(164, 198, 218, 0.26)"
                  strokeWidth="2"
                />
                {/* Dynamic σ activation arc around hidden core */}
                <circle
                  cx={hiddenX}
                  cy={hiddenY[i]}
                  r="22"
                  fill="none"
                  stroke={isSel ? '#f4c675' : '#7cc5e0'}
                  strokeWidth={isSel ? '2.8' : '2.2'}
                  strokeDasharray={`${(h * gaugeCircumference).toFixed(1)} ${gaugeCircumference.toFixed(1)}`}
                  transform={`rotate(-90 ${hiddenX} ${hiddenY[i]})`}
                />
                <text x={hiddenX} y={hiddenY[i] + 4} textAnchor="middle">
                  {h.toFixed(2)}
                </text>
                <text
                  x={hiddenX - 28}
                  y={hiddenY[i] - 12}
                  textAnchor="end"
                  className="nn-hidden-id"
                >
                  H{i + 1}
                </text>
              </g>
            )
          })}

          {/* Output Activation Core */}
          <g>
            <circle
              cx={outX}
              cy={outY}
              r="30"
              fill="#192d3d"
              stroke="rgba(237, 191, 119, 0.25)"
              strokeWidth="2.5"
            />
            <circle
              cx={outX}
              cy={outY}
              r="30"
              fill="none"
              stroke="#f4c675"
              strokeWidth="3.2"
              strokeDasharray={`${(score * outCircumference).toFixed(1)} ${outCircumference.toFixed(1)}`}
              transform={`rotate(-90 ${outX} ${outY})`}
            />
            <text x={outX} y={outY + 4} textAnchor="middle" className="node-output">
              {score.toFixed(2)}
            </text>
            <text x={outX} y={outY + 48} textAnchor="middle" className="nn-out-logit">
              z={outPre.toFixed(2)}
            </text>
          </g>

          {/* Live Sigmoid Curve σ(z) Operating Point Plot */}
          <g className="nn-sigmoid-plot">
            {/* Axes lines z=0 and σ=0.5 */}
            <line
              x1={sigBox.x}
              y1={sigBox.y + sigBox.h / 2}
              x2={sigBox.x + sigBox.w}
              y2={sigBox.y + sigBox.h / 2}
              stroke="rgba(182, 210, 226, 0.2)"
              strokeDasharray="3 3"
            />
            <line
              x1={sigBox.x + sigBox.w / 2}
              y1={sigBox.y}
              x2={sigBox.x + sigBox.w / 2}
              y2={sigBox.y + sigBox.h}
              stroke="rgba(182, 210, 226, 0.2)"
              strokeDasharray="3 3"
            />
            <path
              d={sigPathD}
              fill="none"
              stroke="#7cc5e0"
              strokeWidth="2"
            />
            {/* Crosshair tracking live operating point */}
            <line
              x1={opDotX}
              y1={sigBox.y + sigBox.h}
              x2={opDotX}
              y2={opDotY}
              stroke="rgba(237, 191, 119, 0.45)"
              strokeDasharray="2 3"
            />
            <circle
              cx={opDotX}
              cy={opDotY}
              r="5.5"
              fill="#f4c675"
              stroke="#fff4d6"
              strokeWidth="1.4"
            />
            <text x={sigBox.x} y={sigBox.y + sigBox.h + 15} className="nn-sig-axis">
              z=-4
            </text>
            <text
              x={sigBox.x + sigBox.w}
              y={sigBox.y + sigBox.h + 15}
              textAnchor="end"
              className="nn-sig-axis"
            >
              +4
            </text>
            <text
              x={sigBox.x + sigBox.w / 2}
              y={sigBox.y - 10}
              textAnchor="middle"
              className="nn-sig-readout"
            >
              σ({outPre.toFixed(2)}) = {score.toFixed(3)}
            </text>
          </g>
        </svg>

        {/* Full 7-Field Selected Neuron Equation + Diverging Zero-Centered Contributions */}
        <div className="neural-math-box">
          <div className="neural-math-head">
            <strong>
              H{inspectHidden + 1} forward trace ·{' '}
              <span>
                z = {hiddenPre[inspectHidden].toFixed(2)} → σ(z) ={' '}
                {hidden[inspectHidden].toFixed(3)}
              </span>
            </strong>
            <span>
              w_out {outWeights[inspectHidden].toFixed(1)} · logit contrib{' '}
              {contributions[inspectHidden] >= 0 ? '+' : ''}
              {contributions[inspectHidden].toFixed(2)}
            </span>
          </div>
          <code>
            {signals
              .map(
                (s, i) =>
                  `${s.toFixed(1)}×(${inputWeights[inspectHidden][i].toFixed(1)})`,
              )
              .join(' + ')}{' '}
            − 0.50 (bias) = {hiddenPre[inspectHidden].toFixed(2)}
          </code>

          {/* Bidirectional diverging bar grid around 0 */}
          <div className="neural-contrib-bar" aria-hidden="true">
            {contributions.map((c, idx) => {
              const pct = Math.min(50, Math.round((Math.abs(c) / maxAbsContrib) * 50))
              return (
                <div
                  key={idx}
                  className={`neural-contrib-item ${idx === inspectHidden ? 'is-focused' : ''}`}
                >
                  <span>H{idx + 1}</span>
                  <i className="nn-diverging-track">
                    <span className="nn-zero-tick" />
                    <b
                      style={{
                        left: c >= 0 ? '50%' : `${50 - pct}%`,
                        width: `${pct}%`,
                        background: c >= 0 ? '#7cc5e0' : '#f09e7d',
                      }}
                    />
                  </i>
                  <em>
                    {c >= 0 ? '+' : ''}
                    {c.toFixed(2)}
                  </em>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Toggle input signals or inspect hidden units to trace how weighted
          combinations pass through σ(z) to shift final output score.
        </p>

        {challengeMode && (
          <div className="lab-challenge-card" aria-live="polite">
            <div className="lab-challenge-top">
              <span className="lab-challenge-kicker">
                CHALLENGE 04 · TUNE THE NEURAL NETWORK
              </span>
              <span
                className={`lab-challenge-badge ${
                  score >= 0.76 && score <= 0.9 ? 'is-solved' : ''
                }`}
              >
                {score >= 0.76 && score <= 0.9
                  ? `Solved · σ(z)=${score.toFixed(3)}`
                  : `σ(z)=${score.toFixed(3)}`}
              </span>
            </div>
            <p className="lab-challenge-goal">
              {`Starting at Inputs [0, 1, 0] (σ=0.305), activate inputs and adjust hidden output weights (e.g. [1, 0, 1] with H1 weight 2.4 → 0.799) so σ(z) lands inside [0.760, 0.900].`}
            </p>
            <p className="lab-challenge-feedback">
              {score >= 0.76 && score <= 0.9
                ? `Target window hit: weighted sum z=${outPre.toFixed(2)} maps through σ(z)=${score.toFixed(3)} inside [0.760, 0.900].`
                : score > 0.9
                  ? `Activation overshot at σ(z)=${score.toFixed(3)} (> 0.900); lower a positive output weight slightly to enter [0.760, 0.900].`
                  : `Current logit z=${outPre.toFixed(2)} yields σ(z)=${score.toFixed(3)}. Toggle Inputs 1 & 3 on and raise H1 output weight.`}
            </p>
            <div className="lab-challenge-actions">
              <button
                type="button"
                className="lab-challenge-reset"
                onClick={resetNeuralChallenge}
              >
                Reset challenge
              </button>
            </div>
          </div>
        )}

        <div className="lab-hero-status" data-tone="amber" role="status">
          <div className="lab-hero-copy">
            <span>
              Output activation (σ({outPre.toFixed(2)})) · raw sigmoid score
            </span>
            <strong>{score.toFixed(3)}</strong>
          </div>
          <span className="lab-status-pill is-safe">
            <Zap size={13} aria-hidden="true" />
            {confidencePct}% σ
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Activity size={13} aria-hidden="true" />
              Event
            </span>
            <span className="lab-kv-val">{lastEvent}</span>
            <span className="lab-kv-badge">Active H{inspectHidden + 1}</span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <GitCommitHorizontal size={13} aria-hidden="true" />
              Focus
            </span>
            <span className="lab-kv-val">
              H{inspectHidden + 1} = σ({hiddenPre[inspectHidden].toFixed(2)}) ×
              w({outWeights[inspectHidden].toFixed(1)}) contributes{' '}
              {contributions[inspectHidden] >= 0 ? '+' : ''}
              {contributions[inspectHidden].toFixed(2)} to logit {outPre.toFixed(2)}.
            </span>
            <span className="lab-kv-badge">Logit {outPre.toFixed(2)}</span>
          </div>
        </div>

        <fieldset className="glab-options">
          <legend>Input signals</legend>
          <div>
            {signals.map((val, i) => {
              const on = val >= 0.5
              return (
                <button
                  type="button"
                  key={i}
                  aria-pressed={on}
                  onClick={() => toggleInput(i)}
                >
                  {'Input ' + (i + 1) + ' · ' + (on ? '1' : '0')}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => {
                setSignals([1, 0, 1])
                setOutWeights(defaultOutputWeights)
                setInspectHidden(0)
                setLastEvent('Reset signals to [1, 0, 1] and default weights.')
              }}
            >
              Reset network
            </button>
          </div>
        </fieldset>

        <div className="neural-weight-inspector">
          <div className="lab-mode-row" role="group" aria-label="Select hidden neuron">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                className="lab-mini-btn"
                aria-pressed={inspectHidden === idx}
                onClick={() => {
                  setInspectHidden(idx)
                  setLastEvent(
                    `Inspecting H${idx + 1}: σ = ${hidden[idx].toFixed(3)}, w = ${outWeights[idx].toFixed(1)}.`,
                  )
                }}
              >
                Inspect H{idx + 1}
              </button>
            ))}
          </div>
          <label className="glab-slider">
            <span>
              H{inspectHidden + 1} output weight{' '}
              <span>{outWeights[inspectHidden].toFixed(1)}</span>
            </span>
            <input
              type="range"
              aria-label={`H${inspectHidden + 1} output weight`}
              min={-2.5}
              max={2.5}
              step={0.1}
              value={outWeights[inspectHidden]}
              onChange={(e) => {
                const nextW = Number(e.target.value)
                setOutWeights((prev) =>
                  prev.map((w, idx) => (idx === inspectHidden ? nextW : w)),
                )
                setLastEvent(
                  `Adjusted H${inspectHidden + 1} output weight to ${nextW.toFixed(1)}.`,
                )
              }}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
