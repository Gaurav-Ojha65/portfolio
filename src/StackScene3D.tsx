import { useEffect, useRef, useState } from 'react'
import type { CoreSceneController, CoreSceneState } from './core/coreSceneWebGL'
import { mountComputationalCoreFallback2D } from './core/coreSceneFallback2D'
import type { StackProfileId, TraceStep } from './core/coreProfiles'

type StackScene3DProps = {
  active: number
  selectedModuleId: string | null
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
    const isMobile = matchMedia('(max-width: 820px)').matches
    const rect = host.getBoundingClientRect()
    const w = Math.max(260, Math.round(rect.width || 620))
    const h = Math.max(280, Math.round(rect.height || 480))

    const activateFallback = () => {
      if (disposed || fallbackRef.current) return
      controllerRef.current?.dispose()
      controllerRef.current = null
      setRendererMode('canvas')
      fallbackRef.current = mountComputationalCoreFallback2D({
        canvas,
        initialState: latestStateRef.current,
        onSelectLayer: (idx) => callbacksRef.current.onSelect(idx),
        onOrbitDrag: (yaw, pitch) => callbacksRef.current.onOrbitChange(yaw, pitch),
      })
      fallbackRef.current.resize(w, h)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        controllerRef.current?.setVisible(visible)
      },
      { threshold: 0.01, rootMargin: '420px 0px' },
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

    if (!hasWebGLSupport()) {
      activateFallback()
    } else {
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
            onContextLost: activateFallback,
          })
          controllerRef.current = ctrl
          ctrl.update(latestStateRef.current)
        })
        .catch(() => {
          activateFallback()
        })
    }

    return () => {
      disposed = true
      observer.disconnect()
        ro.disconnect()
      controllerRef.current?.dispose()
      controllerRef.current = null
      fallbackRef.current?.dispose()
      fallbackRef.current = null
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
      data-renderer={rendererMode}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className={`stack-canvas ${hovered !== null ? 'is-hover' : ''}`}
      />
      <div className="stack-scene-caption">
        DRAG TO ORBIT · CLICK LAYER OR HARDWARE MODULE
      </div>
    </div>
  )
}
