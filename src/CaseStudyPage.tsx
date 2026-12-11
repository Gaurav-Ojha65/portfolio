import { Suspense, useEffect, useState } from 'react'
import './below-fold'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  Share2,
} from 'lucide-react'
import { lazySafe } from './lazySafe'
import { Disclosure } from './Disclosure'
import { resumeUrl } from './Navigation'
import { hasArchitecture, type SystemId } from './data/architecture'
import { caseStudies } from './data/caseStudies'
import { projects, projectPath, type Project } from './data/projects'
import {
  buildHomeJsonLd,
  buildProjectJsonLd,
  homePageMeta,
  PRODUCTION_ORIGIN,
  projectPageMeta,
  type PageSeoMeta,
} from './data/site'

function resolveClientOrigin(): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : ''
  if (
    host === 'gaurav-ojha-engineering-preview.berrymink1.chatgpt.site' ||
    host.endsWith('.netlify.app')
  ) {
    return window.location.origin
  }
  const canonical = document
    .querySelector<HTMLLinkElement>('link[rel="canonical"]')
    ?.getAttribute('href')
  if (canonical) {
    try {
      return new URL(canonical).origin
    } catch {
      // Fall back below when canonical is relative or absent
    }
  }
  return PRODUCTION_ORIGIN
}

function upsertHeadMeta(
  selector: string,
  attr: 'name' | 'property',
  key: string,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function applyClientSeo(meta: PageSeoMeta, jsonLd: unknown) {
  document.title = meta.title
  upsertHeadMeta('meta[name="description"]', 'name', 'description', meta.description)
  upsertHeadMeta('meta[property="og:type"]', 'property', 'og:type', meta.ogType)
  upsertHeadMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl)
  upsertHeadMeta('meta[property="og:title"]', 'property', 'og:title', meta.title)
  upsertHeadMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    meta.description,
  )
  upsertHeadMeta('meta[property="og:image"]', 'property', 'og:image', meta.ogImageUrl)
  upsertHeadMeta(
    'meta[property="og:image:alt"]',
    'property',
    'og:image:alt',
    meta.ogImageAlt,
  )
  upsertHeadMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title)
  upsertHeadMeta(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    meta.description,
  )
  upsertHeadMeta('meta[name="twitter:image"]', 'name', 'twitter:image', meta.ogImageUrl)
  upsertHeadMeta(
    'meta[name="twitter:image:alt"]',
    'name',
    'twitter:image:alt',
    meta.ogImageAlt,
  )

  let canonical = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = meta.canonicalUrl

  const script = document.getElementById('structured-data')
  if (script) {
    script.textContent = JSON.stringify(jsonLd)
  }
}

const ProjectVisuals = lazySafe(() => import('./ProjectVisuals'))

type Companion = 'banker' | 'routing'
const companions: Partial<Record<string, { id: Companion; action: string }>> = {
  banker: { id: 'banker', action: 'Try the safety check' },
  aws: { id: 'routing', action: 'Simulate zone failover' },
}

