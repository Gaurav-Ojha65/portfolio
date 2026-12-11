import { useEffect, useRef, useState } from 'react'
import type {
  CoreCalloutCoord,
  CoreSceneController,
  CoreSceneState,
} from './core/coreSceneWebGL'
import { mountComputationalCoreFallback2D } from './core/coreSceneFallback2D'
import type { StackProfileId, TraceStep } from './core/coreProfiles'

type StackScene3DProps = {
  active: number
  selectedModuleId: string | null
  selectedModuleLabel?: string | null
  progress: number
  profileId: StackProfileId
  calm: boolean
  explode: number | null
  orbitYawDeg: number
  orbitPitchDeg: number
  tracing: boolean
  tracePaused: boolean
  tracePhase: number
  traceOrder: readonly [TraceStep, TraceStep, TraceStep, TraceStep]
  onOrbitChange: (yawDeg: number, pitchDeg: number) => void
  onSelect: (index: number) => void
  onSelectModule: (moduleId: string | null) => void
}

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

export default function StackScene3D({
  active,
  selectedModuleId,
  selectedModuleLabel,
  progress,
  profileId,
  calm,
  explode,
  orbitYawDeg,
  orbitPitchDeg,
  tracing,
  tracePaused,
  tracePhase,
  traceOrder,
  onOrbitChange,
  onSelect,
  onSelectModule,
}: StackScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controllerRef = useRef<CoreSceneController | null>(null)
  const fallbackRef = useRef<ReturnType<typeof mountComputationalCoreFallback2D> | null>(null)

  const [hovered, setHovered] = useState<number | null>(null)
  const [rendererMode, setRendererMode] = useState<'webgl' | 'canvas'>('webgl')
  const [callout, setCallout] = useState<CoreCalloutCoord>(null)

  const callbacksRef = useRef({ onOrbitChange, onSelect, onSelectModule })
  callbacksRef.current = { onOrbitChange, onSelect, onSelectModule }

  const statePayload: CoreSceneState = {
    activeLayer: active,
    selectedModuleId,
    progress,
    profileId,
    calm,
    explode,
    orbitYawDeg,
    orbitPitchDeg,
    tracing,
    tracePaused,
    tracePhase,
    traceOrder,
  }
  const latestStateRef = useRef(statePayload)
  latestStateRef.current = statePayload

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    let disposed = false
    let webglBootStarted = false
    const isMobile = matchMedia('(max-width: 820px)').matches
    const rect = host.getBoundingClientRect()
    const w = Math.max(260, Math.round(rect.width || 620))
    const h = Math.max(280, Math.round(rect.height || 480))

    const activateFallback = () => {
      if (!disposed) setRendererMode('canvas')
    }

    if (rendererMode === 'canvas') {
      fallbackRef.current = mountComputationalCoreFallback2D({
        canvas,
        initialState: latestStateRef.current,
        onSelectLayer: (idx) => callbacksRef.current.onSelect(idx),
        onOrbitDrag: (yaw, pitch) => callbacksRef.current.onOrbitChange(yaw, pitch),
      })
      fallbackRef.current.resize(w, h)
    }

    const startWebGL = () => {
      if (disposed || webglBootStarted || fallbackRef.current) return
      webglBootStarted = true
      import('./core/coreSceneWebGL')
        .then(({ mountComputationalCoreWebGL }) => {
          if (disposed) return
          const rNow = host.getBoundingClientRect()
          const rw = Math.max(260, Math.round(rNow.width || w))
          const rh = Math.max(280, Math.round(rNow.height || h))
          setRendererMode('webgl')
          const ctrl = mountComputationalCoreWebGL({
            canvas,
            width: rw,
            height: rh,
            isMobile,
            initialState: latestStateRef.current,
            onHoverLayer: (idx) => setHovered(idx),
            onSelectLayer: (idx) => callbacksRef.current.onSelect(idx),
            onSelectModule: (modId) => callbacksRef.current.onSelectModule(modId),
            onOrbitDrag: (yaw, pitch) =>
              callbacksRef.current.onOrbitChange(yaw, pitch),
            onProjectCallout: (next) => {
              setCallout((prev) => {
                if (!prev && !next) return prev
                if (
                  prev &&
                  next &&
                  Math.abs(prev.xPct - next.xPct) < 0.35 &&
                  Math.abs(prev.yPct - next.yPct) < 0.35 &&
                  prev.layerIndex === next.layerIndex
                ) {
                  return prev
                }
                return next
              })
            },
            onContextLost: activateFallback,
          })
          controllerRef.current = ctrl
          ctrl.update(latestStateRef.current)
          const metrics = ctrl.getMetrics()
          canvas.dataset.geometries = String(metrics.geometries)
          canvas.dataset.textures = String(metrics.textures)
        })
        .catch(() => {
          activateFallback()
        })
    }

    // Defer 578 kB Three.js chunk load until nearing viewport so Hero LCP pays zero contention on initial load
    const canUseWebGL = rendererMode === 'webgl' && hasWebGLSupport()
    const nearViewport = () => {
      const box = host.getBoundingClientRect()
      return box.top < window.innerHeight + 650
    }
    const wantsImmediate =
      window.location.hash.includes('stack') ||
      window.scrollY > 120 ||
      nearViewport()

    if (rendererMode === 'webgl' && !canUseWebGL) {
      activateFallback()
    } else if (canUseWebGL && wantsImmediate) {
      startWebGL()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        if (visible && canUseWebGL && !webglBootStarted) {
          startWebGL()
        }
        controllerRef.current?.setVisible(visible)
      },
      { threshold: 0.01, rootMargin: '650px 0px' },
    )
    observer.observe(host)

    const onScrollStart = () => {
      if (canUseWebGL && !webglBootStarted && nearViewport()) {
        startWebGL()
      }
    }
    window.addEventListener('scroll', onScrollStart, { passive: true })

    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect()
      const rw = Math.max(260, Math.round(r.width))
      const rh = Math.max(280, Math.round(r.height))
      controllerRef.current?.resize(rw, rh)
      fallbackRef.current?.resize(rw, rh)
    })
    ro.observe(host)

    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('scroll', onScrollStart)
      ro.disconnect()
      controllerRef.current?.dispose()
      controllerRef.current = null
      fallbackRef.current?.dispose()
      fallbackRef.current = null
    }
  }, [rendererMode])

  useEffect(() => {
    controllerRef.current?.update(statePayload)
    fallbackRef.current?.update(statePayload)
  }, [
    active,
    selectedModuleId,
    progress,
    profileId,
    calm,
    explode,
    orbitYawDeg,
    orbitPitchDeg,
    tracing,
    tracePaused,
    tracePhase,
    traceOrder,
  ])

  return (
    <div
      ref={hostRef}
      className="stack-canvas-host"
      data-renderer={rendererMode}
      aria-hidden="true"
    >
      <canvas
        key={rendererMode}
        ref={canvasRef}
        className={`stack-canvas ${hovered !== null ? 'is-hover' : ''}`}
      />
      {callout && selectedModuleLabel && (
        <svg className="stack-callout-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={`${callout.xPct.toFixed(1)},${callout.yPct.toFixed(1)} ${Math.min(88, callout.xPct + 7).toFixed(1)},${Math.max(8, callout.yPct - 8).toFixed(1)} 95,${Math.max(8, callout.yPct - 8).toFixed(1)}`}
            fill="none"
            stroke="rgba(237, 191, 119, 0.56)"
            strokeWidth="0.28"
          />
          <circle
            cx={callout.xPct}
            cy={callout.yPct}
            r="0.7"
            fill="#f4c47a"
          />
        </svg>
      )}
      {callout && selectedModuleLabel && (
        <div
          className="stack-callout-tag"
          style={{ top: `${Math.max(6, Math.min(82, callout.yPct - 9)).toFixed(1)}%` }}
        >
          {selectedModuleLabel}
        </div>
      )}
      <div className="stack-scene-caption">
        DRAG TO ORBIT · CLICK LAYER OR HARDWARE MODULE
      </div>
    </div>
  )
}
