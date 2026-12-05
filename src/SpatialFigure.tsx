import { useId, useRef, useState, type PointerEvent } from 'react'

type Column = {
  label: string
  value: number
  returned?: number
  online?: boolean
}
type Vertex = [number, number, number]
type Material = readonly [string, string, string, string]

export default function SpatialFigure({
  columns,
  units,
  stepKey = 0,
  calm = false,
  routingRate = 0,
  routingCap = 60,
  unservedRate = 0,
}: {
  columns: Column[]
  units: 'resources' | 'requests'
  stepKey?: number
  calm?: boolean
  routingRate?: number
  routingCap?: number
  unservedRate?: number
}) {
  const uid = useId().replace(/:/g, '')
  const shadowId = `${uid}-shadow`
  const gridId = `${uid}-grid`
  const [angle, setAngle] = useState(-22)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const yaw = (angle * Math.PI) / 180
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)

  // Material tuples: [topFill, frontFill, sideFill, specularRim]
  const stoneMat: Material = [
    `url(#${uid}-stone-top)`,
    `url(#${uid}-stone-front)`,
    '#344b58',
    'rgba(220, 236, 244, 0.34)',
  ]
  const clayMat: Material = [
    `url(#${uid}-gold-top)`,
    `url(#${uid}-gold-front)`,
    '#875818',
    'rgba(255, 228, 168, 0.72)',
  ]
  const coolMat: Material = [
    `url(#${uid}-cool-top)`,
    `url(#${uid}-cool-front)`,
    '#2a4d62',
    'rgba(182, 230, 248, 0.42)',
  ]
  const deckMat: Material = [
    '#283844',
    '#17242e',
    '#0e171e',
    'rgba(237, 191, 119, 0.22)',
  ]

  function project([x, y, z]: Vertex): [number, number] {
    const depth = x * sin + z * cos
    return [250 + x * cos - z * sin, 164 + depth * 0.39 - y * 0.92]
  }

  function prism(
    key: string,
    x: number,
    base: number,
    height: number,
    radius: number,
    material: Material,
    returned = false,
    dropOrder = 0,
  ) {
    const side = sin >= 0 ? x + radius : x - radius
    const front = radius
    const back = -radius
    const top = base + height
    const poly = (vertices: Vertex[]) =>
      vertices.map((v) => project(v).join(',')).join(' ')
    const sidePts = poly([
      [side, base, front],
      [side, base, back],
      [side, top, back],
      [side, top, front],
    ])
    const frontPts = poly([
      [x - radius, base, front],
      [x + radius, base, front],
      [x + radius, top, front],
      [x - radius, top, front],
    ])
    const topPts = poly([
      [x - radius, top, back],
      [x + radius, top, back],
      [x + radius, top, front],
      [x - radius, top, front],
    ])
    return (
      <g
        key={key}
        className={returned && !calm ? 'spatial-unit-fresh' : 'spatial-unit'}
        data-released={returned || undefined}
        style={
          returned && !calm
            ? { animationDelay: `${Math.min(dropOrder, 4) * 55}ms` }
            : undefined
        }
      >
        <polygon fill={material[2]} points={sidePts} stroke="rgba(8, 13, 18, 0.55)" strokeWidth="0.6" />
        <polygon fill={material[1]} points={frontPts} stroke="rgba(255, 255, 255, 0.1)" strokeWidth="0.6" />
        <polygon fill={material[0]} points={topPts} stroke={material[3]} strokeWidth="0.9" />
      </g>
    )
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (
      drag.current &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      setAngle(
        Math.round(
          Math.max(
            -50,
            Math.min(
              50,
              drag.current.angle + (event.clientX - drag.current.x) * 0.34,
            ),
          ),
        ),
      )
    }
  }

  const placed = columns.map((c, i) => ({
    ...c,
    x: (i - (columns.length - 1) / 2) * (units === 'resources' ? 118 : 168),
  }))

  const description = columns
    .map(
      (c) => c.label + ' ' + c.value + (c.online === false ? ' offline' : ''),
    )
    .join(', ')

  return (
    <figure className="spatial-figure" data-units={units}>
      <svg
        className="spatial-canvas"
        viewBox="0 0 500 246"
        role="img"
        aria-label={'Rotatable model. ' + description}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, angle }
        }}
        onPointerMove={move}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <defs>
          <filter id={shadowId} x="-50%" y="-75%" width="200%" height="250%">
            <feGaussianBlur stdDeviation="4.2" />
          </filter>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(196, 218, 232, 0.055)"
              strokeWidth="0.8"
            />
          </pattern>
          <linearGradient id={`${uid}-stone-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c7dbe4" />
            <stop offset="100%" stopColor="#7a9aa9" />
          </linearGradient>
          <linearGradient id={`${uid}-stone-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7293a3" />
            <stop offset="100%" stopColor="#4c6776" />
          </linearGradient>
          <linearGradient id={`${uid}-gold-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffdfaa" />
            <stop offset="100%" stopColor="#e5a952" />
          </linearGradient>
          <linearGradient id={`${uid}-gold-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5a54b" />
            <stop offset="100%" stopColor="#a76d22" />
          </linearGradient>
          <linearGradient id={`${uid}-cool-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b0dff2" />
            <stop offset="100%" stopColor="#6eaec9" />
          </linearGradient>
          <linearGradient id={`${uid}-cool-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5d9cb8" />
            <stop offset="100%" stopColor="#3b6b83" />
          </linearGradient>
          <radialGradient id={`${uid}-stage-aura`} cx="50%" cy="62%" r="54%">
            <stop offset="0%" stopColor="rgba(237, 191, 119, 0.12)" />
            <stop offset="55%" stopColor="rgba(96, 152, 184, 0.06)" />
            <stop offset="100%" stopColor="rgba(10, 18, 26, 0)" />
          </radialGradient>
        </defs>

        <rect width="500" height="246" fill={`url(#${gridId})`} rx="8" />
        <ellipse cx="250" cy="148" rx="220" ry="74" fill={`url(#${uid}-stage-aura)`} />

        {/* Cloud routing live ALB ingress header & failover conduits */}
        {units === 'requests' && (
          <g className="routing-flow-layer">
            <rect
              x="176"
              y="8"
              width="148"
              height="24"
              rx="12"
              fill="#111d27"
              stroke={unservedRate > 0 ? 'rgba(240, 146, 120, 0.65)' : 'rgba(237, 191, 119, 0.45)'}
              strokeWidth="1"
            />
            <text x="250" y="24" textAnchor="middle" className="routing-hub-label">
              ALB Ingress · {routingRate} req/s
            </text>
            {placed.map((c) => {
              const topY = c.online !== false ? Math.max(40, 142 - Math.ceil(c.value / 10) * 18) : 138
              const [tx] = project([c.x, 0, 0])
              const healthy = c.online !== false && c.value > 0
              return (
                <g key={`flow-${c.label}`}>
                  <path
                    d={`M 250 32 C 250 54, ${tx.toFixed(1)} 46, ${tx.toFixed(1)} ${topY}`}
                    fill="none"
                    stroke={
                      c.online === false
                        ? 'rgba(240, 134, 112, 0.45)'
                        : healthy
                          ? '#7cc5e0'
                          : 'rgba(155, 180, 194, 0.25)'
                    }
                    strokeWidth={healthy ? 1.5 + Math.min(2.2, c.value / 42) : 1.2}
                    strokeDasharray={healthy && !calm ? '6 5' : c.online === false ? '3 4' : undefined}
                    className={healthy && !calm ? 'routing-stream-path' : undefined}
                  />
                  {c.online === false && (
                    <text x={tx} y={topY - 12} textAnchor="middle" className="routing-offline-tag">
                      OFFLINE · FAILOVER →
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        )}

        {/* Grounded directional soft shadows */}
        {placed.map((c) => {
          const [x, y] = project([c.x, 0, 0])
          return (
            <ellipse
              key={c.label}
              cx={x + 8}
              cy={y + 7}
              rx="48"
              ry="14"
              fill="#04080c"
              opacity=".54"
              filter={'url(#' + shadowId + ')'}
            />
          )
        })}

        {/* Sorted 3D resource / zone towers (back to front) */}
        {placed
          .slice()
          .sort((a, b) => a.x * sin - b.x * sin)
          .map((c) => {
            const [tx, ty] = project([c.x, 0, 62])
            const amount =
              units === 'resources' ? c.value : Math.ceil(c.value / 10)
            const freshStart = c.value - (c.returned ?? 0)
            return (
              <g key={`${c.label}-${stepKey}`}>
                {prism('base', c.x, -5, 5, 38, deckMat)}
                {Array.from({ length: amount }, (_, i) => {
                  const fresh = units === 'resources' && i >= freshStart
                  const height =
                    units === 'resources'
                      ? 12
                      : Math.min(10, c.value - i * 10) * 1.8
                  return prism(
                    'unit-' + i,
                    c.x,
                    i * (units === 'resources' ? 13 : 19),
                    height,
                    31,
                    fresh ? clayMat : units === 'requests' ? coolMat : stoneMat,
                    fresh,
                    fresh ? i - freshStart : 0,
                  )
                })}
                <text x={tx} y={ty + 6} textAnchor="middle" className="spatial-col-label">
                  {c.label} · {c.value}
                  {c.online === false ? ' (off)' : ''}
                </text>
                {units === 'requests' && c.online !== false && (
                  <text x={tx} y={ty + 21} textAnchor="middle" className="routing-cap-label">
                    cap {routingCap}
                  </text>
                )}
              </g>
            )
          })}
      </svg>
      <figcaption className="orbit-controls">
        <label>
          View angle
          <input
            aria-label="View angle"
            type="range"
            min="-50"
            max="50"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
          />
        </label>
        <span>
          {units === 'resources' && stepKey > 0
            ? 'Gold units = newly freed · Drag to rotate'
            : 'Drag to rotate 3D view'}
        </span>
      </figcaption>
    </figure>
  )
}