export default function CaseStudyPage({
  project,
  onReturn,
  onSelectProject,
  onSkill,
  onSystem,
  onExperiment,
}: {
  project: Project
  onReturn: () => void
  onSelectProject: (slug: string) => void
  onSkill: (skill: string) => void
  onSystem: (id: SystemId) => void
  onExperiment: (id: Companion) => void
}) {
  const [copied, setCopied] = useState(false)
  const [shareNote, setShareNote] = useState('')
  const study = caseStudies[project.id]
  const companion = companions[project.id]
  const currentIdx = projects.findIndex((p) => p.id === project.id)
  const prevProject =
    projects[(currentIdx + projects.length - 1) % projects.length]
  const nextProject = projects[(currentIdx + 1) % projects.length]

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const origin = resolveClientOrigin()
    applyClientSeo(
      projectPageMeta(project, origin),
      buildProjectJsonLd(project, origin),
    )
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onReturn()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      applyClientSeo(homePageMeta(origin), buildHomeJsonLd(origin, projects))
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onReturn])

  async function copyShareUrl() {
    const shareUrl = window.location.origin + projectPath(project)
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setShareNote('Case study link copied.')
      window.setTimeout(() => {
        setCopied(false)
        setShareNote('')
      }, 2400)
    } catch {
      setCopied(false)
      setShareNote('Copy URL from address bar: ' + projectPath(project))
    }
  }

  return (
    <div className="case-page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="case-topbar">
        <div className="wrap case-topbar-inner">
          <div className="case-topbar-left">
            <button
              type="button"
              className="case-back-btn"
              onClick={onReturn}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Return to portfolio
            </button>
            <span className="case-breadcrumb" aria-hidden="true">
              02 // SELECTED WORK ·{' '}
              {String(currentIdx + 1).padStart(2, '0')} /{' '}
              {String(projects.length).padStart(2, '0')}
            </span>
          </div>

          <div className="case-topbar-actions">
            <button
              type="button"
              className="case-share-btn"
              onClick={copyShareUrl}
            >
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" /> Copied URL
                </>
              ) : (
                <>
                  <Share2 size={14} aria-hidden="true" /> Share project URL
                </>
              )}
            </button>
            <span
              role="status"
              className={
                shareNote && !copied
                  ? 'case-share-fallback'
                  : 'sr-only'
              }
            >
              {shareNote}
            </span>
            <a
              className="case-ext-pill"
              href={project.repo}
              target="_blank"
              rel="noreferrer"
            >
              View GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            {project.live && (
              <a
                className="case-ext-pill is-primary"
                href={project.live}
                target="_blank"
                rel="noreferrer"
              >
                Launch live demo <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            <a className="case-ext-pill" href={resumeUrl} download>
              Résumé <Download size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="case-main" tabIndex={-1}>
        <section
          className="case-hero-band"
          data-theme={project.id}
          data-layout={study.layoutMode}
        >
          <div className="wrap case-hero-grid">
            <div className="case-hero-copy">
              <p className="case-eyebrow">
                {project.category} · {project.subtitle}
              </p>
              <h1 id="case-title">{project.title}</h1>
              <p className="case-summary">{study.summary}</p>

              <div className="case-kpi-grid" aria-label="Measured evaluation metrics">
                {study.metrics.map((metric) => (
                  <div key={metric.label} className="case-kpi-card">
                    <b>{metric.value}</b>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>

              <div className="case-quick-bar">
                {hasArchitecture(project.id) && (
                  <button
                    type="button"
                    className="case-jump-btn"
                    onClick={() => onSystem(project.id as SystemId)}
                  >
                    Explore architecture
                  </button>
                )}
                {companion && (
                  <button
                    type="button"
                    className="case-jump-btn"
                    onClick={() => onExperiment(companion.id)}
                  >
                    {companion.action}{' '}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <figure className="case-hero-frame">
              <img
                src={project.image}
                alt={project.imageAlt}
                decoding="async"
                loading="eager"
              />
            </figure>
          </div>
        </section>

        <section className="case-content-band">
          <div className="wrap case-content-grid">
            <aside className="case-toc-rail" aria-label="Publication sections">
              <div className="case-toc-sticky">
                <p className="case-sec-num">CONTENTS</p>
                <nav className="case-toc-links">
                  <a href="#sec-overview">01 · Overview</a>
                  <a href="#sec-problem">02 · Problem</a>
                  <a href="#sec-contribution">03 · Contribution</a>
                  <a href="#sec-architecture">04 · Architecture</a>
                  <a href="#sec-deepdive">05 · Deep dive</a>
                  <a href="#sec-challenges">06 · Decisions</a>
                  <a href="#sec-results">07 · Results</a>
                  <a href="#sec-evidence">08 · Sources</a>
                </nav>
                <div className="case-scope-box">
                  <span>IMPLEMENTATION SCOPE</span>
                  <p>
                    <strong>Repository baseline:</strong>{' '}
                    {study.scopeNote.implemented}
                  </p>
                  <p>
                    <strong>Browser preview:</strong>{' '}
                    {study.scopeNote.illustrative}
                  </p>
                </div>
                <a className="case-rail-resume" href={resumeUrl} download>
                  Download résumé <Download size={13} aria-hidden="true" />
                </a>
              </div>
            </aside>

            <article className="case-narrative">
              <section className="case-block" aria-labelledby="sec-overview">
                <span className="case-sec-num">01 // OVERVIEW</span>
                <h2 id="sec-overview">Overview</h2>
                <p>{project.description}</p>
              </section>

              <section className="case-block" aria-labelledby="sec-problem">
                <span className="case-sec-num">02 // PROBLEM</span>
                <h2 id="sec-problem">Problem</h2>
                <p>{study.problem}</p>
              </section>

              <section
                className="case-block"
                aria-labelledby="sec-contribution"
              >
                <span className="case-sec-num">03 // ENGINEERING CONTRIBUTION</span>
                <h2 id="sec-contribution">Engineering contribution</h2>
                <p>{study.contribution}</p>
                <div className="case-skills-wrap">
                  {project.skills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className="case-skill-chip"
                      onClick={() => onSkill(skill)}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </section>

              <section
                className="case-block"
                aria-labelledby="sec-architecture"
              >
                <span className="case-sec-num">04 // ARCHITECTURE</span>
                <h2 id="sec-architecture">System architecture</h2>
                <p>{study.architectureNote}</p>
                <div className="case-arch-flow">
                  {study.architectureStages.map((stage, i) => (
                    <div key={stage.label} className="case-arch-node">
                      <span className="case-arch-idx">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <strong>{stage.label}</strong>
                      <p>{stage.detail}</p>
                    </div>
                  ))}
                </div>
                {hasArchitecture(project.id) && (
                  <button
                    type="button"
                    className="case-inline-action"
                    onClick={() => onSystem(project.id as SystemId)}
                  >
                    Open full interactive diagram on homepage{' '}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                )}
              </section>

              <section className="case-block" aria-labelledby="sec-deepdive">
                <span className="case-sec-num">
                  05 // {study.deepDive.eyebrow}
                </span>
                <h2 id="sec-deepdive">{study.deepDive.title}</h2>
                <p>{study.deepDive.intro}</p>
                <Disclosure
                  label="Inspect implementation specifications"
                  hint={study.deepDive.rows.length + ' components'}
                  variant="light"
                >
                  <div className="case-deepdive-table">
                    {study.deepDive.rows.map((row) => (
                      <div key={row.aspect} className="case-deepdive-row">
                        <strong>{row.aspect}</strong>
                        <p>{row.implementation}</p>
                        <span>{row.verification}</span>
                      </div>
                    ))}
                  </div>
                </Disclosure>
              </section>

              <section className="case-block" aria-labelledby="sec-challenges">
                <span className="case-sec-num">06 // TECHNICAL CHALLENGES</span>
                <h2 id="sec-challenges">Technical challenges &amp; decisions</h2>
                <div className="case-challenge-list">
                  {study.challenges.map((ch, i) => (
                    <details key={ch.title} open={i === 0}>
                      <summary>
                        <span>{ch.title}</span>
                        <ChevronDown size={16} aria-hidden="true" />
                      </summary>
                      <p>{ch.detail}</p>
                    </details>
                  ))}
                </div>
              </section>

              <section className="case-block" aria-labelledby="sec-results">
                <span className="case-sec-num">07 // RESULTS &amp; VERIFICATION</span>
                <h2 id="sec-results">Verified results</h2>
                <ul className="case-facts-list">
                  {project.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                  {study.results.map((res) => (
                    <li key={res}>{res}</li>
                  ))}
                </ul>
                <div className="case-visual-embed">
                  <Suspense fallback={null}>
                    <ProjectVisuals id={project.id} />
                  </Suspense>
                </div>
              </section>

              <section className="case-block" aria-labelledby="sec-evidence">
                <span className="case-sec-num">08 // EVIDENCE &amp; SOURCES</span>
                <h2 id="sec-evidence">Repository evidence</h2>
                <div className="case-evidence-links">
                  <a href={project.repo} target="_blank" rel="noreferrer">
                    Source code repository{' '}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <a href={project.evidence} target="_blank" rel="noreferrer">
                    Primary technical evidence{' '}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noreferrer">
                      Live project deployment{' '}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
                <details className="case-source-readings">
                  <summary>
                    Pinned source files &amp; artifacts{' '}
                    <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  <div className="case-reading-grid">
                    {project.readings.map(([label, href]) => (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {label} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </details>
              </section>
            </article>
          </div>
        </section>

        <nav className="case-footer-nav" aria-label="Case study pagination">
          <div className="wrap case-footer-nav-grid">
            <a
              href={projectPath(prevProject)}
              className="case-pager-card"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                onSelectProject(prevProject.slug)
              }}
            >
              <span>Previous case study</span>
              <strong>
                <ArrowLeft size={16} aria-hidden="true" /> {prevProject.title}
              </strong>
            </a>

            <button
              type="button"
              className="case-pager-card is-home"
              onClick={onReturn}
            >
              <span>Selected work index</span>
              <strong>Return to portfolio</strong>
            </button>

            <a
              href={projectPath(nextProject)}
              className="case-pager-card is-next"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                onSelectProject(nextProject.slug)
              }}
            >
              <span>Next case study</span>
              <strong>
                {nextProject.title} <ArrowRight size={16} aria-hidden="true" />
              </strong>
            </a>
          </div>
        </nav>
      </main>
    </div>
  )
}
