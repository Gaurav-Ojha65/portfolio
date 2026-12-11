import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import './below-fold'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Share2,
  SlidersHorizontal,
} from 'lucide-react'
import { hasArchitecture, type SystemId } from './data/architecture'
import {
  additionalProjects,
  projects,
  projectPath,
  type Project,
} from './data/projects'
import { Disclosure } from './Disclosure'
import { lazySafe } from './lazySafe'
import { scrollToPosition, useCalmMode } from './Navigation'

const ProjectVisuals = lazySafe(() => import('./ProjectVisuals'))

const categories = [...new Set(projects.map((project) => project.category))]

const stageMetrics: Record<string, readonly string[]> = {
  civic: [
    '83.80% Validation Accuracy',
    '0.7453 Macro-F1',
    'HTTP 409 Optimistic Lock',
    '12,726 Held-Out Narratives',
  ],
  mortgage: [
    '0.9438 XGBoost ROC AUC',
    'SHAP + Fairlearn',
    '10k Monte Carlo',
    '0.9405 LightGBM',
  ],
  asl: [
    '21 3D Landmarks',
    '63 Normalized Coords',
    'WebSocket Speech',
    'J / Z Motion States',
  ],
  aws: [
    '2 Availability Zones',
    'Terraform IaC',
    '30s × 2 Health Probes',
    'Bastion + Ansible',
  ],
  college: [
    'Next.js + Express',
    'PostgreSQL + Supabase',
    'Closing-Rank Fallback',
    'JWT Shortlists',
  ],
  banker: [
    'Banker Safety Trace',
    'Wait-For Cycle Detection',
    '4 Page Policies',
    'CPU Gantt Traces',
  ],
}

const stageValueProps: Record<string, string> = {
  civic: 'Spring Boot + FastAPI complaint triage',
  mortgage: 'Explainable tree underwriting + shock stress',
  asl: '21-landmark hand geometry to live speech',
  aws: 'Terraform 2-AZ VPC with ALB failover',
  college: 'Rank-aware college search and comparison',
  banker: 'Interactive deadlock safety and CPU scheduler',
}

const stageSummaries: Record<string, string> = {
  civic:
    'Financial grievance triage uniting Spring Boot transactions, FastAPI NLP inference, PostgreSQL audit trails and HTTP 409 conflict checks.',
  mortgage:
    'Explainable mortgage risk scoring comparing XGBoost and LightGBM alongside SHAP attributions, Fairlearn group parity, OCR extraction and 10k-run Monte Carlo shock stress.',
  asl:
    'Spatial fingerspelling studio mapping MediaPipe 21-point XYZ geometry and 63 wrist-normalized coordinates into PyTorch letter predictions and WebSocket speech.',
  aws:
    'Modular Terraform VPC routing public ALB traffic across dual-AZ private Nginx hosts and isolated MySQL RDS configured cleanly over a bastion host via Ansible.',
  college:
    'Student college search, fee/placement comparison and JWT-secured shortlist platform with automatic rank-fit estimation when historical cutoffs are absent.',
  banker:
    'Interactive OS simulator tracing Banker safety sequences, cycle-detecting Wait-For Graphs, CPU scheduling Gantt views and four page-replacement strategies.',
}

const priorityIds = new Set(['civic', 'mortgage', 'asl'])

type Companion = 'banker' | 'routing'
const companions: Partial<Record<string, { id: Companion; action: string }>> = {
  banker: { id: 'banker', action: 'Safety check lab' },
  aws: { id: 'routing', action: 'Failover simulator' },
}

function Screenshot({ project }: { project: Project }) {
  const [display, setDisplay] = useState({
    current: project,
    previous: null as Project | null,
  })
  useEffect(() => {
    if (project.id === display.current.id) return
    let current = true
    const image = new Image()
    image.src = project.image
    const switchImage = () => {
      if (current)
        setDisplay((before) => ({ current: project, previous: before.current }))
    }
    void image.decode().then(switchImage, switchImage)
    return () => {
      current = false
    }
  }, [project, display.current.id])

  return (
    <div className="stage-image-stack" aria-busy={display.current.id !== project.id}>
      {display.previous && (
        <img
          aria-hidden="true"
          className="stage-shot-prev"
          src={display.previous.image}
          alt=""
        />
      )}
      <img
        key={display.current.id}
        src={display.current.image}
        alt={display.current.imageAlt}
        decoding="async"
        fetchPriority="low"
        className="stage-shot-img preview-image"
        onAnimationEnd={() =>
          setDisplay((before) =>
            before.previous ? { ...before, previous: null } : before,
          )
        }
      />
    </div>
  )
}

