import { Suspense, useEffect, useRef, useState } from 'react'
import './below-fold'
import { ArrowUpRight, Pause, Play, RotateCcw, Square } from 'lucide-react'
import type { SystemId } from './data/architecture'
import { Disclosure } from './Disclosure'
import { lazySafe } from './lazySafe'
import { useCalmMode } from './Navigation'
import { stackLayers, stackProfiles, type StackProfileId } from './core/coreProfiles'

const StackScene3D = lazySafe(() => import('./StackScene3D'))

const marqueeItems = [
  'ML MODELS',
  'FASTAPI',
  'SPRING BOOT',
  'POSTGRESQL',
  'PYTORCH',
  'TERRAFORM',
  'ANSIBLE',
  'REACT',
  'AWS 2-AZ VPC',
  'DOCKER',
]

export default function StackStory({
  onOpenSystem,
  guidedProfile,
  guidedLayer,
  explorationTag,
}: {
  onOpenSystem?: (id: SystemId) => void
  guidedProfile?: StackProfileId
  guidedLayer?: 0 | 1 | 2 | 3
  explorationTag?: string
}) {
  const section = useRef<HTMLElement>(null)
  const manualLock = useRef<{ layer: number; y: number } | null>(null)
  const [active, setActive] = useState(0)
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [profileId, setProfileId] = useState<StackProfileId>('overview')
  const [explode, setExplode] = useState<number | null>(null)
  const [orbitYaw, setOrbitYaw] = useState(0)
  const [orbitPitch, setOrbitPitch] = useState(0)
  const [tracing, setTracing] = useState(false)
  const [tracePaused, setTracePaused] = useState(false)
  const [traceHop, setTraceHop] = useState(0)
  const calm = useCalmMode()

  useEffect(() => {
    if (!guidedProfile) return
    setProfileId(guidedProfile)
    setSelectedModuleId(null)
    if (tracing) setTraceHop(0)
  }, [guidedProfile])

  useEffect(() => {
    if (guidedLayer === undefined) return
    manualLock.current = { layer: guidedLayer, y: window.scrollY }
    setActive(guidedLayer)
    setProgress(guidedLayer / 3)
  }, [guidedLayer])

  const profile =
    stackProfiles.find((p) => p.id === profileId) ?? stackProfiles[0]

  const selectLayer = (index: number) => {
    manualLock.current = { layer: index, y: window.scrollY }
    setActive(index)
    setProgress(index / 3)
    setSelectedModuleId(null)
  }

  // Request trace advances through the selected system's actual runtime hop sequence
  useEffect(() => {
    if (!tracing || tracePaused) return
    const timer = window.setInterval(() => {
      setTraceHop((curr) => {
        const next = (curr + 1) % 4
        setActive(profile.traceSteps[next].layerIndex)
        return next
      })
    }, 1500)
    return () => window.clearInterval(timer)
  }, [tracing, tracePaused, profile])

  // Sync active layer when user initiates tracing or switches project while tracing
  useEffect(() => {
    if (!tracing) return
    setActive(profile.traceSteps[traceHop].layerIndex)
  }, [tracing, traceHop, profile])

  // Scroll-driven layer and explosion progression on non-calm desktop
  useEffect(() => {
    const el = section.current
    if (!el || calm) return
    const narrow = matchMedia('(max-width: 820px)')
    let visible = false
    let raf = 0

    const sync = () => {
      raf = 0
      if (!visible || narrow.matches || tracing) return
      if (manualLock.current !== null) {
        if (Math.abs(window.scrollY - manualLock.current.y) < 160) return
        manualLock.current = null
      }
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const ratio = Math.max(0, Math.min(1, -rect.top / total))
      setProgress(ratio)
      const next = Math.min(3, Math.floor(ratio * 3.999))
      setActive((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (!raf && visible && !narrow.matches && !tracing) {
        raf = requestAnimationFrame(sync)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) schedule()
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [tracing, calm])

  const baseLayer = stackLayers[active]
  const override = profile.layerOverrides[active as 0 | 1 | 2 | 3]
  const shownSummary = override?.summary ?? baseLayer.summary
  const shownResponsibility =
    override?.responsibility ?? baseLayer.responsibility
  const shownMetrics = override?.metrics ?? baseLayer.metrics
  const shownTools = override?.tools ?? baseLayer.tools
  const shownEvidenceLabel = override?.evidenceLabel ?? baseLayer.evidenceLabel
  const shownEvidenceHref = override?.evidenceHref ?? baseLayer.evidenceHref
  const shownModules = override?.modules ?? baseLayer.modules
  const activeModule =
    selectedModuleId
      ? shownModules.find((m) => m.id === selectedModuleId) ?? shownModules[0]
      : null

  const explodePct = Math.round(
    (explode !== null ? explode : 0.34 + progress * 0.38) * 100,
  )

  const startTrace = () => {
    setTraceHop(0)
    setTracePaused(false)
    setTracing(true)
    setActive(profile.traceSteps[0].layerIndex)
    setSelectedModuleId(null)
  }

  const stopTrace = () => {
    setTracing(false)
    setTracePaused(false)
    setTraceHop(0)
  }

  const resetMachine = () => {
    stopTrace()
    setExplode(null)
    setOrbitYaw(0)
    setOrbitPitch(0)
    setProfileId('overview')
    selectLayer(0)
  }

  return (
    <section
      id="stack-story"
      ref={section}
      className="stack-story"
      data-calm={calm ? 'true' : undefined}
      aria-labelledby="stack-story-heading"
    >
      <div className="stack-pin">
        <div className="wrap stack-head">
          <div className="stack-kicker">
            <span>Architecture in four strata · The Computational Core</span>
            <h2 id="stack-story-heading" className="stack-heading">
              End to end, without handoffs<span>.</span>
            </h2>
          </div>
          <div
            className="stack-selector"
            role="group"
            aria-label="Engineering stack layers"
          >
            {stackLayers.map((layer, i) => (
              <button
                key={layer.code}
                type="button"
                aria-pressed={active === i}
                onClick={() => selectLayer(i)}
              >
                <span>{layer.code}</span>
                {layer.title.replace('.', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="wrap stack-profiles-bar">
          <div
            className="stack-profile-group"
            role="group"
            aria-label="Project stack configurations"
          >
            {stackProfiles.map((p) => (
              <button
                key={p.id}
                type="button"
                className="stack-profile-pill"
                aria-pressed={profileId === p.id}
                onClick={() => {
                  setProfileId(p.id)
                  setSelectedModuleId(null)
                  if (tracing) setTraceHop(0)
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="stack-metaphor-note">
            {profile.label} configuration
          </span>
        </div>

        {explorationTag && (
          <div className="wrap">
            <p className="section-intel-banner" aria-label="Active guided exploration">
              <span>Guided exploration active:</span>
              <strong>{explorationTag}</strong>
            </p>
          </div>
        )}

        <div className="wrap stack-grid">
          <div className="stack-copy" key={`${baseLayer.code}-${profileId}`}>
            <p className="stack-tag">{baseLayer.tag}</p>
            <h3>{baseLayer.title}</h3>

            {override?.notApplicable && (
              <p className="stack-na-note" role="note">
                <strong>Layer scope:</strong> {override.notApplicable}
              </p>
            )}

            <div className="stack-responsibility">
              <span>Role in {profile.label}</span>
              <p>{shownResponsibility}</p>
            </div>

            <div
              className="stack-modules"
              role="group"
              aria-label="Layer hardware modules"
            >
              {shownModules.map((mod) => {
                const selected = activeModule?.id === mod.id
                return (
                  <button
                    key={mod.id}
                    type="button"
                    className="stack-module-btn"
                    aria-pressed={selected}
                    onClick={() =>
                      setSelectedModuleId(
                        selected && selectedModuleId ? null : mod.id,
                      )
                    }
                  >
                    <strong>{mod.label}</strong>
                  </button>
                )
              })}
            </div>

            {activeModule && (
              <p className="stack-module-detail">
                <b>{activeModule.label} ({activeModule.spec}):</b>{' '}
                {activeModule.role}
              </p>
            )}

            <div className="stack-metrics">
              {shownMetrics.slice(0, 3).map((metric) => (
                <span key={metric}>{metric}</span>
              ))}
            </div>

            <Disclosure
              label="Specifications &amp; proof"
              hint={shownTools.length + ' tools'}
              variant="dark"
            >
              <p className="stack-summary">{shownSummary}</p>
              <ul className="stack-tools" aria-label="Layer technologies">
                {shownTools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>

              <div className="stack-links-row">
                <a
                  href={shownEvidenceHref}
                  target="_blank"
                  rel="noreferrer"
                  className="stack-evidence-link"
                >
                  {shownEvidenceLabel} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                {profile.id !== 'overview' && onOpenSystem && (
                  <button
                    type="button"
                    className="stack-arch-jump"
                    onClick={() => onOpenSystem(profile.id as SystemId)}
                  >
                    Open {profile.label} study ↓
                  </button>
                )}
              </div>
            </Disclosure>
          </div>

          <div className="stack-stage-column">
            <div className="stack-stage">
              <Suspense
                fallback={
                  <div className="stack-canvas-host" aria-hidden="true" />
                }
              >
                <StackScene3D
                  active={active}
                  selectedModuleId={selectedModuleId}
                  selectedModuleLabel={selectedModuleId ? activeModule?.label : null}
                  progress={progress}
                  profileId={profileId}
                  calm={calm}
                  explode={explode}
                  orbitYawDeg={orbitYaw}
                  orbitPitchDeg={orbitPitch}
                  tracing={tracing}
                  tracePaused={tracePaused}
                  tracePhase={traceHop}
                  traceOrder={profile.traceSteps}
                  onOrbitChange={(yaw, pitch) => {
                    setOrbitYaw(yaw)
                    setOrbitPitch(pitch)
                  }}
                  onSelect={selectLayer}
                  onSelectModule={(id) => setSelectedModuleId(id)}
                />
              </Suspense>
            </div>

            <div
              className="stack-machine-controls"
              aria-label="Stack inspection controls"
            >
              <label className="stack-control-slider">
                <span>Explode · {explodePct}%</span>
                <input
                  type="range"
                  aria-label="Explode stack layers"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(e) => {
                    manualLock.current = { layer: active, y: window.scrollY }
                    setExplode(Number(e.target.value) / 100)
                  }}
                />
              </label>

              <label className="stack-control-slider">
                <span>Orbit · {orbitYaw}°</span>
                <input
                  type="range"
                  aria-label="Orbit stack view"
                  min={-42}
                  max={42}
                  value={orbitYaw}
                  onChange={(e) => setOrbitYaw(Number(e.target.value))}
                />
              </label>

              <div className="stack-control-buttons">
                {!tracing ? (
                  <button
                    type="button"
                    className="stack-ctrl-btn"
                    aria-pressed="false"
                    onClick={startTrace}
                  >
                    <Play size={13} aria-hidden="true" /> Trace request
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="stack-ctrl-btn"
                      aria-pressed={!tracePaused}
                      onClick={() => setTracePaused((p) => !p)}
                    >
                      {tracePaused ? (
                        <>
                          <Play size={13} aria-hidden="true" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause size={13} aria-hidden="true" /> Pause
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="stack-ctrl-btn is-quiet"
                      onClick={startTrace}
                    >
                      Replay
                    </button>
                    <button
                      type="button"
                      className="stack-ctrl-btn is-quiet"
                      onClick={stopTrace}
                    >
                      <Square size={12} aria-hidden="true" /> Stop
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="stack-ctrl-btn is-quiet"
                  onClick={resetMachine}
                >
                  <RotateCcw size={13} aria-hidden="true" /> Reset view
                </button>
              </div>
            </div>

            {tracing && (
              <div className="stack-trace-readout" role="status">
                <strong>
                  {profile.traceSteps[traceHop].entryLabel} (Illustrative walkthrough):
                </strong>{' '}
                {profile.traceSteps[traceHop].summary}
              </div>
            )}
          </div>
        </div>

        <div className="stack-ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx}>
                {item}
                <i />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
