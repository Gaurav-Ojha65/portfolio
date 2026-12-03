import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { additionalProjects, projects, type Project } from './data/projects'
import { hasArchitecture, type SystemId } from './data/architecture'
import { scrollToPosition } from './Navigation'

const categories = [...new Set(projects.map((project) => project.category))]
const themes: Record<string, string> = {
  mortgage: 'aubergine',
  asl: 'ochre',
  civic: 'slate',
  aws: 'forest',
  college: 'indigo',
  banker: 'umber',
}

const projectHighlights: Record<string, readonly string[]> = {
  civic: ['83.80% Validation Accuracy', '0.7453 Macro-F1', 'HTTP 409 Locking'],
  mortgage: ['0.9438 ROC AUC', 'SHAP + Fairlearn', '10k Monte Carlo'],
  asl: ['21 XYZ Landmarks', '63 Norm Features', 'WebSocket Speech'],
  aws: ['2-AZ VPC', 'Terraform IaC', 'Ansible + Bastion'],
  college: ['Next.js + Express', 'PostgreSQL', 'JWT Shortlists'],
  banker: ['Banker Safety Trace', 'Wait-For Graph', '4 Page Policies'],
}
const priorityIds = new Set(['civic', 'mortgage', 'asl'])

type Companion = 'banker' | 'routing'
const companions: Partial<Record<string, { id: Companion; action: string }>> = {
  banker: { id: 'banker', action: 'Try the safety check' },
  aws: { id: 'routing', action: 'Simulate zone failover' },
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
    <div className="image-stack" aria-busy={display.current.id !== project.id}>
      {display.previous && (
        <img
          aria-hidden="true"
          className="preview-previous"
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
        className="preview-image"
        onAnimationEnd={() =>
          setDisplay((before) =>
            before.previous ? { ...before, previous: null } : before,
          )
        }
      />
    </div>
  )
}

function CaseStudy({
  project,
  onClose,
  onSkill,
  onExperiment,
  onSystem,
}: {
  project: Project
  onClose: () => void
  onSkill: (skill: string) => void
  onExperiment: (id: Companion) => void
  onSystem: (id: SystemId) => void
}) {
  const companion = companions[project.id]
  const ref = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  useEffect(() => {
    const modal = ref.current!
    const opener = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    modal.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      modal.close()
      document.body.style.overflow = overflow
      opener?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="case-dialog"
      data-lenis-prevent=""
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (!pressedBackdrop.current || e.target !== ref.current) return
        const box = ref.current.getBoundingClientRect()
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          onClose()
      }}
    >
      <div className="case-head">
        <span>Project case study</span>
        <button
          autoFocus
          onClick={onClose}
          className="icon-button"
          aria-label="Close case study"
        >
          <X size={20} />
        </button>
      </div>
      <article className="case-body">
        <p className="case-category">{project.category}</p>
        <h2 id="case-title">{project.title}</h2>
        <p className="case-description">{project.description}</p>
        <img
          src={project.image}
          alt={project.imageAlt}
          className="case-image"
        />
        <h3>Engineering notes</h3>
        <ul>
          {project.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <h3>Built with</h3>
        <div className="skill-links">
          {project.skills.map((skill) => (
            <button
              key={skill}
              onClick={() => {
                onClose()
                onSkill(skill)
              }}
            >
              {skill}
            </button>
          ))}
        </div>
        {hasArchitecture(project.id) && (
          <button
            className="companion-link"
            onClick={() => {
              if (hasArchitecture(project.id)) {
                onClose()
                onSystem(project.id)
              }
            }}
          >
            Explore architecture
          </button>
        )}
        {companion && (
          <button
            className="companion-link"
            onClick={() => {
              onClose()
              onExperiment(companion.id)
            }}
          >
            {companion.action} <ArrowUpRight size={15} />
          </button>
        )}
        <details className="source-notes">
          <summary>Implementation sources</summary>
          <div>
            {project.readings.map(([label, href]) => (
              <a href={href} key={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            ))}
          </div>
        </details>
        <div className="case-links">
          <a href={project.repo} target="_blank" rel="noreferrer">
            Source code <ArrowUpRight size={15} />
          </a>
          <a href={project.evidence} target="_blank" rel="noreferrer">
            Project evidence <ArrowUpRight size={15} />
          </a>
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer">
              Live project <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </article>
    </dialog>
  )
}

export default function ProjectIndex({
  filter,
  onFilter,
  onSkill,
  onExperiment,
  onSystem,
}: {
  filter: string
  onFilter: (value: string) => void
  onSkill: (skill: string) => void
  onExperiment: (id: Companion) => void
  onSystem: (id: SystemId) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const programmaticScrollUntil = useRef(0)

  const [chosen, setChosen] = useState(projects[0].id)
  const [detail, setDetail] = useState<Project | null>(null)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? matchMedia('(max-width: 650px)').matches
      : false,
  )
  const [isReduced, setIsReduced] = useState(() =>
    typeof window !== 'undefined'
      ? matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])
  const cardRefs = useRef<(HTMLElement | null)[]>([])

  const visible = projects.filter(
    (p) => !filter || p.category === filter || p.skills.includes(filter),
  )
  const active = visible.find((p) => p.id === chosen) ?? visible[0]
  const index = Math.max(0, visible.indexOf(active))
  const canPinHorizontal = !isMobile && !isReduced && visible.length > 1

  const globalIndex = (p: Project) =>
    String(projects.indexOf(p) + 1).padStart(2, '0')

  useEffect(() => {
    const mobileMq = matchMedia('(max-width: 650px)')
    const motionMq = matchMedia('(prefers-reduced-motion: reduce)')
    const updateMedia = () => {
      setIsMobile(mobileMq.matches)
      setIsReduced(motionMq.matches)
    }
    updateMedia()
    mobileMq.addEventListener('change', updateMedia)
    motionMq.addEventListener('change', updateMedia)
    return () => {
      mobileMq.removeEventListener('change', updateMedia)
      motionMq.removeEventListener('change', updateMedia)
    }
  }, [])

  // Scroll-driven horizontal glide for desktop when motion is enabled.
  useEffect(() => {
    const section = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    const fill = fillRef.current
    if (!section || !viewport || !track) return

    if (!canPinHorizontal) {
      if (isMobile || visible.length <= 1) {
        track.style.transform = ''
        if (fill) fill.style.transform = 'scaleX(1)'
      } else {
        // Reduced motion on desktop: keep active card snapped into view without tall pin.
        const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth)
        const ratio = visible.length > 1 ? index / (visible.length - 1) : 0
        track.style.transform = `translate3d(${-(ratio * maxShift).toFixed(1)}px, 0, 0)`
        if (fill) fill.style.transform = `scaleX(${Math.max(0.16, ratio).toFixed(4)})`
      }
      return
    }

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
      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const dist = Math.abs(i - exactIdx)
        const focus = Math.max(0, 1 - dist * 0.78)
        card.style.setProperty('--card-focus', focus.toFixed(3))
      })
      if (
        visibleInScreen &&
        performance.now() > programmaticScrollUntil.current &&
        rect.top <= 40 &&
        rect.bottom >= window.innerHeight * 0.65
      ) {
        const nearest = Math.min(
          visible.length - 1,
          Math.max(0, Math.round(ratio * (visible.length - 1))),
        )
        const targetId = visible[nearest]?.id
        if (targetId) {
          setChosen((curr) => (curr === targetId ? curr : targetId))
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
  }, [canPinHorizontal, isMobile, index, visible])

  function selectProject(id: string, syncScroll = true) {
    setChosen(id)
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

  function openOnTouch(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'touch') return
    const box = event.currentTarget.getBoundingClientRect()
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      return
    event.currentTarget.focus({ preventScroll: true })
    setDetail(active)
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
                <article className="showcase-card is-active">
                  <div className="card-header-strip">
                    <span className="card-index-meta">
                      {globalIndex(active)} / 06 · {active.category}
                    </span>
                    <div className="card-quick-links">
                      {priorityIds.has(active.id) && (
                        <span className="card-flagship">Featured</span>
                      )}
                      <a href={active.repo} target="_blank" rel="noreferrer">
                        GitHub <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                      {active.live && (
                        <a href={active.live} target="_blank" rel="noreferrer">
                          Live <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="card-media-wrap">
                    <button
                      className={'preview-surface ' + themes[active.id]}
                      aria-label={'Open ' + active.title + ' case study'}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return
                        e.currentTarget.setPointerCapture(e.pointerId)
                        swipe.current = { x: e.clientX, y: e.clientY }
                        suppressClick.current = false
                      }}
                      onPointerCancel={() => {
                        swipe.current = null
                      }}
                      onPointerUp={(e) => {
                        const down = swipe.current
                        swipe.current = null
                        if (!down) return
                        const dx = e.clientX - down.x,
                          dy = e.clientY - down.y
                        if (
                          Math.abs(dx) > 48 &&
                          Math.abs(dx) > Math.abs(dy) * 1.4
                        ) {
                          suppressClick.current = true
                          change(dx < 0 ? 1 : -1)
                        } else if (Math.hypot(dx, dy) < 10) openOnTouch(e)
                      }}
                      onClick={() => {
                        if (suppressClick.current) {
                          suppressClick.current = false
                          return
                        }
                        setDetail(active)
                      }}
                    >
                      <Screenshot project={active} />
                    </button>
                  </div>
                  <div className="card-body">
                    <div className="card-title-row">
                      <h3>{active.title}</h3>
                      <p className="card-subtitle">{active.subtitle}</p>
                    </div>
                    <div className="project-highlights">
                      {(projectHighlights[active.id] ?? []).map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                    <div className="card-actions">
                      <button
                        className="read-link"
                        onPointerUp={openOnTouch}
                        onClick={() => setDetail(active)}
                      >
                        Read case study <ArrowUpRight size={15} />
                      </button>
                      {hasArchitecture(active.id) && (
                        <button
                          type="button"
                          className="study-jump-link"
                          onClick={() => onSystem(active.id as SystemId)}
                        >
                          System study
                        </button>
                      )}
                    </div>
                  </div>
                </article>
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
                  {visible.map((p, i) => {
                    const isActive = p.id === active.id
                    return (
                      <article
                        key={p.id}
                        ref={(el) => {
                          cardRefs.current[i] = el
                        }}
                        className={
                          'showcase-card' +
                          (isActive ? ' is-active' : '') +
                          (priorityIds.has(p.id) ? ' is-priority' : '')
                        }
                      >
                        <div className="card-header-strip">
                          <span className="card-index-meta">
                            {globalIndex(p)} / 06 · {p.category}
                          </span>
                          <div className="card-quick-links">
                            {priorityIds.has(p.id) && (
                              <span className="card-flagship">Featured</span>
                            )}
                            <a href={p.repo} target="_blank" rel="noreferrer">
                              GitHub <ArrowUpRight size={12} aria-hidden="true" />
                            </a>
                            {p.live && (
                              <a href={p.live} target="_blank" rel="noreferrer">
                                Live{' '}
                                <ArrowUpRight size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="card-media-wrap">
                          <button
                            className={
                              (isActive ? 'preview-surface ' : 'card-surface ') +
                              themes[p.id]
                            }
                            aria-label={'Open ' + p.title + ' case study'}
                            onClick={() => {
                              setChosen(p.id)
                              setDetail(p)
                            }}
                          >
                            <Screenshot project={p} />
                          </button>
                        </div>
                        <div className="card-body">
                          <div className="card-title-row">
                            <h3>{p.title}</h3>
                            <p className="card-subtitle">{p.subtitle}</p>
                          </div>
                          <div className="card-bottom-row">
                            <div className="project-highlights">
                              {(projectHighlights[p.id] ?? []).map((item) => (
                                <span key={item}>{item}</span>
                              ))}
                            </div>
                            <div className="card-actions">
                              <button
                                className="read-link"
                                onClick={() => {
                                  setChosen(p.id)
                                  setDetail(p)
                                }}
                              >
                                {isActive ? 'Read case study' : 'Open study'}{' '}
                                <ArrowUpRight size={15} aria-hidden="true" />
                              </button>
                              {hasArchitecture(p.id) && (
                                <button
                                  type="button"
                                  className="study-jump-link"
                                  onClick={() => onSystem(p.id as SystemId)}
                                >
                                  Architecture
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    )
                  })}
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

      {detail && (
        <CaseStudy
          project={detail}
          onClose={() => setDetail(null)}
          onSkill={onSkill}
          onExperiment={onExperiment}
          onSystem={onSystem}
        />
      )}
    </section>
  )
}
