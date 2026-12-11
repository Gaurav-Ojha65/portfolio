import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import {
  createLabFallback2D,
  type LabColumnState,
  type LabHudAnchors,
  type LabProcessStation,
  type LabSceneController,
  type LabSceneState,
} from './lab/labSceneFallback2D'

function hasWebGLSupport(): boolean {
  try {
    const probe = document.createElement('canvas')
    return Boolean(
      probe.getContext('webgl2', { alpha: true }) ||
      probe.getContext('webgl', { alpha: true }),
    )
  } catch {
    return false
  }
}

export default function SpatialFigure({
  columns,
  units,
  active = true,
  stepKey = 0,
  calm = false,
  routingRate = 0,
  routingCap = 60,
  unservedRate = 0,
  processes,
  activeProcIdx,
  releasedProcIdx,
}: {
  columns: LabColumnState[]
  units: 'resources' | 'requests'
  active?: boolean
  stepKey?: number
  calm?: boolean
  routingRate?: number
  routingCap?: number
  unservedRate?: number
  processes?: LabProcessStation[]
  highlightProcs?: number
  activeProcIdx?: number | null
  releasedProcIdx?: number | null
}) {
  const uid = useId().replace(/:/g, '')
  const [angle, setAngle] = useState(-22)
  const [rendererMode, setRendererMode] = useState<'webgl' | 'canvas'>('webgl')
  const [inView, setInView] = useState(false)
  const [hasActivated, setHasActivated] = useState(active)
  const [hudAnchors, setHudAnchors] = useState<LabHudAnchors | null>(null)
  const lastHudRef = useRef<LabHudAnchors | null>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctrlRef = useRef<LabSceneController | null>(null)
  const drag = useRef<{ x: number; angle: number } | null>(null)

  const sceneState: LabSceneState = {
    mode: units,
    yawDeg: angle,
    calm,
    stepKey,
    columns,
    processes,
    nextProcIdx: activeProcIdx,
    releasedProcIdx,
    routingRate,
    routingCap,
    unservedRate,
  }
  const latestStateRef = useRef(sceneState)
  latestStateRef.current = sceneState
  const activeInViewRef = useRef(false)

  useEffect(() => {
    if (active) setHasActivated(true)
  }, [active])

  // Boot 3D WebGL or Canvas 2D fallback only when active and entering viewport
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const near = () => {
      const box = host.getBoundingClientRect()
      return box.width > 0 && box.bottom > -480 && box.top < window.innerHeight + 480
    }
    if (
      active &&
      (window.location.hash.includes('experiments') ||
        window.location.hash.includes('lab') ||
        near())
    ) {
      setInView(true)
    }

    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((e) => e.isIntersecting)
        if (vis) setInView(true)
        activeInViewRef.current = vis && active
        ctrlRef.current?.setVisible(activeInViewRef.current)
      },
      { threshold: 0.01, rootMargin: '480px 0px' },
    )
    io.observe(host)
    return () => io.disconnect()
  }, [active])

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas || !hasActivated || !inView) return

    let disposed = false
    let contextLost = false

    const rect = host.getBoundingClientRect()
    const initW = Math.max(260, Math.round(rect.width || 560))
    const initH = Math.max(220, Math.round(rect.height || 340))

    const pushHud = (next: LabHudAnchors) => {
      const prev = lastHudRef.current
      if (
        prev &&
        prev.items.length === next.items.length &&
        Math.abs(prev.deckPoly[0][0] - next.deckPoly[0][0]) < 0.4 &&
        Math.abs(prev.deckPoly[0][1] - next.deckPoly[0][1]) < 0.4 &&
        prev.items.every(
          (it, idx) =>
            Math.abs(it.top[0] - next.items[idx].top[0]) < 0.4 &&
            Math.abs(it.bottom[0] - next.items[idx].bottom[0]) < 0.4,
        )
      ) {
        return
      }
      lastHudRef.current = next
      setHudAnchors(next)
    }

    const activateFallback = () => {
      if (!disposed) setRendererMode('canvas')
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      contextLost = true
      activateFallback()
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    if (rendererMode === 'canvas') {
      const fb = createLabFallback2D(canvas, pushHud)
      ctrlRef.current = fb
      fb.resize(initW, initH)
      fb.update(latestStateRef.current)
    } else if (!hasWebGLSupport()) {
      activateFallback()
    } else {
      import('./lab/labSceneWebGL')
        .then(({ createLabSceneWebGL }) => {
          if (disposed || contextLost) return
          const rNow = host.getBoundingClientRect()
          const rw = Math.max(260, Math.round(rNow.width || initW))
          const rh = Math.max(220, Math.round(rNow.height || initH))
          setRendererMode('webgl')
          const gl = createLabSceneWebGL(canvas, units, pushHud)
          ctrlRef.current = gl
          gl.resize(rw, rh)
          gl.update(latestStateRef.current)
          gl.setVisible(activeInViewRef.current)
        })
        .catch(() => {
          activateFallback()
        })
    }

    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect()
      if (r.width > 10 && r.height > 10) {
        ctrlRef.current?.resize(r.width, r.height)
      }
    })
    ro.observe(host)

    return () => {
      disposed = true
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      ctrlRef.current?.dispose()
      ctrlRef.current = null
    }
  }, [hasActivated, inView, rendererMode, units])

  // Sync live simulation parameters & angle to active renderer
  useEffect(() => {
    ctrlRef.current?.setVisible(active && activeInViewRef.current)
    ctrlRef.current?.update(sceneState)
  })

  function move(event: PointerEvent<HTMLDivElement>) {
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

  // Synchronized 2D projection helper for crisp HUD overlays + deck polygon tracking
  const yaw = (angle * Math.PI) / 180
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  const hudProj = (x: number, y: number, z: number): [number, number] => {
    const depth = x * sin + z * cos
    const yOrigin = units === 'resources' ? 236 : 206
    return [280 + x * cos - z * sin, yOrigin + depth * 0.34 - y]
  }
  // Compute deck outline synchronously from angle so orientation checks update in 0ms
  const deckPolygonPts = [
    hudProj(-186, 0, -76),
    hudProj(186, 0, -76),
    hudProj(186, 0, 76),
    hudProj(-186, 0, 76),
  ]
    .map((p) => p.map((n) => n.toFixed(1)).join(','))
    .join(' ')

  const placedHud = columns.map((c, i) => ({
    ...c,
    x: (i - (columns.length - 1) / 2) * (units === 'resources' ? 124 : 184),
  }))

  const description = columns
    .map(
      (c) => c.label + ' ' + c.value + (c.online === false ? ' offline' : ''),
    )
    .join(', ')

  const activeZonesCount = columns.filter((c) => c.online !== false).length

  return (
    <figure className="spatial-figure" data-units={units}>
      <div
        ref={hostRef}
        className="lab-3d-viewport"
        data-renderer={rendererMode}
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
        <canvas
          key={rendererMode}
          ref={canvasRef}
          className="lab-3d-canvas"
          aria-hidden="true"
        />

        {/* Crisp Vector HUD Overlay synced to live 3D camera yaw & algorithm state */}
        <svg
          className="lab-hud-svg"
          viewBox="0 0 560 320"
          aria-hidden="true"
        >
          {/* First rotated 3D footprint polygon tracks view angle directly */}
          <polygon
            points={deckPolygonPts}
            fill="none"
            stroke="rgba(237, 191, 119, 0.14)"
            strokeWidth="0.9"
          />

          {/* Subtle precision viewport corner reticles */}
          <path
            d="M14 26V14H26 M534 14H546V26 M14 294V306H26 M534 306H546V294"
            fill="none"
            stroke="rgba(182, 212, 228, 0.25)"
            strokeWidth="1.2"
          />

          {units === 'resources' &&
            placedHud.map((c, idx) => {
              const projected = hudAnchors?.items[idx]
              const [topX, topY] = projected
                ? projected.top
                : hudProj(c.x, 188, -22)
              const [botX, botY] = projected
                ? projected.bottom
                : hudProj(c.x, 0, 74)
              const freed = c.returned ?? 0
              return (
                <g key={`${uid}-res-${c.label}`}>
                  <g
                    transform={`translate(${topX.toFixed(1)}, ${Math.max(24, topY).toFixed(1)})`}
                  >
                    <rect
                      x="-18"
                      y="-13"
                      width="36"
                      height="20"
                      rx="6"
                      fill="#0f1821"
                      fillOpacity="0.9"
                      stroke={
                        freed > 0 ? '#f3be63' : 'rgba(182, 214, 232, 0.34)'
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="1"
                      textAnchor="middle"
                      className={`hud-chamber-tag ${freed > 0 ? 'is-freed' : ''}`}
                    >
                      {c.label}
                    </text>
                  </g>

                  {Array.from({ length: freed }, (_, uIdx) => (
                    <circle
                      key={`rel-${idx}-${uIdx}`}
                      cx={topX + (uIdx - (freed - 1) / 2) * 11}
                      cy={Math.max(44, topY + 16)}
                      r="3.2"
                      fill="#f5c062"
                      stroke="#fff0c8"
                      strokeWidth="0.9"
                      data-released="true"
                    />
                  ))}

                  <g
                    transform={`translate(${botX.toFixed(1)}, ${Math.min(300, botY).toFixed(1)})`}
                  >
                    <rect
                      x="-44"
                      y="-11"
                      width="88"
                      height="20"
                      rx="6"
                      fill="#0c141c"
                      fillOpacity="0.9"
                      stroke={
                        freed > 0
                          ? 'rgba(243, 190, 99, 0.56)'
                          : 'rgba(170, 200, 218, 0.28)'
                      }
                    />
                    <text x="0" y="3" textAnchor="middle" className="hud-avail-text">
                      {c.label} · {c.value} avail{freed > 0 ? ` (+${freed})` : ''}
                    </text>
                  </g>
                </g>
              )
            })}

          {units === 'requests' && (
            <g>
              {(() => {
                const [ax, ay] = hudAnchors?.alb ?? hudProj(0, 88, -68)
                const isOutage = activeZonesCount === 0 && routingRate > 0
                return (
                  <g
                    transform={`translate(${ax.toFixed(1)}, ${Math.max(26, ay - 6).toFixed(1)})`}
                  >
                    <rect
                      x="-86"
                      y="-13"
                      width="172"
                      height="24"
                      rx="12"
                      fill="#0e1720"
                      fillOpacity="0.94"
                      stroke={
                        isOutage || unservedRate > 0
                          ? 'rgba(240, 146, 120, 0.78)'
                          : 'rgba(237, 191, 119, 0.56)'
                      }
                      strokeWidth="1.1"
                    />
                    <text x="0" y="3" textAnchor="middle" className="hud-alb-label">
                      {isOutage
                        ? `OUTAGE · 0/${routingRate} req/s served`
                        : `ALB Ingress · ${routingRate} req/s`}
                    </text>
                  </g>
                )
              })()}

              {placedHud.map((c, idx) => {
                const projected = hudAnchors?.items[idx]
                const [zx, zy] = projected
                  ? projected.bottom
                  : hudProj(c.x * 0.9, -12, 86)
                const [failX, failY] = projected
                  ? projected.warn
                  : hudProj(c.x * 0.85, 62, 18)
                const on = c.online !== false
                const otherOn = columns[idx === 0 ? 1 : 0]?.online !== false
                return (
                  <g key={`${uid}-az-${c.label}`}>
                    <g
                      transform={`translate(${zx.toFixed(1)}, ${Math.min(300, zy).toFixed(1)})`}
                    >
                      <rect
                        x="-62"
                        y="-12"
                        width="124"
                        height="22"
                        rx="7"
                        fill="#0c141c"
                        fillOpacity="0.92"
                        stroke={
                          !on
                            ? 'rgba(240, 146, 120, 0.58)'
                            : unservedRate > 0 && c.value >= routingCap
                              ? 'rgba(243, 190, 99, 0.65)'
                              : 'rgba(124, 197, 224, 0.36)'
                        }
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        className={`hud-zone-text ${!on ? 'is-off' : ''}`}
                      >
                        {c.label} ·{' '}
                        {on ? `${c.value}/${routingCap} req/s` : 'OFFLINE · 0 req/s'}
                      </text>
                    </g>
                    {!on && (
                      <g
                        transform={`translate(${failX.toFixed(1)}, ${failY.toFixed(1)})`}
                      >
                        <rect
                          x="-66"
                          y="-11"
                          width="132"
                          height="20"
                          rx="6"
                          fill="#1c1114"
                          fillOpacity="0.9"
                          stroke="rgba(240, 146, 120, 0.68)"
                          strokeWidth="1"
                        />
                        <text x="0" y="3" textAnchor="middle" className="routing-offline-tag">
                          {otherOn ? 'OFFLINE · FAILOVER →' : 'AZ OFFLINE'}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
            </g>
          )}
        </svg>
      </div>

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
            ? 'Gold modules = newly freed · Drag to rotate'
            : units === 'requests'
              ? 'Drag to inspect campus · Packet pulses illustrative'
              : 'Drag to rotate 3D chamber bench'}
        </span>
      </figcaption>
    </figure>
  )
}
