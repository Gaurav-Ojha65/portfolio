import { useRef, useState, type PointerEvent } from 'react'
import { Activity, ArrowDownRight, FlaskConical, MapPin } from 'lucide-react'

const weights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
]
const sigmoid = (value: number) => 1 / (1 + Math.exp(-value))
const inputY = [10, 41, 72]
const hiddenY = [10, 31, 52, 73]

function NeuralNetwork() {
  const [inputs, setInputs] = useState([true, false, true])
  const hidden = weights.map((row) =>
    sigmoid(
      row.reduce((sum, weight, i) => sum + weight * Number(inputs[i]), -0.5),
    ),
  )
  const output = sigmoid(
    hidden.reduce(
      (sum, value, i) => sum + value * [1.6, -0.9, 0.8, 1.1][i],
      -1.3,
    ),
  )
  function toggle(i: number) {
    setInputs((prev) => prev.map((on, j) => (i === j ? !on : on)))
  }
  return (
    <div className="neural">
      <div className="neural-title">
        <Activity size={14} aria-hidden="true" /> Neural network
      </div>
      <div className="neural-graph">
        <svg viewBox="0 0 184 83" preserveAspectRatio="none" aria-hidden="true">
          {inputY.flatMap((y, i) =>
            hiddenY.map((h, j) => (
              <path
                key={i + '-' + j}
                d={`M12 ${y} C44 ${y} 48 ${h} 91 ${h}`}
                className={inputs[i] ? 'wire-on' : 'wire'}
              />
            )),
          )}
          {hiddenY.map((y, i) => (
            <g key={y}>
              <path
                d={`M91 ${y} C125 ${y} 134 41 170 41`}
                className="wire-on"
                opacity={0.2 + hidden[i] * 0.8}
              />
              <circle
                cx="91"
                cy={y}
                r="4.5"
                fill={`hsl(79 48% ${26 + hidden[i] * 44}%)`}
                stroke="#ccf18a"
              />
            </g>
          ))}
          <circle cx="170" cy="41" r="8" fill="#233123" stroke="#a0be6b" />
          <circle cx="170" cy="41" r="4" fill="#d3f994" />
        </svg>
        {inputs.map((on, i) => (
          <button
            key={i}
            type="button"
            className="neural-input"
            style={{ top: (inputY[i] / 83) * 100 + '%' }}
            aria-label={'Input ' + (i + 1)}
            aria-pressed={on}
            onClick={() => toggle(i)}
          >
            <span />
          </button>
        ))}
      </div>
      <div className="neural-readout">
        <span>Toggle inputs</span>
        <output aria-live="polite" aria-label="Network output">
          {output.toFixed(3)}
        </output>
      </div>
    </div>
  )
}

const contours = Array.from({ length: 38 }, (_, i) => {
  const t = i / 37
  return `M ${-180 + 23 * t} ${410 + i * 4} C ${-26 + 70 * t} ${470 + 63 * t}, ${35 + 86 * t} ${-128 + 83 * t}, ${248 + 35 * t} ${133 + 75 * t} S ${521 + 72 * t} ${439 + 55 * t}, ${710 + 28 * t} ${-44 + 133 * t}`
})

