import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { resumeUrl } from './Navigation'
import { ArrowDown, ArrowDownRight, MoveHorizontal } from 'lucide-react'
import {
  createPortraitRenderer,
  portraitOutline,
  type ReliefFrame,
} from './portraitRelief'

export default function Hero() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'auto' | 'photo' | 'relief'>('auto')
  const [rotation, setRotation] = useState(0)
  const [ready, setReady] = useState(false)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const pose = useRef({ mode, rotation, pointerX: 0, pointerY: 0 })
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const requestFrame = useRef<() => void>(() => {})
  useEffect(() => {
    pose.current.mode = mode
    pose.current.rotation = rotation
    requestFrame.current()
  }, [mode, rotation])

  useEffect(() => {
    const root = section.current!,
      host = surface.current!,
      pin = root.querySelector<HTMLElement>('.hero-pin')!
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false,
      visible = true,
      frame = 0
    let renderer: ReturnType<typeof createPortraitRenderer> | undefined
    let state: ReliefFrame = { amount: 0, yaw: 0, pitch: 0 }
    function paint() {
      frame = 0
      if (disposed || !visible || document.hidden) return
      const travel = Math.max(
        root.offsetHeight - pin.offsetHeight,
        innerHeight * 0.45,
      )
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--header-height',
          ),
        ) || 72
      const progress = preference.matches
        ? 0
        : Math.max(
            0,
            Math.min(1, (header - root.getBoundingClientRect().top) / travel),
          )
      const { mode, rotation, pointerX, pointerY } = pose.current
      const amount =
        mode === 'auto' ? 0.31 + progress * 0.69 : mode === 'relief' ? 1 : 0
      const yaw =
        (rotation * Math.PI) / 180 +
        (preference.matches ? 0 : pointerX * 0.09 + progress * 0.22) +
        (mode === 'relief' ? 0.16 : 0)
      const pitch = preference.matches ? 0 : pointerY * 0.07 + amount * 0.04
      const weight = preference.matches ? 1 : 0.24
      state = {
        amount: state.amount + (amount - state.amount) * weight,
        yaw: state.yaw + (yaw - state.yaw) * weight,
        pitch: state.pitch + (pitch - state.pitch) * weight,
      }
      root.style.setProperty('--travel', progress.toFixed(4))
      renderer?.draw(state)
      if (
        Math.max(
          Math.abs(state.amount - amount),
          Math.abs(state.yaw - yaw),
          Math.abs(state.pitch - pitch),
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
        renderer = createPortraitRenderer(host, img)
        host.dataset.renderer = renderer.hardware ? 'webgl' : 'canvas'
        host
          .querySelector('canvas')
          ?.addEventListener('webglcontextlost', lost, { once: true })
        paint()
        setReady(true)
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
      !matchMedia('(prefers-reduced-motion: reduce)').matches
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
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-pin">
        <div className="wrap hero-telemetry">
          <p className="identity">
            <span className="status-beacon" aria-hidden="true" />
            AI/ML &amp; software engineering
          </p>
          <span className="telemetry-pill">
            LPU B.Tech CSE · 8.47 CGPA · 6 Shipped Systems
          </span>
          <span className="telemetry-loc">Punjab, India</span>
        </div>

        <div className="wrap hero-layout">
          <div className="hero-copy">
            <h1 id="intro-name">
              <span className="name-line">Gaurav</span>{' '}
              <span className="name-line last-name">
                <span className="name-framed">
                  <span className="frame-measure" aria-hidden="true">
                    126×142 · 3D MESH
                  </span>
                  Ojha
                </span>
                <span className="signature-period">.</span>
              </span>
            </h1>
            <p className="intro">
              I build machine learning systems, the backend services that run
              them and the cloud infrastructure they rely on.
            </p>
            <p className="hero-proof-strip">
              83.80% NLP triage · 0.9438 ROC AUC · 2-AZ Terraform IaC
            </p>
            <div className="hero-actions">
              <a className="solid-link" href="#projects">
                Explore projects <ArrowDown size={15} aria-hidden="true" />
              </a>
              <a className="quiet-link" href="#experiments">
                Visit experiments
              </a>
              <a
                className="orbit-badge"
                href="#stack-story"
                aria-label="Scroll to architecture layers"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="rgba(237, 191, 119, 0.48)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="35"
                    fill="none"
                    stroke="rgba(244, 242, 236, 0.24)"
                    strokeWidth="1"
                  />
                </svg>
                <span>
                  <ArrowDownRight size={16} aria-hidden="true" />
                </span>
              </a>
            </div>
            <div className="hero-resources" aria-label="Profile links">
              <a href={resumeUrl} download>
                Download résumé
              </a>
              <a href="https://github.com/Gaurav-Ojha65">GitHub</a>
              <a href="https://www.linkedin.com/in/gaurav-ojha18/">LinkedIn</a>
              <a href="#contact">Contact me</a>
            </div>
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
            <div className="portrait-reticle" aria-hidden="true">
              <i className="corner tl" />
              <i className="corner tr" />
              <i className="corner bl" />
              <i className="corner br" />
              <span className="reticle-label">
                01 // PORTRAIT RELIEF
              </span>
              <span className="reticle-coord">
                {mode === 'photo' ? '2D SOURCE' : 'YAW ' + rotation + '°'}
              </span>
            </div>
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
                  <linearGradient id="photograph-fade" x2="0" y2="1">
                    <stop offset=".7" stopColor="white" />
                    <stop offset="1" stopColor="black" />
                  </linearGradient>
                  <mask id="photograph-mask">
                    <rect
                      x="72"
                      y="19"
                      width="255"
                      height="286"
                      fill="url(#photograph-fade)"
                    />
                  </mask>
                </defs>
                <image
                  href="/gaurav-portrait.webp"
                  width="463"
                  height="317"
                  clipPath="url(#photograph-edge)"
                  mask="url(#photograph-mask)"
                />
              </svg>
            </div>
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
        </div>

        <div className="wrap hero-foot">
          <span>Drag portrait or switch relief modes</span>
          <span>
            Portrait study <i aria-hidden="true" />{' '}
            {mode === 'relief'
              ? 'Brightness mapped to height'
              : mode === 'photo'
                ? 'Original photograph'
                : reduced
                  ? 'Photograph and relief'
                  : 'Scroll to reveal depth'}
          </span>
        </div>
      </div>
    </section>
  )
}
