import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { type SystemId } from './data/architecture'
import { projectBySlug, projects, projectPath, type Project } from './data/projects'
import Hero from './Hero'
import Navigation, { goToSection, onSectionLink } from './Navigation'
import { type ExperimentId } from './Lab'

const StackStory = lazy(() => import('./StackStory'))
const TaglineReveal = lazy(() => import('./TaglineReveal'))
const ProjectIndex = lazy(() => import('./ProjectIndex'))

const Architecture = lazy(() => import('./Architecture'))
const Lab = lazy(() => import('./Lab'))
const Skills = lazy(() =>
  import('./Profile').then((m) => ({ default: m.Skills })),
)
const EngineeringJourney = lazy(() => import('./EngineeringJourney'))
const Achievements = lazy(() => import('./Achievements'))
const Credentials = lazy(() => import('./Credentials'))
const Contact = lazy(() =>
  import('./Profile').then((m) => ({ default: m.Contact })),
)
const CaseStudyPage = lazy(() => import('./CaseStudyPage'))

function readSlugFromPath(pathname: string): Project | null {
  const match = pathname.match(/^\/projects\/([a-z0-9-]+)\/?$/)
  return match ? projectBySlug(match[1]) ?? null : null
}

function isHomePath(pathname: string): boolean {
  return /^\/(?:index\.html)?$/.test(pathname)
}