function Portrait() {
  const stage = useRef<HTMLDivElement>(null)
  function move(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType === 'touch' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const rect = event.currentTarget.getBoundingClientRect()
    stage.current?.style.setProperty(
      '--px',
      String(((event.clientX - rect.left) / rect.width - 0.5) * 2),
    )
    stage.current?.style.setProperty(
      '--py',
      String(((event.clientY - rect.top) / rect.height - 0.5) * 2),
    )
  }
  function reset() {
    stage.current?.style.setProperty('--px', '0')
    stage.current?.style.setProperty('--py', '0')
  }
  return (
    <div
      className="portrait-stage"
      ref={stage}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      <svg
        className="field-lines"
        viewBox="0 0 670 445"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="field-tint">
            <stop stopColor="#7a9f8a" stopOpacity=".12" />
            <stop offset=".24" stopColor="#c2db89" stopOpacity=".66" />
            <stop offset=".55" stopColor="#768d60" stopOpacity=".32" />
            <stop offset="1" stopColor="#8eae90" stopOpacity=".65" />
          </linearGradient>
        </defs>
        {contours.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="url(#field-tint)"
            strokeWidth=".82"
          />
        ))}
      </svg>
      <div className="portrait-orbit" aria-hidden="true">
        <i />
        <b />
        <em />
      </div>
      <svg
        className="portrait-plate"
        viewBox="0 0 640 455"
        role="img"
        aria-label="Portrait of Gaurav Ojha"
      >
        <defs>
          <linearGradient
            id="rear-plate"
            x2=".86"
            y2="1"
            gradientUnits="objectBoundingBox"
          >
            <stop stopColor="#72876a" />
            <stop offset=".64" stopColor="#35473b" />
            <stop offset="1" stopColor="#1b2a25" />
          </linearGradient>
          <linearGradient id="front-plate" x1="0" x2="1" y1=".75" y2=".18">
            <stop stopColor="#384a3f" />
            <stop offset=".65" stopColor="#8fa083" />
            <stop offset="1" stopColor="#b2c5a2" />
          </linearGradient>
          <pattern
            id="plate-grain"
            width="3"
            height="3"
            patternUnits="userSpaceOnUse"
          >
            <circle cx=".7" cy=".7" r=".66" fill="#16271b" opacity=".35" />
          </pattern>
          <path
            id="frame-edge"
            d="M263 106Q267 90 285 87L573 47Q599 44 594 71L534 359Q531 378 511 383L227 429Q200 433 207 407Z"
          />
          <clipPath id="open-frame">
            <path d="M258 0H610L594 71L534 359Q531 378 511 383L227 429Q200 433 207 407L263 106Z" />
          </clipPath>
          <clipPath id="silhouette">
            <path d="M82 245 Q95 236 127 223 Q144 216 154 210 L161 198 L161 187 Q154 180 153 164 Q146 164 145 148 L144 133 Q142 123 147 123 Q138 117 140 102 Q136 85 145 71 Q150 52 170 44 Q195 27 215 31 Q232 27 239 40 L243 50 Q262 57 265 72 Q272 88 266 102 L260 123 L254 131 Q257 142 250 157 L247 160 Q246 176 241 187 L242 194 Q248 207 263 211 Q291 219 323 231 C306 272 259 302 200 302 C155 303 108 280 82 245Z" />
          </clipPath>
        </defs>
        <path
          className="rear-plate"
          d="M307 136Q310 122 328 119L615 89Q638 86 631 110L574 341Q571 354 556 358L268 401Q250 403 254 384Z"
          fill="url(#rear-plate)"
          stroke="#9eae8e"
          strokeOpacity=".65"
        />
        <use
          href="#frame-edge"
          fill="url(#front-plate)"
          stroke="#c0d2ae"
          strokeWidth="1.2"
        />
        <use href="#frame-edge" fill="url(#plate-grain)" />
        <g clipPath="url(#open-frame)">
          <g className="portrait-layer">
            <g transform="translate(32 -29) scale(1.7)">
              <image
                href="/gaurav-ojha.png"
                width="463"
                height="317"
                clipPath="url(#silhouette)"
              />
            </g>
          </g>
        </g>
      </svg>
      <span className="sight sight-a" aria-hidden="true" />
      <span className="sight sight-b" aria-hidden="true" />
      <NeuralNetwork />
      <div className="portrait-place">
        <MapPin size={13} aria-hidden="true" /> Punjab, India
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="intro-name">
      <div className="hero-copy">
        <div className="eyebrow hero-tag">
          <i aria-hidden="true" /> AI / ML ENGINEER
        </div>
        <h1 id="intro-name">
          Gaurav
          <br />
          Ojha<span>.</span>
        </h1>
        <p className="hero-role">
          AI/ML <span>×</span> Software Engineering
        </p>
        <p className="hero-intro">
          I’m a third-year CSE student building models, APIs and the
          infrastructure behind them.
        </p>
        <div className="hero-actions">
          <a className="btn primary" href="#projects">
            View projects <ArrowDownRight size={18} />
          </a>
          <a className="btn outline" href="#lab">
            <FlaskConical size={17} /> Explore lab
          </a>
        </div>
      </div>
      <Portrait />
    </section>
  )
}
