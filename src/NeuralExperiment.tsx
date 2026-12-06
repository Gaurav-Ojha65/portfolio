import { useState } from 'react'
import { Activity, GitCommitHorizontal, Zap } from 'lucide-react'
import { useCalmMode } from './Navigation'

const inputWeights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
] as const

const defaultOutputWeights = [1.6, -0.9, 0.8, 1.1]
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

export default function NeuralExperiment() {
  const calm = useCalmMode()
  const [signals, setSignals] = useState<number[]>([1, 0, 1])
  const [outWeights, setOutWeights] = useState<number[]>(defaultOutputWeights)
  const [inspectHidden, setInspectHidden] = useState(0)
  const [lastEvent, setLastEvent] = useState(
    'Baseline forward pass with Inputs 1 & 3 active.',
  )

  const hiddenPre = inputWeights.map(
    (row) => row.reduce((sum, w, i) => sum + signals[i] * w, -0.5),
  )
  const hidden = hiddenPre.map(sigmoid)
  const outPre = hidden.reduce((sum, h, i) => sum + h * outWeights[i], -1.3)
  const score = sigmoid(outPre)
  const contributions = hidden.map((h, i) => h * outWeights[i])

  const inputY = [52, 114, 176]
  const hiddenY = [34, 88, 142, 196]

  const toggleInput = (i: number) => {
    setSignals((before) => {
      const next = before.map((v, n) => (n === i ? (v > 0 ? 0 : 1) : v))
      setLastEvent(
        `Input ${i + 1} toggled to ${next[i].toFixed(1)}, shifting hidden logits and final σ.`,
      )
      return next
    })
  }

  const maxAbsContrib = Math.max(0.25, ...contributions.map((c) => Math.abs(c)))
  const confidencePct = Math.round(score * 100)

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">EXHIBIT 04 // FORWARD ACTIVATION</span>
            <h3>Forward pass</h3>
          </div>
          <span>3 inputs · 4 hidden · sigmoid</span>
        </div>

        <svg
          className="network-plot"
          viewBox="0 0 480 232"
          role="img"
          aria-label={'Neural network with output ' + score.toFixed(3)}
        >
          <defs>
            <radialGradient id="nn-out-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(237, 191, 119, 0.36)" />
              <stop offset="55%" stopColor="rgba(124, 197, 224, 0.12)" />
              <stop offset="100%" stopColor="rgba(237, 191, 119, 0)" />
            </radialGradient>
            <linearGradient id="nn-node-lit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe7ba" />
              <stop offset="100%" stopColor="#df9f44" />
            </linearGradient>
          </defs>

          {/* Soft glow + concentric reticle ring behind output neuron */}
          <circle
            cx="412"
            cy="115"
            r={34 + score * 20}
            fill="url(#nn-out-glow)"
          />
          <circle
            cx="412"
            cy="115"
            r="35"
            fill="none"
            stroke="rgba(237, 191, 119, 0.24)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Input -> Hidden edges + Hidden -> Output edges */}
          {hidden.map((h, j) => (
            <g key={j}>
              {signals.map((sig, i) => {
                const active = sig > 0.05
                const focused = j === inspectHidden
                return (
                  <line
                    key={i}
                    x1="66"
                    y1={inputY[i]}
                    x2="236"
                    y2={hiddenY[j]}
                    stroke={
                      active
                        ? focused
                          ? '#f8d896'
                          : 'rgba(237, 191, 119, 0.62)'
                        : 'rgba(170, 194, 210, 0.16)'
                    }
                    strokeDasharray={inputWeights[j][i] < 0 ? '4 4' : active && !calm ? '8 14' : undefined}
                    className={active && !calm && inputWeights[j][i] > 0 ? 'nn-signal-edge' : undefined}
                    strokeWidth={active ? (focused ? 1.8 : 1.15) : 0.85}
                  />
                )
              })}
              <line
                x1="236"
                y1={hiddenY[j]}
                x2="412"
                y2="115"
                stroke={
                  outWeights[j] >= 0
                    ? j === inspectHidden
                      ? '#9fdcf4'
                      : '#6dbad8'
                    : '#f09e7d'
                }
                strokeWidth={0.95 + Math.abs(outWeights[j]) * 1.25 * h}
                strokeDasharray={outWeights[j] < 0 ? '4 4' : !calm && Math.abs(outWeights[j]) > 0.1 ? '10 14' : undefined}
                className={!calm && outWeights[j] > 0.1 ? 'nn-signal-edge-out' : undefined}
              />
            </g>
          ))}

          {/* Clickable Input Nodes */}
          {signals.map((sig, i) => {
            const on = sig > 0.05
            return (
              <g
                key={i}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleInput(i)}
              >
                <circle
                  cx="66"
                  cy={inputY[i]}
                  r="15"
                  fill={on ? 'url(#nn-node-lit)' : '#14222e'}
                  stroke={on ? '#ffebc4' : '#587182'}
                  strokeWidth="1.6"
                />
                <text x="36" y={inputY[i] + 4} textAnchor="end">
                  X{i + 1} · {sig.toFixed(0)}
                </text>
              </g>
            )
          })}

          {/* Inspectable Hidden Layer Neurons */}
          {hidden.map((h, i) => (
            <g
              key={i}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setInspectHidden(i)
                setLastEvent(`Focused hidden neuron H${i + 1} (σ = ${h.toFixed(3)}, weight ${outWeights[i].toFixed(1)}).`)
              }}
            >
              <circle
                cx="236"
                cy={hiddenY[i]}
                r="19"
                fill={inspectHidden === i ? '#243d50' : '#162430'}
                stroke={inspectHidden === i ? '#edbf77' : '#7ea0b3'}
                strokeWidth={inspectHidden === i ? 2.2 : 1.4}
              />
              <text x="236" y={hiddenY[i] + 4} textAnchor="middle">
                {h.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Output Neuron */}
          <circle
            cx="412"
            cy="115"
            r="27"
            fill="#1c3040"
            stroke="#edbf77"
            strokeWidth="2.4"
          />
          <text x="412" y="119" textAnchor="middle" className="node-output">
            {score.toFixed(2)}
          </text>
        </svg>

        {/* Live Equation + Contribution Telemetry */}
        <div className="neural-math-box">
          <div className="neural-math-head">
            <strong>
              H{inspectHidden + 1} forward step ·{' '}
              <span>
                z = {hiddenPre[inspectHidden].toFixed(2)} → σ(z) ={' '}
                {hidden[inspectHidden].toFixed(3)}
              </span>
            </strong>
            <span>
              Contrib to output:{' '}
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
            − 0.50
          </code>
          <div className="neural-contrib-bar" aria-hidden="true">
            {contributions.map((c, idx) => (
              <div
                key={idx}
                className={`neural-contrib-item ${idx === inspectHidden ? 'is-focused' : ''}`}
              >
                <span>H{idx + 1}</span>
                <i>
                  <b
                    style={{
                      width: `${Math.round((Math.abs(c) / maxAbsContrib) * 100)}%`,
                      background: c >= 0 ? '#7cc5e0' : '#f09e7d',
                    }}
                  />
                </i>
                <em>{c >= 0 ? '+' : ''}{c.toFixed(2)}</em>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Toggle inputs or tune output weights to trace weighted sums and sigmoid
          activation flow in real time.
        </p>

        <div className="lab-hero-status" data-tone="amber" role="status">
          <div className="lab-hero-copy">
            <span>Output activation (σ({outPre.toFixed(2)}))</span>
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
              Next
            </span>
            <span className="lab-kv-val">
              Toggle inputs or tune H{inspectHidden + 1} weight above 0 to push σ higher.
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
                  setLastEvent(`Inspecting H${idx + 1}: σ = ${hidden[idx].toFixed(3)}, w = ${outWeights[idx].toFixed(1)}.`)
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
                setLastEvent(`Adjusted H${inspectHidden + 1} output weight to ${nextW.toFixed(1)}.`)
              }}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