export default function App() {
  const [filter, setFilter] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0].id)
  const [experiment, setExperiment] = useState<ExperimentId>('banker')
  const [system, setSystem] = useState<SystemId>('civic')
  const [routeProject, setRouteProject] = useState<Project | null>(() =>
    typeof window !== 'undefined'
      ? readSlugFromPath(window.location.pathname)
      : null,
  )
  const [unknownRoute, setUnknownRoute] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? !readSlugFromPath(window.location.pathname) &&
        !isHomePath(window.location.pathname)
      : false,
  )
  const [belowFoldReady, setBelowFoldReady] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.location.hash) || window.scrollY > 24
      : true,
  )
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (belowFoldReady || routeProject || unknownRoute) return
    let mounted = false
    const unlock = () => {
      if (mounted) return
      mounted = true
      setBelowFoldReady(true)
    }
    const raf = window.requestAnimationFrame(() => {
      window.setTimeout(unlock, 24)
    })
    window.addEventListener('hashchange', unlock, { once: true })
    window.addEventListener('scroll', unlock, { passive: true, once: true })
    window.addEventListener('pointerdown', unlock, { passive: true, once: true })
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('hashchange', unlock)
      window.removeEventListener('scroll', unlock)
      window.removeEventListener('pointerdown', unlock)
    }
  }, [belowFoldReady, routeProject, unknownRoute])
  const returnStateRef = useRef<{
    scrollY: number
    projectId: string
    openerLabel?: string
  } | null>(null)

  const navigateHomeSection = useCallback((id: string) => {
    setRouteProject(null)
    setUnknownRoute(false)
    returnStateRef.current = null
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/#' + id)
    }
    window.setTimeout(() => {
      if (document.getElementById(id)) goToSection(id)
    }, 60)
  }, [])

  const showSystem = useCallback(
    (id: SystemId) => {
      setSystem(id)
      navigateHomeSection('architecture')
    },
    [navigateHomeSection],
  )

  const showExperiment = useCallback(
    (id: ExperimentId) => {
      setExperiment(id)
      navigateHomeSection('experiments')
    },
    [navigateHomeSection],
  )

  const showSkill = useCallback(
    (skill: string) => {
      setFilter(skill)
      navigateHomeSection('projects')
    },
    [navigateHomeSection],
  )

  const restoreFocusTarget = (saved: { scrollY: number; projectId: string; openerLabel?: string }) => {
    const attempt = (tries: number) => {
      window.scrollTo({ top: saved.scrollY, behavior: 'instant' })
      if (saved.openerLabel) {
        const el = document.querySelector<HTMLElement>(
          `[aria-label="${CSS.escape(saved.openerLabel)}"]`,
        )
        if (el) {
          el.focus({ preventScroll: true })
          return
        }
      }
      if (tries > 0) requestAnimationFrame(() => attempt(tries - 1))
    }
    requestAnimationFrame(() => attempt(6))
  }

  const openCaseStudy = useCallback(
    (slug: string, opener?: HTMLElement | null) => {
      const target = projectBySlug(slug)
      if (!target) return
      setSelectedProjectId(target.id)
      if (!routeProject) {
        returnStateRef.current = {
          scrollY: window.scrollY,
          projectId: target.id,
          openerLabel:
            opener?.getAttribute('aria-label') ??
            'Open ' + target.title + ' case study',
        }
      }
      const nextUrl = projectPath(target)
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ project: slug }, '', nextUrl)
      }
      setUnknownRoute(false)
      setRouteProject(target)
    },
    [routeProject],
  )

  const returnToPortfolio = useCallback(() => {
    const saved = returnStateRef.current
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', saved ? '/#projects' : '/')
    }
    setUnknownRoute(false)
    setRouteProject(null)
    if (saved) {
      returnStateRef.current = null
      restoreFocusTarget(saved)
    } else {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
      })
    }
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const target = readSlugFromPath(window.location.pathname)
      setRouteProject(target)
      setUnknownRoute(!target && !isHomePath(window.location.pathname))
      if (target) setSelectedProjectId(target.id)
      if (!target && returnStateRef.current) {
        const saved = returnStateRef.current
        returnStateRef.current = null
        restoreFocusTarget(saved)
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const isCaseRoute = routeProject !== null || unknownRoute

  useEffect(() => {
    if (!unknownRoute) return
    const prev = document.title
    document.title = 'Page not found — Gaurav Ojha'
    return () => {
      document.title = prev
    }
  }, [unknownRoute])

  useEffect(() => {
    if (isCaseRoute) return

    // Restore a fragment once its lazy section mounts. Later mutations must
    // never pull the reader back to a section they have already left.
    let pendingHash = window.location.hash
    const restoreFragment = () => {
      if (!pendingHash || pendingHash !== location.hash) return
      const target = document.getElementById(pendingHash.slice(1))
      if (target) {
        pendingHash = ''
        target.scrollIntoView({ behavior: 'instant' })
      }
    }
    const onHashChange = () => {
      const hash = location.hash
      pendingHash = document.getElementById(hash.slice(1)) ? '' : hash
    }
    restoreFragment()
    window.addEventListener('hashchange', onHashChange)

    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      const mutReduced = new MutationObserver(restoreFragment)
      if (mainRef.current)
        mutReduced.observe(mainRef.current, { childList: true, subtree: true })
      return () => {
        window.removeEventListener('hashchange', onHashChange)
        mutReduced.disconnect()
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )

    const scan = () => {
      restoreFragment()
      document
        .querySelectorAll('[data-reveal]:not(.in-view)')
        .forEach((el) => observer.observe(el))
    }

    scan()
    const mut = new MutationObserver(scan)
    if (mainRef.current)
      mut.observe(mainRef.current, { childList: true, subtree: true })

    return () => {
      window.removeEventListener('hashchange', onHashChange)
      observer.disconnect()
      mut.disconnect()
    }
  }, [isCaseRoute])

  if (unknownRoute) {
    return (
      <main id="main" className="notfound-stage" tabIndex={-1}>
        <div className="wrap notfound-card">
          <p className="overline">404 // PAGE NOT FOUND</p>
          <h1>Page not found.</h1>
          <p>
            This address does not match a project case study or section in
            Gaurav Ojha’s portfolio.
          </p>
          <a
            href="/"
            className="solid-link"
            onClick={(e) => {
              e.preventDefault()
              returnToPortfolio()
            }}
          >
            Back to portfolio
          </a>
        </div>
      </main>
    )
  }

  if (routeProject) {
    return (
      <Suspense fallback={null}>
        <CaseStudyPage
          project={routeProject}
          onReturn={returnToPortfolio}
          onSelectProject={(slug) => openCaseStudy(slug)}
          onSkill={showSkill}
          onSystem={showSystem}
          onExperiment={showExperiment}
        />
      </Suspense>
    )
  }

  return (
    <div
      onClick={(e) => {
        if (!belowFoldReady) setBelowFoldReady(true)
        onSectionLink(e)
      }}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Hero onSkill={showSkill} />
        {belowFoldReady && (
          <Suspense fallback={null}>
            <StackStory onOpenSystem={showSystem} />
            <TaglineReveal />
            <ProjectIndex
              chosen={selectedProjectId}
              onChoose={setSelectedProjectId}
              filter={filter}
              onFilter={setFilter}
              onOpenStudy={openCaseStudy}
              onExperiment={showExperiment}
              onSystem={showSystem}
            />
            <Architecture active={system} onSelect={setSystem} />
            <Lab active={experiment} onSelect={setExperiment} />
            <Skills onSkill={showSkill} onOpenStudy={openCaseStudy} />
            <EngineeringJourney onOpenStudy={openCaseStudy} />
            <Achievements />
            <Credentials />
            <Contact />
          </Suspense>
        )}
      </main>
    </div>
  )
}
