import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
  const previewRef = useRef<HTMLCanvasElement>(null)
  const controllerRef = useRef<CoreSceneController | null>(null)
  const fallbackRef = useRef<ReturnType<typeof mountComputationalCoreFallback2D> | null>(null)

  const [hovered, setHovered] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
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

  // Paint the interactive diagram before the browser's first paint, including
  // on recovery. WebGL must use a separate canvas once a 2D context exists.
  useLayoutEffect(() => {
    const host = hostRef.current
    const canvas = previewRef.current
    if (!host || !canvas || ready) return
    const preview = mountComputationalCoreFallback2D({
      canvas,
      initialState: latestStateRef.current,
      onSelectLayer: (idx) => callbacksRef.current.onSelect(idx),
      onOrbitDrag: (yaw, pitch) => callbacksRef.current.onOrbitChange(yaw, pitch),
    })
    preview.resize(host.clientWidth, host.clientHeight)
    fallbackRef.current = preview
    return () => {
      preview.dispose()
      fallbackRef.current = null
    }
  }, [ready])

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    let disposed = false
    let started = false
    let visible = false
    let verified = false
    let watchdog: number | undefined
    const activateFallback = () => {
      if (disposed) return
      window.clearTimeout(watchdog)
      disposed = true
      setReady(false)
      setFailed(true)
      setHovered(null)
      setCallout(null)
      controllerRef.current?.dispose()
      controllerRef.current = null
    }

    const startWebGL = async () => {
      if (disposed || started) return
      started = true
      watchdog = window.setTimeout(activateFallback, 15000)
      try {
        const context = canvas.getContext('webgl2', {
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        })
        if (!context) return activateFallback()
        const { mountComputationalCoreWebGL } = await import('./core/coreSceneWebGL')
        if (disposed) return
        if (context.isContextLost()) return activateFallback()
        const ctrl = mountComputationalCoreWebGL({
          canvas,
          context,
          width: host.clientWidth,
          height: host.clientHeight,
          isMobile: matchMedia('(max-width: 820px)').matches,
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
          onFailure: activateFallback,
          onFirstFrame: () => {
            if (disposed) return
            window.clearTimeout(watchdog)
            verified = true
            setReady(true)
            if (!visible) controllerRef.current?.setVisible(false)
          },
        })
        controllerRef.current = ctrl
      } catch {
        activateFallback()
      }
    }

    // The import can resolve after a visibility change. Always draw once,
    // then use the latest visibility for subsequent animation frames.
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) void startWebGL()
        if (verified) controllerRef.current?.setVisible(visible)
      },
      { rootMargin: '650px 0px' },
    )
    observer.observe(host)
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
      window.clearTimeout(watchdog)
      ro.disconnect()
      controllerRef.current?.dispose()
      controllerRef.current = null
    }
  }, [])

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
      data-renderer={ready ? 'webgl' : 'canvas'}
      data-status={failed ? 'fallback' : ready ? 'ready' : 'loading'}
      aria-hidden="true"
    >
      {!ready && <canvas ref={previewRef} className="stack-canvas" />}
      {!failed && (
        <canvas
          ref={canvasRef}
          className={ready ? (hovered !== null ? 'stack-canvas is-hover' : 'stack-canvas') : undefined}
          style={{ visibility: ready ? 'visible' : 'hidden' }}
        />
      )}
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
