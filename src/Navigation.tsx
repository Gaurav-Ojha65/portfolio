import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { Download, Menu, SlidersHorizontal, X } from 'lucide-react'

let smooth: Lenis | undefined

export const resumeUrl = '/assets/Gaurav.pdf'

const sections = [
  ['projects', 'Projects'],
  ['architecture', 'Architecture'],
  ['experiments', 'Experiments'],
  ['skills', 'Skills'],
  ['about', 'Journey'],
  ['contact', 'Contact'],
] as const

export function isCalmMode(): boolean {
  if (typeof window === 'undefined') return false
  return (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.focusMode === 'true'
  )
}

export function useCalmMode(): boolean {
  const [calm, setCalm] = useState(isCalmMode)

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setCalm(isCalmMode())
    sync()
    mq.addEventListener('change', sync)
    window.addEventListener('portfolio-focus-mode', sync)
    return () => {
      mq.removeEventListener('change', sync)
      window.removeEventListener('portfolio-focus-mode', sync)
    }
  }, [])

  return calm
}

export function scrollToPosition(top: number) {
  if (smooth && !isCalmMode()) {
    smooth.resize()
    if (Math.abs(smooth.scroll - window.scrollY) > 12) {
      smooth.scrollTo(window.scrollY, { immediate: true, force: true })
    }
    smooth.scrollTo(top, { force: true })
  } else
    window.scrollTo({
      top,
      behavior: isCalmMode() ? 'instant' : 'smooth',
    })
}

export function goToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) {
    window.location.hash = id
    return
  }
  const jump = () => {
    if (window.location.hash !== '#' + id) history.pushState(null, '', '#' + id)
    target.scrollIntoView({ behavior: 'instant', block: 'start' })
    if (smooth && !isCalmMode()) {
      smooth.resize()
      smooth.scrollTo(window.scrollY, { immediate: true, force: true })
    }
    target.focus({ preventScroll: true })
  }
  if (document.startViewTransition && !isCalmMode()) {
    const transition = document.startViewTransition(jump)
    // A second navigation may supersede the first transition.
    void transition.ready.catch(() => {})
  } else jump()
}

let pendingSectionTimer: number | null = null

export function onSectionLink(event: MouseEvent<HTMLDivElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  const link = (event.target as Element).closest<HTMLAnchorElement>(
    'a[href^="#"]',
  )
  if (!link) return
  const id = link.hash.slice(1)
  if (!id) return
  event.preventDefault()
  if (document.getElementById(id)) {
    goToSection(id)
    return
  }
  if (window.location.hash !== '#' + id) history.pushState(null, '', '#' + id)
  if (pendingSectionTimer !== null) {
    window.clearTimeout(pendingSectionTimer)
    pendingSectionTimer = null
  }
  const deadline = performance.now() + 2500
  const waitMount = () => {
    if (document.getElementById(id)) {
      pendingSectionTimer = null
      goToSection(id)
      return
    }
    if (performance.now() < deadline) {
      pendingSectionTimer = window.setTimeout(waitMount, 40)
    }
  }
  pendingSectionTimer = window.setTimeout(waitMount, 40)
}

export function Brand() {
  return (
    <a href="#home" className="wordmark" aria-label="G/O, Gaurav Ojha, home">
      G<span>/</span>O
    </a>
  )
}

export default function Navigation() {
  const [focusMode, setFocusMode] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.dataset.focusMode === 'true'
      : false,
  )

  useEffect(() => {
    document.documentElement.dataset.focusMode = focusMode ? 'true' : 'false'
    window.dispatchEvent(
      new CustomEvent('portfolio-focus-mode', { detail: focusMode }),
    )
  }, [focusMode])

  useEffect(() => {
    const enabled = matchMedia(
      '(pointer:fine) and (prefers-reduced-motion:no-preference)',
    )
    let cancelled = false
    let timer = 0
    async function sync() {
      smooth?.destroy()
      smooth = undefined
      if (!enabled.matches || focusMode) return
      try {
        const { default: LenisCtor } = await import('lenis')
        if (cancelled || !enabled.matches || focusMode) return
        smooth = new LenisCtor({
          autoRaf: true,
          lerp: 0.14,
          smoothWheel: true,
          syncTouch: false,
          prevent: (node) => Boolean(node.closest('dialog,.work-list')),
        })
      } catch {
        // Native browser scroll remains active if dynamic import is aborted during navigation.
      }
    }
    if (enabled.matches && !focusMode) {
      timer = window.setTimeout(() => void sync(), 500)
    } else {
      void sync()
    }
    const onChange = () => void sync()
    enabled.addEventListener('change', onChange)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      enabled.removeEventListener('change', onChange)
      smooth?.destroy()
      smooth = undefined
    }
  }, [focusMode])
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      root.current?.toggleAttribute('data-scrolled', window.scrollY > 48)
      const last = [...sections]
        .reverse()
        .find(
          ([id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <= 160,
        )
      const bottom =
        window.scrollY > 0 &&
        Math.ceil(window.scrollY + window.innerHeight) >=
          document.documentElement.scrollHeight - 2
      setActive(bottom ? 'contact' : (last?.[0] ?? 'home'))
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      const ratio = Math.max(0, Math.min(1, window.scrollY / scrollable))
      if (bar.current) {
        bar.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }
      frame = 0
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const wide = matchMedia('(min-width: 821px)')
    const resize = () => {
      if (wide.matches) setOpen(false)
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    wide.addEventListener('change', resize)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      wide.removeEventListener('change', resize)
    }
  }, [open])

  return (
    <header
      ref={root}
      className={'site-header' + (active === 'home' ? ' at-home' : '')}
    >
      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-bar" ref={bar} />
      </div>
      <div className="wrap header-inner">
        <div className="brand-pill" onClick={() => setOpen(false)}>
          <Brand />
        </div>
        <nav
          id="main-nav"
          aria-label="Primary"
          className={'site-nav' + (open ? ' is-open' : '')}
        >
          {sections.map(([id, label], i) => (
            <a
              key={id}
              href={'#' + id}
              style={{ ['--nav-order' as string]: i }}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
          <button
            type="button"
            className="nav-focus-btn"
            aria-pressed={focusMode}
            onClick={() => {
              setFocusMode((v) => !v)
              setOpen(false)
            }}
          >
            <span>Focus mode</span>
            <span>{focusMode ? 'On' : 'Off'}</span>
          </button>
        </nav>
        <div className="header-tools">
          <button
            type="button"
            className="focus-toggle-btn"
            aria-pressed={focusMode}
            onClick={() => setFocusMode((v) => !v)}
            title="Calm focus mode: pauses decorative motion and unpins scroll galleries"
          >
            <SlidersHorizontal size={14} aria-hidden="true" /> Focus mode
          </button>
          <a className="resume-link" href={resumeUrl} download>
            Résumé <Download size={14} aria-hidden="true" />
          </a>
          <button
            className="menu-toggle"
            ref={menu}
            aria-controls="main-nav"
            aria-expanded={open}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
