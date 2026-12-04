import { useState } from 'react'

const inputWeights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
] as const

const defaultOutputWeights = [1.6, -0.9, 0.8, 1.1]
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

export default function NeuralExperiment() {
  const [signals, setSignals] = useState<number[]>([1, 0, 1])
  const [outWeights, setOutWeights] = useState<number[]>(defaultOutputWeights)
  const [inspectHidden, setInspectHidden] = useState(0)

  const hiddenPre = inputWeights.map(
    (row) => row.reduce((sum, w, i) => sum + signals[i] * w, -0.5),
  )
  const hidden = hiddenPre.map(sigmoid)
  const outPre = hidden.reduce((sum, h, i) => sum + h * outWeights[i], -1.3)
  const score = sigmoid(outPre)

  const inputY = [56, 116, 176]
  const hiddenY = [37, 89, 141, 193]

  const toggleInput = (i: number) => {
    setSignals((before) => before.map((v, n) => (n === i ? (v > 0 ? 0 : 1) : v)))
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>Forward pass</h3>
          <span>3 inputs · 4 hidden · sigmoid</span>
        </div>
        <svg
          className="network-plot"
          viewBox="0 0 480 228"
          role="img"
          aria-label={'Neural network with output ' + score.toFixed(3)}
        >
          {hidden.map((h, j) => (
            <g key={j}>
              {signals.map((sig, i) => {
                const active = sig > 0.05
                return (
                  <line
                    key={i}
                    x1="65"
                    y1={inputY[i]}
                    x2="236"
                    y2={hiddenY[j]}
                    stroke={
                      active
                        ? j === inspectHidden
                          ? '#f5d08e'
                          : 'rgba(237, 191, 119, 0.72)'
                        : 'rgba(170, 194, 210, 0.22)'
                    }
                    strokeDasharray={inputWeights[j][i] < 0 ? '4 4' : undefined}
                    strokeWidth={active ? 0.8 + sig * 1.4 : 0.9}
                  />
                )
              })}
              <line
                x1="236"
                y1={hiddenY[j]}
                x2="410"
                y2="115"
                stroke={outWeights[j] >= 0 ? '#7cc5e0' : '#f09e7d'}
                strokeWidth={0.9 + Math.abs(outWeights[j]) * 1.15 * h}
                strokeDasharray={outWeights[j] < 0 ? '4 4' : undefined}
              />
            </g>
          ))}
          {signals.map((sig, i) => {
            const on = sig > 0.05
            return (
              <g key={i}>
                <circle
                  cx="65"
                  cy={inputY[i]}
                  r="14"
                  fill={on ? '#edbf77' : '#182734'}
                  stroke={on ? '#f6d8a2' : '#587182'}
                  strokeWidth="1.5"
                />
                <text x="36" y={inputY[i] + 4} textAnchor="end">
                  {sig.toFixed(1)}
                </text>
              </g>
            )
          })}
          {hidden.map((h, i) => (
            <g
              key={i}
              style={{ cursor: 'pointer' }}
              onClick={() => setInspectHidden(i)}
            >
              <circle
                cx="236"
                cy={hiddenY[i]}
                r="19"
                fill={inspectHidden === i ? '#243c4f' : '#182734'}
                stroke={inspectHidden === i ? '#edbf77' : '#7ea0b3'}
                strokeWidth={inspectHidden === i ? 2.2 : 1.5}
              />
              <text x="236" y={hiddenY[i] + 4} textAnchor="middle">
                {h.toFixed(2)}
              </text>
            </g>
          ))}
          <circle
            cx="410"
            cy="115"
            r="26"
            fill="#1f3445"
            stroke="#edbf77"
            strokeWidth="2.4"
          />
          <text x="410" y="119" textAnchor="middle" className="node-output">
            {score.toFixed(2)}
          </text>
        </svg>

        <div className="neural-math-box">
          <strong>
            H{inspectHidden + 1} forward step ·{' '}
            <span>z = {hiddenPre[inspectHidden].toFixed(2)} → σ(z) = {hidden[inspectHidden].toFixed(3)}</span>
          </strong>
          <code>
            {signals
              .map(
                (s, i) =>
                  `${s.toFixed(1)}×(${inputWeights[inspectHidden][i].toFixed(1)})`,
              )
              .join(' + ')}{' '}
            − 0.50
          </code>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Toggle inputs or fine-tune weights to trace step-by-step sigmoid
          activations. Dashed lines denote negative weights.
        </p>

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
                onClick={() => setInspectHidden(idx)}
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
              }}
            />
          </label>
        </div>

        <div className="glab-result" role="status">
          <span>Output activation (σ({outPre.toFixed(2)}))</span>
          <strong>{score.toFixed(3)}</strong>
        </div>
      </div>
    </div>
  )
}
