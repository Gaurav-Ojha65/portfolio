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
  highlightProcs?: number
  activeProcIdx?: number | null
  releasedProcIdx?: number | null
}) {
  const uid = useId().replace(/:/g, '')
  const shadowId = `${uid}-shadow`
  const gridId = `${uid}-grid`
  const glowId = `${uid}-gold-glow`
  const [angle, setAngle] = useState(-22)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const yaw = (angle * Math.PI) / 180
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)

  // Material tuples: [topFill, frontFill, sideFill, specularRim]
  const stoneMat: Material = [
    `url(#${uid}-stone-top)`,
    `url(#${uid}-stone-front)`,
    '#344d5b',
    'rgba(218, 236, 246, 0.44)',
  ]
  const clayMat: Material = [
    `url(#${uid}-gold-top)`,
    `url(#${uid}-gold-front)`,
    '#9a6116',
    'rgba(255, 232, 174, 0.88)',
  ]
  const coolMat: Material = [
    `url(#${uid}-cool-top)`,
    `url(#${uid}-cool-front)`,
    '#274b61',
    'rgba(182, 232, 250, 0.54)',
  ]
  const deckMat: Material = [
    '#2a3b48',
    '#16222c',
    '#0d161d',
    'rgba(237, 191, 119, 0.28)',
  ]

  const baseYOrigin = units === 'resources' ? 156 : 168

  function project([x, y, z]: Vertex): [number, number] {
    const depth = x * sin + z * cos
    return [250 + x * cos - z * sin, baseYOrigin + depth * 0.36 - y * 0.88]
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
        filter={returned ? `url(#${glowId})` : undefined}
        style={
          returned && !calm
            ? { animationDelay: `${Math.min(dropOrder, 4) * 55}ms` }
            : undefined
        }
      >
        <polygon
          fill={material[2]}
          points={sidePts}
          stroke="rgba(6, 11, 16, 0.68)"
          strokeWidth="0.65"
        />
        <polygon
          fill={material[1]}
          points={frontPts}
          stroke="rgba(255, 255, 255, 0.14)"
          strokeWidth="0.65"
        />
        <polygon
          fill={material[0]}
          points={topPts}
          stroke={material[3]}
          strokeWidth="0.95"
        />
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
    x: (i - (columns.length - 1) / 2) * (units === 'resources' ? 124 : 176),
  }))

  const description = columns
    .map(
      (c) => c.label + ' ' + c.value + (c.online === false ? ' offline' : ''),
    )
    .join(', ')

  const casingW = Math.min(88, (units === 'resources' ? 104 : 136) * Math.max(0.7, Math.abs(cos)))

  // Shared 3D base deck platform prism projected with the same yaw as towers
  function basePlatform() {
    const rx = units === 'resources' ? 190 : 172
    const rz = 56
    const b = -11
    const t = -5
    const poly = (vertices: Vertex[]) =>
      vertices.map((v) => project(v).join(',')).join(' ')
    const frontPts = poly([
      [-rx, b, rz],
      [rx, b, rz],
      [rx, t, rz],
      [-rx, t, rz],
    ])
    const sidePts = poly([
      [sin >= 0 ? rx : -rx, b, rz],
      [sin >= 0 ? rx : -rx, b, -rz],
      [sin >= 0 ? rx : -rx, t, -rz],
      [sin >= 0 ? rx : -rx, t, rz],
    ])
    const topPts = poly([
      [-rx, t, -rz],
      [rx, t, -rz],
      [rx, t, rz],
      [-rx, t, rz],
    ])
    const [r0x, r0y] = project([-124, b, rz])
    const [r1x, r1y] = project([124, b, rz])
    return (
      <g className="vault-plinth-layer">
        <polygon fill="#0b1219" points={sidePts} stroke="rgba(237, 191, 119, 0.16)" strokeWidth="0.8" />
        <polygon fill="#15202b" points={frontPts} stroke="rgba(237, 191, 119, 0.34)" strokeWidth="0.9" />
        <polygon fill={`url(#${uid}-plinth)`} points={topPts} stroke="rgba(210, 228, 240, 0.18)" strokeWidth="0.9" />
        {units === 'resources' && (
          <line
            x1={r0x}
            y1={r0y}
            x2={r1x}
            y2={r1y}
            stroke="rgba(237, 191, 119, 0.65)"
            strokeWidth="1.6"
            strokeDasharray={!calm ? '6 5' : undefined}
            className={!calm ? 'vault-bus-pulse' : undefined}
          />
        )}
      </g>
    )
  }

  return (
    <figure className="spatial-figure" data-units={units}>
      <svg
        className="spatial-canvas"
        viewBox="0 0 500 248"
        role="img"
        aria-label={'Rotatable model. ' + description}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(eventTargetId(e))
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
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id={glowId} x="-35%" y="-35%" width="170%" height="170%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="2.6"
              floodColor="#f3b755"
              floodOpacity="0.48"
            />
          </filter>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(196, 218, 232, 0.05)"
              strokeWidth="0.75"
            />
          </pattern>
          <linearGradient id={`${uid}-stone-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d3e4ec" />
            <stop offset="100%" stopColor="#7f9fae" />
          </linearGradient>
          <linearGradient id={`${uid}-stone-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7596a6" />
            <stop offset="100%" stopColor="#486372" />
          </linearGradient>
          <linearGradient id={`${uid}-gold-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe8bc" />
            <stop offset="100%" stopColor="#e8a748" />
          </linearGradient>
          <linearGradient id={`${uid}-gold-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8a647" />
            <stop offset="100%" stopColor="#9c6117" />
          </linearGradient>
          <linearGradient id={`${uid}-cool-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b9e6f6" />
            <stop offset="100%" stopColor="#6eb1cc" />
          </linearGradient>
          <linearGradient id={`${uid}-cool-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5da0bd" />
            <stop offset="100%" stopColor="#35637b" />
          </linearGradient>
          <linearGradient id={`${uid}-glass-wall`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(220, 236, 246, 0.11)" />
            <stop offset="45%" stopColor="rgba(160, 198, 218, 0.03)" />
            <stop offset="100%" stopColor="rgba(237, 191, 119, 0.07)" />
          </linearGradient>
          <linearGradient id={`${uid}-plinth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e2d39" />
            <stop offset="100%" stopColor="#0f1821" />
          </linearGradient>
          <radialGradient id={`${uid}-stage-aura`} cx="50%" cy="54%" r="55%">
            <stop offset="0%" stopColor="rgba(237, 191, 119, 0.14)" />
            <stop offset="55%" stopColor="rgba(96, 152, 184, 0.06)" />
            <stop offset="100%" stopColor="rgba(10, 18, 26, 0)" />
          </radialGradient>
        </defs>

        <rect width="500" height="248" fill={`url(#${gridId})`} rx="8" />
        <ellipse
          cx="250"
          cy="144"
          rx="224"
          ry="78"
          fill={`url(#${uid}-stage-aura)`}
        />

        {/* Shared 3D projected titanium base plinth rotating seamlessly with towers */}
        {basePlatform()}

        {/* Cloud routing ALB chassis header & load conduits */}
        {units === 'requests' && (
          <g className="routing-flow-layer">
            <rect
              x="162"
              y="8"
              width="176"
              height="26"
              rx="13"
              fill="#111d28"
              stroke={
                unservedRate > 0
                  ? 'rgba(240, 146, 120, 0.72)'
                  : 'rgba(237, 191, 119, 0.56)'
              }
              strokeWidth="1.1"
            />
            <circle
              cx="177"
              cy="21"
              r="3.2"
              fill={unservedRate > 0 ? '#f09474' : '#7cc5e0'}
            />
            <text x="256" y="25" textAnchor="middle" className="routing-hub-label">
              ALB Ingress · {routingRate} req/s
            </text>
            {placed.map((c) => {
              const topY =
                c.online !== false
                  ? Math.max(42, 146 - Math.ceil(c.value / 10) * 18)
                  : 144
              const [tx] = project([c.x, 0, 0])
              const healthy = c.online !== false && c.value > 0
              return (
                <g key={`flow-${c.label}`}>
                  <path
                    d={`M 250 34 C 250 54, ${tx.toFixed(1)} 48, ${tx.toFixed(1)} ${topY}`}
                    fill="none"
                    stroke={
                      c.online === false
                        ? 'rgba(240, 134, 112, 0.45)'
                        : healthy
                          ? '#7cc5e0'
                          : 'rgba(155, 180, 194, 0.25)'
                    }
                    strokeWidth={
                      healthy ? 1.6 + Math.min(2.2, c.value / 42) : 1.2
                    }
                    strokeDasharray={
                      healthy && !calm
                        ? '6 5'
                        : c.online === false
                          ? '3 4'
                          : undefined
                    }
                    className={
                      healthy && !calm ? 'routing-stream-path' : undefined
                    }
                  />
                  {c.online === false && (
                    <text
                      x={tx}
                      y={topY - 12}
                      textAnchor="middle"
                      className="routing-offline-tag"
                    >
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
              cx={x + 6}
              cy={y + 8}
              rx={units === 'resources' ? 46 : 52}
              ry="13"
              fill="#03070b"
              opacity=".62"
              filter={'url(#' + shadowId + ')'}
            />
          )
        })}

        {/* Sorted 3D resource / zone towers (back to front) — FIRST polygon element MUST remain rotated geometry for orientation assertion */}
        {placed
          .slice()
          .sort((a, b) => a.x * sin - b.x * sin)
          .map((c) => {
            const [cx] = project([c.x, 0, 0])
            const [tx, ty] = project([c.x, 0, 62])
            const amount =
              units === 'resources' ? c.value : Math.ceil(c.value / 10)
            const freshStart = c.value - (c.returned ?? 0)
            const hasFresh = units === 'resources' && (c.returned ?? 0) > 0
            return (
              <g key={`${c.label}-${stepKey}`}>
                {/* Real rotated 3D base deck first so first <polygon> reflects view angle */}
                {prism('base', c.x, -5, 5, 38, deckMat)}

                {/* Glass vault frame surrounding each resource bay / healthy zone rack */}
                <rect
                  x={cx - casingW / 2}
                  y={units === 'resources' ? 16 : 36}
                  width={casingW}
                  height={units === 'resources' ? 150 : 134}
                  rx="10"
                  fill={`url(#${uid}-glass-wall)`}
                  stroke={
                    hasFresh
                      ? 'rgba(237, 191, 119, 0.54)'
                      : c.online === false
                        ? 'rgba(240, 146, 120, 0.34)'
                        : 'rgba(182, 214, 232, 0.18)'
                  }
                  strokeWidth={hasFresh ? '1.2' : '0.85'}
                  className="vault-glass-casing"
                />

                {/* Glass top label plate for Resource Vaults */}
                {units === 'resources' && (
                  <text
                    x={cx}
                    y="32"
                    textAnchor="middle"
                    className={`vault-header-letter ${hasFresh ? 'is-lit' : ''}`}
                  >
                    {c.label}
                  </text>
                )}

                {Array.from({ length: amount }, (_, i) => {
                  const fresh = units === 'resources' && i >= freshStart
                  const height =
                    units === 'resources'
                      ? 11
                      : Math.min(10, c.value - i * 10) * 1.7
                  return prism(
                    'unit-' + i,
                    c.x,
                    i * (units === 'resources' ? 12 : 18),
                    height,
                    30,
                    fresh ? clayMat : units === 'requests' ? coolMat : stoneMat,
                    fresh,
                    fresh ? i - freshStart : 0,
                  )
                })}

                <text
                  x={tx}
                  y={ty + 7}
                  textAnchor="middle"
                  className="spatial-col-label"
                >
                  {c.label} · {c.value}
                  {c.online === false ? ' (off)' : units === 'resources' ? ' avail' : ''}
                </text>
                {units === 'requests' && c.online !== false && (
                  <text
                    x={tx}
                    y={ty + 21}
                    textAnchor="middle"
                    className="routing-cap-label"
                  >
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

function eventTargetId(e: PointerEvent<SVGSVGElement>) {
  return e.pointerId
}
