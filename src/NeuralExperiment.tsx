import { useState } from 'react'

const weights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
]
const outputWeights = [1.6, -0.9, 0.8, 1.1]
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

export default function NeuralExperiment() {
  const [inputs, setInputs] = useState([true, false, true])
  const hidden = weights.map((row) =>
    sigmoid(row.reduce((sum, w, i) => sum + (inputs[i] ? w : 0), -0.5)),
  )
  const score = sigmoid(
    hidden.reduce((sum, h, i) => sum + h * outputWeights[i], -1.3),
  )
  const inputY = [56, 116, 176],
    hiddenY = [37, 89, 141, 193]
  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <h3>Forward pass</h3>
          <span>3 inputs · 4 hidden units</span>
        </div>
        <svg
          className="network-plot"
          viewBox="0 0 480 228"
          role="img"
          aria-label={'Neural network with output ' + score.toFixed(3)}
        >
          {hidden.map((h, j) => (
            <g key={j}>
              {inputs.map((on, i) => (
                <line
                  key={i}
                  x1="65"
                  y1={inputY[i]}
                  x2="236"
                  y2={hiddenY[j]}
                  stroke={on ? '#edbf77' : 'rgba(170, 194, 210, 0.25)'}
                  strokeDasharray={weights[j][i] < 0 ? '4 4' : undefined}
                  strokeWidth={on ? 2 : 1}
                />
              ))}
              <line
                x1="236"
                y1={hiddenY[j]}
                x2="410"
                y2="115"
                stroke="#7cc5e0"
                strokeWidth={1 + 3 * h}
                strokeDasharray={outputWeights[j] < 0 ? '4 4' : undefined}
              />
            </g>
          ))}
          {inputs.map((on, i) => (
            <g key={i}>
              <circle
                cx="65"
                cy={inputY[i]}
                r="13"
                fill={on ? '#edbf77' : '#182734'}
                stroke={on ? '#f6d8a2' : '#587182'}
                strokeWidth="1.5"
              />
              <text x="36" y={inputY[i] + 4} textAnchor="end">
                {on ? '1' : '0'}
              </text>
            </g>
          ))}
          {hidden.map((h, i) => (
            <g key={i}>
              <circle
                cx="236"
                cy={hiddenY[i]}
                r="19"
                fill="#182734"
                stroke="#7ea0b3"
                strokeWidth="1.5"
              />
              <text x="236" y={hiddenY[i] + 4} textAnchor="middle">
                {h.toFixed(2)}
              </text>
            </g>
          ))}
          <circle
            cx="410"
            cy="115"
            r="25"
            fill="#1f3445"
            stroke="#edbf77"
            strokeWidth="2.4"
          />
          <text x="410" y="119" textAnchor="middle" className="node-output">
            {score.toFixed(2)}
          </text>
        </svg>
      </div>
      <div className="glab-controls">
        <p>
          Switch an input on or off to trace a signal through a small
          fixed-weight network. Dashed paths carry negative weights.
        </p>
        <fieldset className="glab-options">
          <legend>Input signals</legend>
          <div>
            {inputs.map((on, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={on}
                onClick={() =>
                  setInputs((before) =>
                    before.map((v, n) => (n === i ? !v : v)),
                  )
                }
              >
                {'Input ' + (i + 1) + ' · ' + (on ? '1' : '0')}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="glab-result" role="status">
          <span>Output activation</span>
          <strong>{score.toFixed(3)}</strong>
        </div>
      </div>
    </div>
  )
}
