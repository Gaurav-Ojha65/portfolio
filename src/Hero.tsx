import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { isCalmMode, resumeUrl, useCalmMode } from './Navigation'
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MoveHorizontal,
} from 'lucide-react'
import { OrbitalRibbon, MobileDomains, type OrbitHandle } from './OrbitalRibbon'
import {
  createPortraitRenderer,
  portraitOutline,
  type ReliefFrame,
} from './portraitRelief'

export type VisitorPreset = 'explorer' | 'recruiter' | 'engineer'

export default function Hero({
  onSkill,
  visitorMode = 'explorer',
  onVisitorMode,
}: {
  onSkill: (skill: string) => void
  visitorMode?: VisitorPreset
  onVisitorMode?: (mode: VisitorPreset) => void
}) {
  const rear = useRef<OrbitHandle>(null)
  const front = useRef<OrbitHandle>(null)
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'auto' | 'photo' | 'relief'>('auto')
  const [rotation, setRotation] = useState(0)
  const [ready, setReady] = useState(false)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const calm = useCalmMode()
  const pose = useRef({ mode, rotation, pointerX: 0, pointerY: 0, calm })
  pose.current.calm = calm
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const requestFrame = useRef<() => void>(() => { })
  useEffect(() => {
    pose.current.mode = mode
    pose.current.rotation = rotation
    requestFrame.current()
  }, [mode, rotation, calm])

  useEffect(() => {
    const root = section.current!,
      host = surface.current!,
      pin = root.querySelector<HTMLElement>('.hero-pin')!
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false,
      visible = true,
      frame = 0
    let renderer: ReturnType<typeof createPortraitRenderer> | undefined
    let state: ReliefFrame = { amount: 0.47, yaw: 0, pitch: 0 }
    let orbitYaw = 0,
      orbitElevation = 0
    function paint() {
      frame = 0
      if (disposed || !visible || document.hidden) return
      const travel = Math.max(
        root.offsetHeight - pin.offsetHeight,
        innerHeight * 0.45,
      )
      const isCalm = preference.matches || pose.current.calm
      const progress = isCalm
        ? 0
        : Math.max(0, Math.min(1, -root.getBoundingClientRect().top / travel))
      const { mode, rotation, pointerX, pointerY } = pose.current
      const amount =
        mode === 'auto' ? 0.47 + progress * 0.53 : mode === 'relief' ? 1 : 0
      const yaw =
        (rotation * Math.PI) / 180 +
        (isCalm ? 0 : pointerX * 0.09 + progress * 0.22) +
        (mode === 'relief' ? 0.16 : 0)
      const pitch = isCalm ? 0 : pointerY * 0.07 + amount * 0.04
      const weight = isCalm ? 1 : 0.24
      state = {
        amount: state.amount + (amount - state.amount) * weight,
        yaw: state.yaw + (yaw - state.yaw) * weight,
        pitch: state.pitch + (pitch - state.pitch) * weight,
      }
      root.style.setProperty('--travel', progress.toFixed(4))
      const targetYaw = isCalm ? 0 : pointerX * 0.085 + progress * 0.08
      const targetElevation = isCalm ? 0 : pointerY * 12 - progress * 24
      orbitYaw += (targetYaw - orbitYaw) * weight
      orbitElevation += (targetElevation - orbitElevation) * weight
      rear.current?.draw(orbitYaw, orbitElevation)
      front.current?.draw(orbitYaw, orbitElevation)
      renderer?.draw(state)
      if (
        Math.max(
          Math.abs(state.amount - amount),
          Math.abs(state.yaw - yaw),
          Math.abs(state.pitch - pitch),
          Math.abs(orbitYaw - targetYaw),
          Math.abs(orbitElevation - targetElevation) * 0.015,
        ) > 0.001
      )
        schedule()
    }
    function schedule() {
      if (!frame && visible && !disposed && !document.hidden)
        frame = requestAnimationFrame(paint)
    }
    requestFrame.current = schedule
    const img = new Image()
    img.src = '/gaurav-portrait.webp'
    function lost(event: Event) {
      event.preventDefault()
      if (disposed) return
      renderer?.dispose()
      renderer = createPortraitRenderer(host, img, true)
      host.dataset.renderer = 'canvas'
      schedule()
    }
    void img
      .decode()
      .then(() => {
        if (disposed) return
        // Wait one animation frame after image decode so Hero LCP paints without shader compile contention
        requestAnimationFrame(() => {
          if (disposed) return
          renderer = createPortraitRenderer(host, img)
          host.dataset.renderer = renderer.hardware ? 'webgl' : 'canvas'
          host
            .querySelector('canvas')
            ?.addEventListener('webglcontextlost', lost, { once: true })
          paint()
          setReady(true)
        })
      })
      .catch(() => {
        if (!disposed) setReady(false)
      })
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting
      if (visible) schedule()
    })
    observer.observe(root)
    const resize = new ResizeObserver(schedule)
    resize.observe(host)
    window.addEventListener('scroll', schedule, { passive: true })
    document.addEventListener('visibilitychange', schedule)
    const motionChange = () => {
      setReduced(preference.matches)
      schedule()
    }
    preference.addEventListener('change', motionChange)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', schedule)
      preference.removeEventListener('change', motionChange)
      host
        .querySelector('canvas')
        ?.removeEventListener('webglcontextlost', lost)
      renderer?.dispose()
    }
  }, [])

  function move(e: PointerEvent<HTMLElement>) {
    const b = surface.current!.getBoundingClientRect()
    if (drag.current) {
      setRotation(
        Math.round(
          Math.max(
            -38,
            Math.min(
              38,
              drag.current.angle + (e.clientX - drag.current.x) * 0.18,
            ),
          ),
        ),
      )
    } else if (
      e.pointerType !== 'touch' &&
      !isCalmMode()
    ) {
      pose.current.pointerX = (e.clientX - b.left) / b.width - 0.5
      pose.current.pointerY = (e.clientY - b.top) / b.height - 0.5
      stage.current?.style.setProperty(
        '--dx',
        (pose.current.pointerX * 6).toFixed(2) + 'px',
      )
      stage.current?.style.setProperty(
        '--dy',
        (pose.current.pointerY * 5).toFixed(2) + 'px',
      )
    }
    requestFrame.current()
  }

  return (
    <section
      className="hero"
      id="home"
      aria-labelledby="intro-name"
      ref={section}
      tabIndex={-1}
    >
      <div className="hero-pin">
        <div className="hero-atmosphere" aria-hidden="true" />
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="hero-eyebrow">AI/ML &amp; Software Engineering</p>
            <h1 id="intro-name">
              <span className="name-line">Gaurav</span>{' '}
              <span className="name-line last-name">Ojha</span>
            </h1>
            <p className="hero-tagline">
              Building intelligence
              <br /> into <em>software.</em>
            </p>
            <p className="intro">
              Machine learning, backend systems
              <br className="wide-break" /> and cloud infrastructure.
            </p>
            <div className="hero-actions">
              <a className="solid-link" href="#projects">
                Explore projects <ArrowRight size={16} />
              </a>
              <a className="quiet-link" href={resumeUrl} download>
                <Download size={15} /> Download résumé
              </a>
            </div>
            <div className="hero-resources" aria-label="Profile links">
              <a href="https://github.com/Gaurav-Ojha65">
                <Github size={16} /> GitHub
              </a>
              <a href="https://www.linkedin.com/in/gaurav-ojha18/">
                <Linkedin size={15} /> LinkedIn
              </a>
              <a href="#contact" aria-label="Contact me">
                <Mail size={16} /> Contact
              </a>
            </div>
            {onVisitorMode && (
              <div className="hero-visitor-presets">
                <span className="hero-lens-label">View lens</span>
                <div
                  className="hero-lens-pills"
                  role="group"
                  aria-label="Visitor experience preset"
                >
                  {(
                    [
                      ['explorer', 'Explorer'],
                      ['recruiter', 'Recruiter'],
                      ['engineer', 'Engineer'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={visitorMode === id}
                      onClick={() => onVisitorMode(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <figure
            className="portrait-stage"
            ref={stage}
            onPointerMove={move}
            onPointerLeave={() => {
              pose.current.pointerX = 0
              pose.current.pointerY = 0
              stage.current?.style.removeProperty('--dx')
              stage.current?.style.removeProperty('--dy')
              requestFrame.current()
            }}
          >
            <OrbitalRibbon ref={rear} rear onSkill={onSkill} />
            <div
              className={'portrait-art' + (ready ? ' is-ready' : '')}
              ref={surface}
              onPointerDown={(e) => {
                if (e.button !== 0) return
                drag.current = { x: e.clientX, angle: rotation }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerUp={() => {
                drag.current = null
              }}
              onPointerCancel={() => {
                drag.current = null
              }}
            >
              <svg
                viewBox="72 19 255 286"
                role="img"
                aria-label="Gaurav Ojha’s portrait, rendered from his photograph"
                preserveAspectRatio="none"
              >
                <defs>
                  <clipPath id="photograph-edge">
                    <path d={portraitOutline} />
                  </clipPath>
                </defs>
                <image
                  href="/gaurav-portrait.webp"
                  width="463"
                  height="317"
                  clipPath="url(#photograph-edge)"
                />
              </svg>
            </div>
            <OrbitalRibbon ref={front} onSkill={onSkill} />
            <figcaption className="portrait-tools">
              <div
                className="photo-mode"
                role="group"
                aria-label="Portrait rendering"
              >
                <button
                  aria-pressed={mode === 'auto'}
                  disabled={!ready}
                  onClick={() => {
                    setMode('auto')
                    setRotation(0)
                  }}
                >
                  {reduced ? 'Study' : 'Scroll study'}
                </button>
                <button
                  aria-pressed={mode === 'photo'}
                  onClick={() => {
                    setMode('photo')
                    setRotation(0)
                  }}
                >
                  Photograph
                </button>
                <button
                  aria-pressed={mode === 'relief'}
                  onClick={() => setMode('relief')}
                  disabled={!ready}
                >
                  3D relief
                </button>
              </div>
              {mode === 'relief' ? (
                <label className="rotation">
                  <MoveHorizontal size={15} aria-hidden="true" />
                  <span className="sr-only">Turn portrait</span>
                  <input
                    aria-label="Turn portrait"
                    type="range"
                    min="-38"
                    max="38"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                  />
                </label>
              ) : null}
            </figcaption>
          </figure>
          <MobileDomains onSkill={onSkill} />
          <a className="hero-experiments" href="#experiments">
            Visit experiments
          </a>
        </div>
        <div className="hero-terrain" aria-hidden="true" />
      </div>
    </section>
  )
}