export default function ProjectIndex({
  chosen,
  onChoose,
  filter,
  onFilter,
  onOpenStudy,
  onExperiment,
  onSystem,
  onStartExplore,
  explorationTag,
}: {
  chosen: string
  onChoose: (id: string) => void
  filter: string
  onFilter: (value: string) => void
  onOpenStudy: (slug: string, opener?: HTMLElement | null) => void
  onExperiment: (id: Companion) => void
  onSystem: (id: SystemId) => void
  onStartExplore?: (id: string) => void
  explorationTag?: string
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const tapOrigin = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const programmaticScrollUntil = useRef(0)
  const chosenRef = useRef(chosen)
  chosenRef.current = chosen

  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [shareFailedId, setShareFailedId] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? matchMedia('(max-width: 760px)').matches
      : false,
  )
  const calm = useCalmMode()
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])
  const stageRefs = useRef<(HTMLElement | null)[]>([])

  const visible = projects.filter(
    (p) => !filter || p.category === filter || p.skills.includes(filter),
  )
  const active = visible.find((p) => p.id === chosen) ?? visible[0]
  const index = Math.max(0, visible.indexOf(active))
  const canPinHorizontal = !isMobile && !calm && visible.length > 1

  const globalIndex = (p: Project) =>
    String(projects.indexOf(p) + 1).padStart(2, '0')

  useEffect(() => {
    const mobileMq = matchMedia('(max-width: 760px)')
    const updateMedia = () => {
      setIsMobile(mobileMq.matches)
    }
    updateMedia()
    mobileMq.addEventListener('change', updateMedia)
    return () => {
      mobileMq.removeEventListener('change', updateMedia)
    }
  }, [])

  // Keep non-pinned / reduced-motion desktop track synced to active selection.
  useEffect(() => {
    if (canPinHorizontal) return
    const viewport = viewportRef.current
    const track = trackRef.current
    const fill = fillRef.current
    if (!viewport || !track) return
    if (isMobile || visible.length <= 1) {
      track.style.transform = ''
      if (fill) fill.style.transform = 'scaleX(1)'
      return
    }
    const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth)
    const ratio = visible.length > 1 ? index / (visible.length - 1) : 0
    track.style.transform = `translate3d(${-(ratio * maxShift).toFixed(1)}px, 0, 0)`
    if (fill) fill.style.transform = `scaleX(${Math.max(0.16, ratio).toFixed(4)})`
  }, [canPinHorizontal, isMobile, index, visible.length])

  // Coordinated scroll-driven horizontal showcase on desktop when motion is enabled.
  useEffect(() => {
    if (!canPinHorizontal) return
    const section = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    const fill = fillRef.current
    if (!section || !viewport || !track) return

    let visibleInScreen = false
    let raf = 0

    const sync = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight)
      const ratio = Math.max(0, Math.min(1, -rect.top / scrollSpan))
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth)
      track.style.transform = `translate3d(${-(ratio * maxShift).toFixed(2)}px, 0, 0)`
      if (fill) {
        fill.style.transform = `scaleX(${Math.max(0.08, ratio).toFixed(4)})`
      }
      const exactIdx = ratio * Math.max(0, visible.length - 1)
      stageRefs.current.forEach((stage, i) => {
        if (!stage) return
        const dist = Math.abs(i - exactIdx)
        const focus = Math.max(0, 1 - dist * 0.72)
        stage.style.setProperty('--stage-focus', focus.toFixed(3))
      })
      if (
        visibleInScreen &&
        performance.now() > programmaticScrollUntil.current &&
        rect.top <= 40 &&
        rect.bottom >= window.innerHeight * 0.65
      ) {
        const nearest = Math.min(
          visible.length - 1,
          Math.max(0, Math.round(exactIdx)),
        )
        const targetId = visible[nearest]?.id
        if (targetId && targetId !== chosenRef.current) {
          onChoose(targetId)
        }
      }
    }

    const schedule = () => {
      if (!raf && visibleInScreen) raf = requestAnimationFrame(sync)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visibleInScreen = entries[0].isIntersecting
        if (visibleInScreen) schedule()
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(section)
    sync()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [canPinHorizontal, visible, onChoose])

  function selectProject(id: string, syncScroll = true) {
    onChoose(id)
    if (!syncScroll || !canPinHorizontal) return
    const nextIdx = visible.findIndex((p) => p.id === id)
    const section = sectionRef.current
    if (nextIdx < 0 || !section) return
    const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight)
    const ratio = visible.length > 1 ? nextIdx / (visible.length - 1) : 0
    const sectionTop = section.getBoundingClientRect().top + window.scrollY
    programmaticScrollUntil.current = performance.now() + 800
    scrollToPosition(Math.round(sectionTop + ratio * scrollSpan))
  }

  function change(direction: number) {
    const next = visible[(index + direction + visible.length) % visible.length]
    if (next) selectProject(next.id, true)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next = i
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowLeft':
        next = (i + visible.length - 1) % visible.length
        break
      case 'ArrowDown':
      case 'ArrowRight':
        next = (i + 1) % visible.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = visible.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    selectProject(visible[next].id, true)
    rowRefs.current[next]?.focus({ preventScroll: true })
  }

  async function shareProject(p: Project) {
    try {
      await navigator.clipboard.writeText(window.location.origin + projectPath(p))
      setShareFailedId(null)
      setCopiedId(p.id)
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === p.id ? null : curr))
      }, 2000)
    } catch {
      setCopiedId(null)
      setShareFailedId(p.id)
      window.setTimeout(() => {
        setShareFailedId((curr) => (curr === p.id ? null : curr))
      }, 3200)
    }
  }

  function onStagePointerMove(e: PointerEvent<HTMLElement>) {
    if (isMobile || calm || e.pointerType === 'touch') return
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / Math.max(1, box.width) - 0.5) * 2
    const py = ((e.clientY - box.top) / Math.max(1, box.height) - 0.5) * 2
    e.currentTarget.style.setProperty('--px', px.toFixed(3))
    e.currentTarget.style.setProperty('--py', py.toFixed(3))
  }

  function onStagePointerLeave(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.removeProperty('--px')
    e.currentTarget.style.removeProperty('--py')
  }

  function renderStage(p: Project, idx: number, mobileMode: boolean) {
    const isActive = p.id === active?.id
    const companion = companions[p.id]
    const url = projectPath(p)

    return (
      <article
        key={p.id}
        ref={
          mobileMode
            ? undefined
            : (el) => {
                stageRefs.current[idx] = el
              }
        }
        data-theme={p.id}
        className={
          'showcase-stage' +
          (isActive ? ' is-active' : '') +
          (priorityIds.has(p.id) ? ' is-priority' : '')
        }
        onPointerMove={mobileMode ? undefined : onStagePointerMove}
        onPointerLeave={mobileMode ? undefined : onStagePointerLeave}
      >
        <div className="stage-atmosphere" aria-hidden="true" />

        <div className="stage-editorial">
          <div className="stage-meta-bar">
            <span className="stage-index-badge">
              {globalIndex(p)} / 06 · {p.category}
            </span>
            {priorityIds.has(p.id) && (
              <span className="stage-flagship-tag">Flagship</span>
            )}
          </div>

          <div className="stage-titles">
            <h3>{p.title}</h3>
            <p className="stage-subtitle">{stageValueProps[p.id]}</p>
          </div>

          <div className="stage-metrics" aria-label={p.title + ' verified results'}>
            {(stageMetrics[p.id] ?? []).slice(0, 3).map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>

          <div className="stage-actions">
            <a
              href={url}
              className="stage-cta-primary"
              onPointerDown={(e) => {
                if (e.pointerType !== 'touch' || e.button !== 0) return
                tapOrigin.current = { x: e.clientX, y: e.clientY }
                suppressClick.current = false
              }}
              onPointerUp={(e) => {
                const start = tapOrigin.current
                tapOrigin.current = null
                if (e.pointerType !== 'touch' || !start) return
                const box = e.currentTarget.getBoundingClientRect()
                const inside =
                  e.clientX >= box.left &&
                  e.clientX <= box.right &&
                  e.clientY >= box.top &&
                  e.clientY <= box.bottom
                if (
                  inside &&
                  Math.hypot(e.clientX - start.x, e.clientY - start.y) < 12
                ) {
                  suppressClick.current = true
                  onChoose(p.id)
                  onOpenStudy(p.slug, e.currentTarget)
                }
              }}
              onClick={(e) => {
                if (suppressClick.current) {
                  suppressClick.current = false
                  e.preventDefault()
                  return
                }
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                onChoose(p.id)
                onOpenStudy(p.slug, e.currentTarget)
              }}
            >
              {isActive ? 'Read case study' : 'Open study'}
              <span className="sr-only"> for {p.title}</span>{' '}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <button
              type="button"
              className="stage-action-pill is-intel-trigger"
              onClick={() => onStartExplore?.(p.id)}
            >
              <Compass size={13} aria-hidden="true" />
              Follow intelligence
              <span className="sr-only"> for {p.title}</span>
            </button>

            <a
              className="stage-action-pill"
              href={p.repo}
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>

          <Disclosure
            label={'Technical summary · ' + p.title}
            variant="dark"
            className="stage-specs-disclosure"
          >
            <p className="stage-takeaway">{stageSummaries[p.id]}</p>
            <div className="stage-actions">
              {p.live && (
                <a
                  className="stage-action-pill"
                  href={p.live}
                  target="_blank"
                  rel="noreferrer"
                >
                  Live demo <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}

              {hasArchitecture(p.id) && (
                <button
                  type="button"
                  className="stage-action-pill"
                  onClick={() => onSystem(p.id as SystemId)}
                >
                  Architecture
                </button>
              )}

              {companion && (
                <button
                  type="button"
                  className="stage-action-pill"
                  onClick={() => onExperiment(companion.id)}
                >
                  {companion.action}
                </button>
              )}

              <button
                type="button"
                className="stage-share-icon"
                onClick={() => shareProject(p)}
              >
                {copiedId === p.id ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Share2 size={14} aria-hidden="true" />
                )}
                <span>
                  {copiedId === p.id
                    ? 'Copied'
                    : shareFailedId === p.id
                      ? 'Copy URL manually'
                      : 'Share'}
                </span>
                <span className="sr-only"> {p.title} link</span>
              </button>
              <span className="sr-only" role="status">
                {shareFailedId === p.id
                  ? 'Clipboard unavailable; open the case study link to copy the URL.'
                  : copiedId === p.id
                    ? p.title + ' URL copied to clipboard.'
                    : ''}
              </span>
            </div>
          </Disclosure>
        </div>

        <div className="stage-visual-bay">
          <a
            href={url}
            className="stage-shot-link preview-surface"
            aria-label={'Open ' + p.title + ' case study'}
            onPointerDown={
              mobileMode
                ? (e) => {
                    if (e.button !== 0) return
                    e.currentTarget.setPointerCapture(e.pointerId)
                    swipe.current = { x: e.clientX, y: e.clientY }
                    suppressClick.current = false
                  }
                : undefined
            }
            onPointerCancel={
              mobileMode
                ? () => {
                    swipe.current = null
                  }
                : undefined
            }
            onPointerUp={
              mobileMode
                ? (e) => {
                    const down = swipe.current
                    swipe.current = null
                    if (!down) return
                    const dx = e.clientX - down.x
                    const dy = e.clientY - down.y
                    if (
                      Math.abs(dx) > 48 &&
                      Math.abs(dx) > Math.abs(dy) * 1.4
                    ) {
                      suppressClick.current = true
                      change(dx < 0 ? 1 : -1)
                    } else if (
                      e.pointerType === 'touch' &&
                      Math.hypot(dx, dy) < 10
                    ) {
                      const box = e.currentTarget.getBoundingClientRect()
                      if (
                        e.clientX >= box.left &&
                        e.clientX <= box.right &&
                        e.clientY >= box.top &&
                        e.clientY <= box.bottom
                      ) {
                        suppressClick.current = true
                        onChoose(p.id)
                        onOpenStudy(p.slug, e.currentTarget)
                      }
                    }
                  }
                : undefined
            }
            onClick={(e) => {
              if (suppressClick.current) {
                suppressClick.current = false
                e.preventDefault()
                return
              }
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onChoose(p.id)
              onOpenStudy(p.slug, e.currentTarget)
            }}
          >
            <div className="stage-shot-frame">
              <div className="stage-shot-chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>{p.slug}</span>
              </div>
              <div className="stage-shot-viewport">
                <Screenshot project={p} />
              </div>
            </div>
          </a>

          <Suspense fallback={null}>
            <ProjectVisuals id={p.id} />
          </Suspense>
        </div>
      </article>
    )
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={
        'projects-section' + (canPinHorizontal ? ' is-pinned-gallery' : '')
      }
      style={
        canPinHorizontal
          ? { ['--project-count' as string]: visible.length }
          : undefined
      }
      aria-labelledby="projects-title"
      tabIndex={-1}
    >
      <div className="projects-pin">
        <div className="wrap work-heading" data-reveal>
          <div>
            <p className="overline">02 // SELECTED WORK</p>
            <h2 className="display-title" id="projects-title">
              Selected projects<span>.</span>
            </h2>
          </div>
          <div className="work-header-tools">
            <div className="filter-control">
              <span className="filter-mobile-label" aria-hidden="true">
                <SlidersHorizontal size={14} /> Filter
              </span>
              <label htmlFor="work-filter" className="sr-only">
                Filter projects
              </label>
              <select
                id="work-filter"
                value={filter}
                onChange={(e) => onFilter(e.target.value)}
              >
                <option value="">All disciplines</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
                {filter && !categories.some((c) => c === filter) && (
                  <option value={filter}>{filter}</option>
                )}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
            <div className="preview-paging">
              <button
                className="icon-button"
                onClick={() => change(-1)}
                disabled={visible.length < 2}
                aria-label="Previous project"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button"
                onClick={() => change(1)}
                disabled={visible.length < 2}
                aria-label="Next project"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {explorationTag && (
          <div className="wrap">
            <p className="section-intel-banner" aria-label="Active guided exploration">
              <span>Guided exploration active:</span>
              <strong>{explorationTag}</strong>
            </p>
          </div>
        )}

        {filter && (
          <div className="wrap filter-summary" aria-live="polite">
            <span>
              {visible.length} {visible.length === 1 ? 'project' : 'projects'} ·{' '}
              {filter}
            </span>
            <button onClick={() => onFilter('')}>Clear filter</button>
          </div>
        )}

        {active && (
          <>
            {isMobile ? (
              <div className="wrap mobile-showcase" id="work-preview">
                {renderStage(active, 0, true)}
                <div className="mobile-picker">
                  <label htmlFor="choose-project">Jump to project</label>
                  <select
                    id="choose-project"
                    aria-label="Select project"
                    value={active.id}
                    onChange={(e) => selectProject(e.target.value, false)}
                  >
                    {visible.map((p) => (
                      <option key={p.id} value={p.id}>
                        {globalIndex(p)} · {p.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>
              </div>
            ) : (
              <div className="work-viewport" ref={viewportRef} id="work-preview">
                <div className="work-track" ref={trackRef}>
                  {visible.map((p, i) => renderStage(p, i, false))}
                </div>
              </div>
            )}

            <div className="wrap work-dock">
              <div className="work-progress-row" aria-hidden="true">
                <span>{globalIndex(active)}</span>
                <div className="work-progress-track">
                  <div className="work-progress-fill" ref={fillRef} />
                </div>
                <span>{String(visible.length).padStart(2, '0')}</span>
              </div>
              <div
                className="work-list"
                role="group"
                aria-label="Project index"
              >
                {visible.map((p, i) => (
                  <button
                    key={p.id}
                    aria-pressed={p.id === active.id}
                    aria-controls="work-preview"
                    ref={(el) => {
                      rowRefs.current[i] = el
                    }}
                    onKeyDown={(e) => navigate(e, i)}
                    onClick={() => selectProject(p.id, true)}
                  >
                    <img loading="lazy" src={p.image} alt="" />
                    <span className="work-number">{globalIndex(p)}</span>
                    <span className="work-name">{p.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="wrap work-archive-wrap">
        <details className="additional-work">
          <summary>
            Additional projects <ChevronDown size={17} />
          </summary>
          <div>
            {additionalProjects.map((p, i) => (
              <article key={p.name}>
                <span className="archive-row-num">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{p.name}</h3>
                <p>{p.note}</p>
                <a href={p.href} target="_blank" rel="noreferrer">
                  {p.link} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </details>
      </div>
    </section>
  )
}
