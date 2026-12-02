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
  civic: ['83.80% Macro Acc', '12,726 Val Splits', 'HTTP 409 Locking'],
  mortgage: ['0.9438 ROC AUC', 'SHAP + Fairlearn', '10k Monte Carlo'],
  asl: ['21 XYZ Landmarks', '63 Norm Features', 'WebSocket Speech'],
  aws: ['2-AZ VPC', 'Terraform IaC', 'Ansible + Bastion'],
  college: ['Next.js + Express', 'PostgreSQL', 'JWT Shortlists'],
  banker: ['Banker Safety Trace', 'Wait-For Graph', '4 Page Policies'],
}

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
    // Keep the outgoing screenshot visible while the next one decodes.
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
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const [chosen, setChosen] = useState(projects[0].id)
  const [detail, setDetail] = useState<Project | null>(null)
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])
  const visible = projects.filter(
    (p) => !filter || p.category === filter || p.skills.includes(filter),
  )
  const active = visible.find((p) => p.id === chosen) ?? visible[0]
  const index = visible.indexOf(active)
  const globalIndex = (p: Project) =>
    String(projects.indexOf(p) + 1).padStart(2, '0')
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
    // Chromium can suppress its compatibility click immediately after a horizontal swipe.
    event.currentTarget.focus({ preventScroll: true })
    setDetail(active)
  }
  function change(direction: number) {
    setChosen(visible[(index + direction + visible.length) % visible.length].id)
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
    setChosen(visible[next].id)
    rowRefs.current[next]?.focus({ preventScroll: true })
  }
  return (
    <section
      id="projects"
      className="projects-section paper-section"
      aria-labelledby="projects-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <div className="work-heading" data-reveal>
          <div>
            <p className="overline">02 // VERIFIED BUILDS</p>
            <h2 className="display-title" id="projects-title">
              Selected projects<span>.</span>
            </h2>
          </div>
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
        </div>
        {filter && (
          <div className="filter-summary" aria-live="polite">
            <span>
              {visible.length} {visible.length === 1 ? 'project' : 'projects'} ·{' '}
              {filter}
            </span>
            <button onClick={() => onFilter('')}>Clear filter</button>
          </div>
        )}
        {active && (
          <>
            <div className="reel-showcase" id="work-preview">
              <div className="preview-frame">
                <span className="preview-index-badge" aria-hidden="true">
                  {globalIndex(active)} / 06
                </span>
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
                    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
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
              <div className="project-copy">
                <div className="project-meta">
                  <span>{active.category}</span>
                  <span>{globalIndex(active)} / 06</span>
                </div>
                <div
                  key={active.id}
                  className="caption-copy"
                  aria-live="polite"
                >
                  <h3>{active.title}</h3>
                  <p>{active.subtitle}</p>
                  <div className="project-highlights">
                    {(projectHighlights[active.id] ?? []).map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <div className="project-action-row">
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
            <div className="work-list" role="group" aria-label="Project index">
              {visible.map((p, i) => (
                <button
                  key={p.id}
                  aria-pressed={p.id === active.id}
                  aria-controls="work-preview"
                  ref={(el) => {
                    rowRefs.current[i] = el
                  }}
                  onKeyDown={(e) => navigate(e, i)}
                  onClick={() => setChosen(p.id)}
                >
                  <img loading="lazy" src={p.image} alt="" />
                  <span className="work-number">{globalIndex(p)}</span>
                  <span className="work-name">{p.title}</span>
                </button>
              ))}
            </div>
            <div className="mobile-picker">
              <label htmlFor="choose-project">Jump to project</label>
              <select
                id="choose-project"
                aria-label="Select project"
                value={active.id}
                onChange={(e) => setChosen(e.target.value)}
              >
                {visible.map((p) => (
                  <option key={p.id} value={p.id}>
                    {globalIndex(p)} · {p.title}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>
          </>
        )}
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
