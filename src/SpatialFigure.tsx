import { useId, useRef, useState, type PointerEvent } from 'react'

type Column = {
  label: string
  value: number
  returned?: number
  online?: boolean
}
type Vertex = [number, number, number]
type Material = readonly [string, string, string]
const stone: Material = ['#a7c3cf', '#6b8d9c', '#45606e']
const clay: Material = ['#f5d296', '#d69d46', '#946722']
const deck: Material = ['#2d414e', '#1c2b35', '#121d24']
const cool: Material = ['#8ac4de', '#558ba6', '#33596d']

export default function SpatialFigure({
  columns,
  units,
}: {
  columns: Column[]
  units: 'resources' | 'requests'
}) {
  const shadow = useId()
  const [angle, setAngle] = useState(-22)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const yaw = (angle * Math.PI) / 180
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  function project([x, y, z]: Vertex): [number, number] {
    const depth = x * sin + z * cos
    return [250 + x * cos - z * sin, 165 + depth * 0.39 - y * 0.92]
  }
  function prism(
    key: string,
    x: number,
    base: number,
    height: number,
    radius: number,
    material: Material,
    returned = false,
  ) {
    const side = sin >= 0 ? x + radius : x - radius
    const front = radius,
      back = -radius,
      top = base + height
    const poly = (vertices: Vertex[]) =>
      vertices.map((v) => project(v).join(',')).join(' ')
    return (
      <g key={key} data-released={returned || undefined}>
        <polygon
          fill={material[2]}
          points={poly([
            [side, base, front],
            [side, base, back],
            [side, top, back],
            [side, top, front],
          ])}
        />
        <polygon
          fill={material[1]}
          points={poly([
            [x - radius, base, front],
            [x + radius, base, front],
            [x + radius, top, front],
            [x - radius, top, front],
          ])}
        />
        <polygon
          fill={material[0]}
          points={poly([
            [x - radius, top, back],
            [x + radius, top, back],
            [x + radius, top, front],
            [x - radius, top, front],
          ])}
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
    x: (i - (columns.length - 1) / 2) * (units === 'resources' ? 115 : 155),
  }))
  const description = columns
    .map(
      (c) => c.label + ' ' + c.value + (c.online === false ? ' offline' : ''),
    )
    .join(', ')
  return (
    <figure className="spatial-figure">
      <svg
        className="spatial-canvas"
        viewBox="0 0 500 233"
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
          <filter id={shadow} x="-50%" y="-75%" width="200%" height="250%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>
        {placed.map((c) => {
          const [x, y] = project([c.x, 0, 0])
          return (
            <ellipse
              key={c.label}
              cx={x + 7}
              cy={y + 5}
              rx="43"
              ry="12"
              fill="#233642"
              opacity=".17"
              filter={'url(#' + shadow + ')'}
            />
          )
        })}
        {placed
          .slice()
          .sort((a, b) => a.x * sin - b.x * sin)
          .map((c) => {
            const [tx, ty] = project([c.x, 0, 60])
            const amount =
              units === 'resources' ? c.value : Math.ceil(c.value / 10)
            return (
              <g key={c.label}>
                {prism('base', c.x, -4, 4, 36, deck)}
                {Array.from({ length: amount }, (_, i) => {
                  const fresh =
                    units === 'resources' && i >= c.value - (c.returned ?? 0)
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
                    fresh ? clay : units === 'requests' ? cool : stone,
                    fresh,
                  )
                })}
                <text x={tx} y={ty + 7} textAnchor="middle">
                  {c.label} · {c.value}
                  {c.online === false ? ' (off)' : ''}
                </text>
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
        <span>Drag to rotate</span>
      </figcaption>
    </figure>
  )
}
