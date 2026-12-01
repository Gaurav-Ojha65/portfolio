import { useEffect, useRef, useState, type MouseEvent } from 'react'
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Cloud,
  Copy,
  Cpu,
  Github,
  Layers3,
  Linkedin,
  Mail,
  Menu,
  Minus,
  X,
} from 'lucide-react'
import Hero from './Hero'
import Lab from './Lab'
import { projects, type Project } from './data/projects'

const email = 'gauravojhavaranasi@gmail.com'
const github = 'https://github.com/Gaurav-Ojha65'
const linkedin = 'https://www.linkedin.com/in/gaurav-ojha18/'
const nav = [
  ['home', 'Home'],
  ['projects', 'Projects'],
  ['lab', 'Lab'],
  ['about', 'About'],
]
const areas = [
  { name: 'Machine learning', detail: 'Models & computer vision', Icon: Cpu },
  {
    name: 'Software systems',
    detail: 'Applications & algorithms',
    Icon: Layers3,
  },
  { name: 'Infrastructure', detail: 'Cloud & deployment', Icon: Cloud },
]
function Brand() {
  return (
    <a className="brand" href="#home" aria-label="GO/ — Gaurav Ojha, home">
      GO<span>/</span>
    </a>
  )
}

function navigateSection(event: MouseEvent<HTMLDivElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  if (
    !document.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const link = (event.target as Element).closest<HTMLAnchorElement>(
    'a[href^="#"]',
  )
  const target = link && document.getElementById(link.hash.slice(1))
  if (!link || !target) return
  event.preventDefault()
  document.startViewTransition(() => {
    if (location.hash !== link.hash) history.pushState(null, '', link.hash)
    target.scrollIntoView({ behavior: 'instant', block: 'start' })
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  })
}

function Header() {
  const [current, setCurrent] = useState('home')
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    let frame = 0
    function update() {
      const active = [...nav]
        .reverse()
        .find(
          ([id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <= 130,
        )
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      setCurrent(atBottom ? 'about' : (active?.[0] ?? 'home'))
      frame = 0
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    const media = window.matchMedia('(min-width: 701px)')
    const resized = () => {
      if (media.matches) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    media.addEventListener('change', resized)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
      media.removeEventListener('change', resized)
    }
  }, [open])
  return (
    <header className="topbar" ref={headerRef}>
      <div className="shell header-inner">
        <div onClick={() => setOpen(false)}>
          <Brand />
        </div>
        <nav
          id="navigation"
          aria-label="Primary"
          className={open ? 'nav open' : 'nav'}
        >
          {nav.map(([id, label]) => (
            <a
              href={'#' + id}
              key={id}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            className="github-header"
            href={github}
            aria-label="Gaurav on GitHub"
          >
            <Github size={19} />
          </a>
          <a href="/assets/Gaurav_Ojha_Resume.docx" download className="resume">
            Résumé <ArrowDownToLine size={15} />
          </a>
          <button
            className="menu"
            ref={menuButton}
            aria-expanded={open}
            aria-controls="navigation"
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

function ProjectDetail({
  project,
  close,
  filterSkill,
}: {
  project: Project | null
  close: () => void
  filterSkill: (skill: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !project) return
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previous
    }
  }, [project])
  return (
    <dialog
      ref={ref}
      className="detail-dialog"
      aria-labelledby="project-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            close()
        }
      }}
    >
      {project && (
        <>
          <header className="detail-head">
            <span className="eyebrow">Project notes</span>
            <button
              className="icon-btn"
              onClick={close}
              aria-label="Close project details"
              autoFocus
            >
              <X size={20} />
            </button>
          </header>
          <div className="detail-body">
            <p className="project-category">{project.category}</p>
            <h2 id="project-title">{project.title}</h2>
            <p className="detail-intro">{project.description}</p>
            {project.image && (
              <figure className="detail-image">
                <img src={project.image} alt={project.imageAlt} />
              </figure>
            )}
            <h3>Engineering notes</h3>
            <ul className="facts">
              {project.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <h3>Explore related skills</h3>
            <div className="chips">
              {project.skills.map((skill) => (
                <button
                  key={skill}
                  onClick={() => {
                    close()
                    filterSkill(skill)
                  }}
                  aria-label={'Find projects using ' + skill}
                >
                  {skill}
                </button>
              ))}
            </div>
            <div className="detail-links">
              <a className="btn primary" href={project.repo}>
                <Github size={16} /> Repository
              </a>
              {project.live && (
                <a className="btn outline" href={project.live}>
                  Open demo <ArrowUpRight size={15} />
                </a>
              )}
              <a className="text-link" href={project.evidence}>
                Source evidence <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}

function About({ onSkill }: { onSkill: (value: string) => void }) {
  const [copyState, setCopyState] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyState('Copied to clipboard')
    } catch {
      setCopyState('Select the email address to copy it manually.')
    }
  }
  return (
    <section id="about" className="about shell">
      <div className="section-rule">
        <span className="eyebrow">About</span>
        <i />
      </div>
      <div className="about-grid">
        <div>
          <h2>
            Behind the
            <br />
            projects<span>.</span>
          </h2>
          <p>
            I’m Gaurav, a third-year Computer Science and Engineering student at
            Lovely Professional University in Punjab. I’m looking for AI/ML
            software engineering roles where I can work on the model and the
            system that serves it.
          </p>
          <div
            className="chips about-skills"
            aria-label="Browse projects by skill"
          >
            {['Python', 'React', 'FastAPI', 'Terraform']
              .filter((skill) => projects.some((p) => p.skills.includes(skill)))
              .map((skill) => (
                <button key={skill} onClick={() => onSkill(skill)}>
                  {skill}
                  <ArrowUpRight size={13} />
                </button>
              ))}
          </div>
        </div>
        <div className="contact">
          <p className="eyebrow">Contact</p>
          <h3>
            Get in touch<span>.</span>
          </h3>
          <div className="email-line">
            <a href={'mailto:' + email}>{email}</a>
            <button
              className="icon-btn"
              onClick={copy}
              aria-label="Copy email address"
            >
              {copyState.startsWith('Copied') ? (
                <Check size={16} />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>
          <span className="copy-status" role="status">
            {copyState}
          </span>
          <div className="socials">
            <a href={github}>
              <Github size={17} /> GitHub <ArrowUpRight size={13} />
            </a>
            <a href={linkedin}>
              <Linkedin size={17} /> LinkedIn <ArrowUpRight size={13} />
            </a>
            <a href={'mailto:' + email}>
              <Mail size={17} /> Email <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [filter, setFilter] = useState<string | null>(null)
  const [all, setAll] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const workTitle = useRef<HTMLHeadingElement>(null)
  function choose(value: string) {
    setFilter(value)
    setAll(true)
    requestAnimationFrame(() => {
      workTitle.current?.focus({ preventScroll: true })
      document.getElementById('projects')?.scrollIntoView({ block: 'start' })
    })
  }
  const shown = filter
    ? projects.filter((p) => p.category === filter || p.skills.includes(filter))
    : all
      ? projects
      : projects.slice(0, 4)
  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('entered')
            observer.unobserve(entry.target)
          }
        }),
      { threshold: 0.06 },
    )
    document
      .querySelectorAll('.glab-heading, .about-grid, .section-rule')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <div onClick={navigateSection}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <div className="shell">
          <Hero />
          <div
            className="expertise"
            aria-label="Explore projects by discipline"
          >
            {areas.map(({ name, detail, Icon }) => (
              <button
                key={name}
                className={'area' + (filter === name ? ' area-active' : '')}
                onClick={() => choose(name)}
              >
                <span className="area-icon">
                  <Icon strokeWidth={1.45} />
                </span>
                <span className="area-copy">
                  <strong>{name}</strong>
                  <small>{detail}</small>
                </span>
                <ArrowUpRight className="area-arrow" size={17} />
              </button>
            ))}
          </div>
          <section
            id="projects"
            className="work"
            aria-labelledby="work-heading"
          >
            <div className="section-rule">
              <span className="eyebrow">Project index</span>
              <i />
            </div>
            <div className="work-heading">
              <h2 id="work-heading" tabIndex={-1}>
                {filter || (all ? 'All projects' : 'Selected work')}
                <span>.</span>
              </h2>
              <button
                className="text-link"
                onClick={() => {
                  if (filter) {
                    setFilter(null)
                    setAll(true)
                  } else setAll(!all)
                }}
              >
                {filter
                  ? 'Clear filter'
                  : all
                    ? 'Show featured'
                    : 'View all ' + projects.length}
                {all && !filter ? (
                  <Minus size={15} />
                ) : (
                  <ArrowRight size={15} />
                )}
              </button>
            </div>
            <div className="project-grid" aria-label="Projects">
              {shown.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={'project-card card-' + p.id}
                  aria-haspopup="dialog"
                >
                  <div className="project-preview">
                    {p.image && <img src={p.image} alt="" />}
                    <span className="card-open">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <div className="card-text">
                    <span className="project-category">{p.category}</span>
                    <h3>{p.title}</h3>
                    <p>{p.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
        <Lab />
        <About onSkill={choose} />
      </main>
      <footer className="shell footer">
        <Brand />
        <span>© {new Date().getFullYear()} Gaurav Ojha</span>
        <a href="#home">
          Back to top <ArrowUp size={14} />
        </a>
      </footer>
      <ProjectDetail
        project={selected}
        close={() => setSelected(null)}
        filterSkill={choose}
      />
    </div>
  )
}
