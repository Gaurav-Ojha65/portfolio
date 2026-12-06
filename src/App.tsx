import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { type SystemId } from './data/architecture'
import { projectBySlug, projects, projectPath, type Project } from './data/projects'
import Hero, { type VisitorPreset } from './Hero'
import { lazySafe } from './lazySafe'
import Navigation, { goToSection, onSectionLink, resumeUrl } from './Navigation'
import { type ExperimentId } from './Lab'
import type { ExplorationStep, ProjectWalkthrough } from './intelligence/projectIntelligence'

const IntelligenceDock = lazySafe(() =>
  import('./IntelligenceDock').then((m) => ({ default: m.IntelligenceDock })),
)

const StackStory = lazySafe(() => import('./StackStory'))
const TaglineReveal = lazySafe(() => import('./TaglineReveal'))
const ProjectIndex = lazySafe(() => import('./ProjectIndex'))

const Architecture = lazySafe(() => import('./Architecture'))
const Lab = lazySafe(() => import('./Lab'))
const Skills = lazySafe(() =>
  import('./Profile').then((m) => ({ default: m.Skills })),
)
const EngineeringJourney = lazySafe(() => import('./EngineeringJourney'))
const Achievements = lazySafe(() => import('./Achievements'))
const EvidenceVault = lazySafe(() => import('./EvidenceVault'))
const Credentials = lazySafe(() => import('./Credentials'))
const Contact = lazySafe(() =>
  import('./Profile').then((m) => ({ default: m.Contact })),
)
const CaseStudyPage = lazySafe(() => import('./CaseStudyPage'))
const BehindEngineeringPage = lazySafe(() => import('./BehindEngineeringPage'))

function readSlugFromPath(pathname: string): Project | null {
  const match = pathname.match(/^\/projects\/([a-z0-9-]+)\/?$/)
  return match ? projectBySlug(match[1]) ?? null : null
}

function isBehindPath(pathname: string): boolean {
  return /^\/behind-the-engineering\/?$/.test(pathname)
}

function readVisitorModeFromSearch(search: string): VisitorPreset {
  const mode = new URLSearchParams(search).get('mode')
  return mode === 'recruiter' || mode === 'engineer' ? mode : 'explorer'
}

function readRawExplorationFromSearch(search: string): {
  projectId: string
  stepIndex: number
} | null {
  if (!search) return null
  const params = new URLSearchParams(search)
  const raw = params.get('explore')
  if (!raw) return null
  const match = projects.find((p) => p.id === raw || p.slug === raw)
  if (!match) return null
  const rawStep = Number(params.get('step') || '1')
  const zeroIdx = Number.isFinite(rawStep) ? Math.max(0, Math.round(rawStep) - 1) : 0
  return { projectId: match.id, stepIndex: zeroIdx }
}

function buildSearchQuery(
  projectId: string | null,
  stepIndex: number,
  extraMode?: string | null,
): string {
  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : '',
  )
  if (extraMode && extraMode !== 'explorer') {
    params.set('mode', extraMode)
  } else if (extraMode === 'explorer') {
    params.delete('mode')
  }
  if (!projectId) {
    params.delete('explore')
    params.delete('step')
  } else {
    const match = projects.find((p) => p.id === projectId || p.slug === projectId)
    if (match) {
      params.set('explore', match.slug)
      params.set('step', String(stepIndex + 1))
    }
  }
  const str = params.toString()
  return str ? '?' + str : ''
}

function isHomePath(pathname: string): boolean {
  return /^\/(?:index\.html)?$/.test(pathname)
}

export default function App() {
  const [filter, setFilter] = useState('')
  const [visitorMode, setVisitorMode] = useState<VisitorPreset>(() =>
    typeof window !== 'undefined'
      ? readVisitorModeFromSearch(window.location.search)
      : 'explorer',
  )
  const [activeExploration, setActiveExploration] = useState<{
    projectId: string
    stepIndex: number
  } | null>(() =>
    typeof window !== 'undefined'
      ? readRawExplorationFromSearch(window.location.search)
      : null,
  )
  const [activeWalkthrough, setActiveWalkthrough] =
    useState<ProjectWalkthrough | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState(
    () => activeExploration?.projectId ?? projects[0].id,
  )
  const [experiment, setExperiment] = useState<ExperimentId>('banker')
  const [system, setSystem] = useState<SystemId>('civic')
  const [routeProject, setRouteProject] = useState<Project | null>(() =>
    typeof window !== 'undefined'
      ? readSlugFromPath(window.location.pathname)
      : null,
  )
  const [routeBehind, setRouteBehind] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isBehindPath(window.location.pathname)
      : false,
  )
  const [unknownRoute, setUnknownRoute] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? !readSlugFromPath(window.location.pathname) &&
        !isBehindPath(window.location.pathname) &&
        !isHomePath(window.location.pathname)
      : false,
  )
  const [belowFoldReady, setBelowFoldReady] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.location.hash) ||
        window.scrollY > 24 ||
        Boolean(readRawExplorationFromSearch(window.location.search)) ||
        readVisitorModeFromSearch(window.location.search) !== 'explorer'
      : true,
  )
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (belowFoldReady || routeProject || unknownRoute) return
    let mounted = false
    let raf1 = 0
    let raf2 = 0
    let timer: number | undefined
    let idleId: number | undefined
    const unlock = () => {
      if (mounted) return
      mounted = true
      setBelowFoldReady(true)
    }
    const wIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    // Wait until two animation frames paint Hero cleanly, then defer until idle so cold mobile LCP never contends with lazy CSS/JS.
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (wIdle.requestIdleCallback) {
          idleId = wIdle.requestIdleCallback(unlock, { timeout: 900 })
        } else {
          timer = window.setTimeout(unlock, 900)
        }
      })
    })
    window.addEventListener('hashchange', unlock, { once: true })
    window.addEventListener('scroll', unlock, { passive: true, once: true })
    window.addEventListener('pointerdown', unlock, { passive: true, once: true })
    window.addEventListener('touchstart', unlock, { passive: true, once: true })
    window.addEventListener('wheel', unlock, { passive: true, once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.cancelAnimationFrame(raf1)
      window.cancelAnimationFrame(raf2)
      if (timer !== undefined) window.clearTimeout(timer)
      if (idleId !== undefined && wIdle.cancelIdleCallback) {
        wIdle.cancelIdleCallback(idleId)
      }
      window.removeEventListener('hashchange', unlock)
      window.removeEventListener('scroll', unlock)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('wheel', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [belowFoldReady, routeProject, unknownRoute])
  const returnStateRef = useRef<{
    scrollY: number
    projectId: string
    openerLabel?: string
  } | null>(null)
  const navTimerRef = useRef<number | null>(null)

  const navigateHomeSection = useCallback(
    (id: string) => {
      setRouteProject(null)
      setRouteBehind(false)
      setUnknownRoute(false)
      if (!belowFoldReady) setBelowFoldReady(true)
      returnStateRef.current = null
      const targetHash = '#' + id
      const nextSearch = buildSearchQuery(
        activeExploration?.projectId ?? null,
        activeExploration?.stepIndex ?? 0,
        visitorMode,
      )
      if (
        window.location.pathname !== '/' ||
        window.location.search !== nextSearch ||
        window.location.hash !== targetHash
      ) {
        window.history.pushState(null, '', '/' + nextSearch + targetHash)
      }
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current)
        navTimerRef.current = null
      }
      const deadline = performance.now() + 2500
      const tryJump = () => {
        if (document.getElementById(id)) {
          navTimerRef.current = null
          goToSection(id)
          return
        }
        if (performance.now() < deadline) {
          navTimerRef.current = window.setTimeout(tryJump, 40)
        }
      }
      navTimerRef.current = window.setTimeout(tryJump, 20)
    },
    [belowFoldReady, activeExploration, visitorMode],
  )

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

  useEffect(() => {
    if (!activeExploration) {
      setActiveWalkthrough(null)
      return
    }
    let cancelled = false
    import('./intelligence/projectIntelligence').then((m) => {
      if (cancelled) return
      const wt = m.getWalkthroughByProjectId(activeExploration.projectId) ?? null
      setActiveWalkthrough(wt)
      if (!wt) return
      const clamped = Math.max(
        0,
        Math.min(wt.steps.length - 1, activeExploration.stepIndex),
      )
      if (clamped !== activeExploration.stepIndex) {
        setActiveExploration({ projectId: wt.projectId, stepIndex: clamped })
        if (isHomePath(window.location.pathname)) {
          const normalizedSearch = buildSearchQuery(
            wt.projectId,
            clamped,
            visitorMode,
          )
          window.history.replaceState(
            window.history.state,
            '',
            window.location.pathname + normalizedSearch + window.location.hash,
          )
        }
        return
      }
      const step = wt.steps[clamped]
      setSelectedProjectId(wt.projectId)
      if (step.systemId ?? wt.defaultSystemId) {
        setSystem((step.systemId ?? wt.defaultSystemId)!)
      }
      if (step.experimentId ?? wt.defaultExperimentId) {
        setExperiment((step.experimentId ?? wt.defaultExperimentId)!)
      }
    })
    return () => {
      cancelled = true
    }
  }, [activeExploration])

  const activeStep = activeWalkthrough
    ? activeWalkthrough.steps[
        Math.max(
          0,
          Math.min(
            activeWalkthrough.steps.length - 1,
            activeExploration?.stepIndex ?? 0,
          ),
        )
      ]
    : null

  useEffect(() => {
    document.documentElement.dataset.visitorMode = visitorMode
  }, [visitorMode])

  const changeVisitorMode = useCallback(
    (nextMode: VisitorPreset) => {
      setVisitorMode(nextMode)
      if (!belowFoldReady) setBelowFoldReady(true)
      if (typeof window !== 'undefined' && isHomePath(window.location.pathname)) {
        const nextSearch = buildSearchQuery(
          activeExploration?.projectId ?? null,
          activeExploration?.stepIndex ?? 0,
          nextMode,
        )
        window.history.pushState(
          {
            explore: activeExploration?.projectId,
            step: activeExploration?.stepIndex,
            mode: nextMode,
          },
          '',
          window.location.pathname + nextSearch + window.location.hash,
        )
      }
    },
    [activeExploration, belowFoldReady],
  )

  const applyWalkthroughStep = useCallback(
    (projectId: string, stepIdx: number, pushHistory = true) => {
      const match = projects.find((p) => p.id === projectId || p.slug === projectId)
      const resolvedId = match?.id ?? projectId
      const clamped = Math.max(0, stepIdx)
      setActiveExploration({ projectId: resolvedId, stepIndex: clamped })
      setSelectedProjectId(resolvedId)
      if (pushHistory && typeof window !== 'undefined' && isHomePath(window.location.pathname)) {
        const nextSearch = buildSearchQuery(
          resolvedId,
          clamped,
          visitorMode,
        )
        const nextUrl = window.location.pathname + nextSearch + window.location.hash
        window.history.pushState(
          { explore: resolvedId, step: clamped },
          '',
          nextUrl,
        )
      }
    },
    [visitorMode],
  )

  const startExploration = useCallback(
    (projectId: string) => {
      applyWalkthroughStep(projectId, 0, true)
    },
    [applyWalkthroughStep],
  )

  const exitExploration = useCallback(() => {
    setActiveExploration(null)
    if (typeof window !== 'undefined' && isHomePath(window.location.pathname)) {
      const nextSearch = buildSearchQuery(null, 0, visitorMode)
      window.history.pushState(
        null,
        '',
        window.location.pathname + nextSearch + window.location.hash,
      )
    }
  }, [visitorMode])

  const resetExploration = useCallback(() => {
    if (!activeExploration) return
    setFilter('')
    applyWalkthroughStep(activeExploration.projectId, 0, true)
  }, [activeExploration, applyWalkthroughStep])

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
      setRouteBehind(false)
      setUnknownRoute(false)
      setRouteProject(target)
    },
    [routeProject],
  )

  const openBehindEngineering = useCallback(
    (opener?: HTMLElement | null) => {
      if (!routeProject && !routeBehind) {
        returnStateRef.current = {
          scrollY: window.scrollY,
          projectId: selectedProjectId,
          openerLabel: opener?.getAttribute('aria-label') ?? undefined,
        }
      }
      if (!isBehindPath(window.location.pathname)) {
        window.history.pushState({ behind: true }, '', '/behind-the-engineering')
      }
      setRouteProject(null)
      setUnknownRoute(false)
      setRouteBehind(true)
    },
    [routeProject, routeBehind, selectedProjectId],
  )

  const returnToPortfolio = useCallback(() => {
    const saved = returnStateRef.current
    if (window.location.pathname !== '/') {
      window.history.pushState(
        null,
        '',
        routeBehind ? '/#evidence-vault' : saved ? '/#projects' : '/',
      )
    }
    setRouteBehind(false)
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
  }, [routeBehind])

  const navigateExplorationStep = useCallback(
    (step: ExplorationStep) => {
      if (step.sectionId === 'case-study' && step.caseStudySlug) {
        openCaseStudy(step.caseStudySlug)
        return
      }
      navigateHomeSection(step.sectionId)
    },
    [navigateHomeSection, openCaseStudy],
  )

  useEffect(() => {
    const onPopState = () => {
      const target = readSlugFromPath(window.location.pathname)
      const behind = isBehindPath(window.location.pathname)
      setRouteProject(target)
      setRouteBehind(behind)
      setUnknownRoute(
        !target && !behind && !isHomePath(window.location.pathname),
      )
      if (target) setSelectedProjectId(target.id)
      const parsedExplore = readRawExplorationFromSearch(window.location.search)
      setActiveExploration(parsedExplore)
      if (!target && !behind && returnStateRef.current) {
        const saved = returnStateRef.current
        returnStateRef.current = null
        restoreFocusTarget(saved)
      }
      setVisitorMode(readVisitorModeFromSearch(window.location.search))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [applyWalkthroughStep])

  const isCaseRoute = routeProject !== null || routeBehind || unknownRoute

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

  if (routeBehind) {
    return (
      <Suspense fallback={null}>
        <BehindEngineeringPage
          onReturn={returnToPortfolio}
          onNavigateVault={() => navigateHomeSection('evidence-vault')}
        />
      </Suspense>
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

  const guidedTag =
    activeWalkthrough && activeStep
      ? `${activeWalkthrough.title} · ${activeStep.stageTag} — ${activeStep.title}`
      : undefined
  const guidedCoreProfile =
    activeStep?.coreProfile ?? activeWalkthrough?.defaultCoreProfile
  const guidedCoreLayer = activeStep?.coreLayer
  const guidedSkill = activeStep?.highlightSkill ?? activeWalkthrough?.anchorSkill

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
        <Hero
          onSkill={showSkill}
          visitorMode={visitorMode}
          onVisitorMode={changeVisitorMode}
        />
        {belowFoldReady && (
          <Suspense fallback={null}>
            {visitorMode !== 'explorer' && (
              <aside
                className="visitor-preset-banner"
                aria-label={`${visitorMode === 'recruiter' ? 'Recruiter' : 'Engineer'} focus preset`}
              >
                <div className="wrap visitor-preset-inner">
                  <div className="visitor-preset-copy">
                    <span className="visitor-preset-kicker">
                      {visitorMode === 'recruiter'
                        ? 'RECRUITER LENS · FAST HIRING BRIEF'
                        : 'ENGINEER LENS · ARCHITECTURE & SOURCE DEPTH'}
                    </span>
                    <p>
                      {visitorMode === 'recruiter'
                        ? 'Direct jumps to flagship outcomes, résumé PDF, verified Engineering DNA, academic standing, and contact channels.'
                        : 'Direct jumps to C4 architecture boundaries, request traces, lab computation challenges, Evidence Vault receipts, and Behind the Engineering.'}
                    </p>
                  </div>
                  <div className="visitor-preset-links">
                    {visitorMode === 'recruiter' ? (
                      <>
                        <a href={resumeUrl} download>
                          Résumé PDF
                        </a>
                        <a href="#projects">Flagship work</a>
                        <a href="#skills">Engineering DNA</a>
                        <a href="#achievements">Milestones</a>
                        <a href="#certifications">Credentials</a>
                        <a href="#contact">Contact</a>
                      </>
                    ) : (
                      <>
                        <a href="#stack-story">Computational Core</a>
                        <a href="#architecture">C4 Architecture</a>
                        <a href="#experiments">Challenges &amp; Labs</a>
                        <a href="#evidence-vault">Evidence Vault</a>
                        <a
                          href="/behind-the-engineering"
                          onClick={(e) => {
                            e.preventDefault()
                            openBehindEngineering(e.currentTarget)
                          }}
                        >
                          Behind the Engineering
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      className="visitor-preset-reset"
                      onClick={() => changeVisitorMode('explorer')}
                    >
                      Return to Explorer
                    </button>
                  </div>
                </div>
              </aside>
            )}
            <StackStory
              onOpenSystem={showSystem}
              guidedProfile={guidedCoreProfile}
              guidedLayer={guidedCoreLayer}
              explorationTag={guidedTag}
            />
            <TaglineReveal />
            <ProjectIndex
              chosen={selectedProjectId}
              onChoose={setSelectedProjectId}
              filter={filter}
              onFilter={setFilter}
              onOpenStudy={openCaseStudy}
              onExperiment={showExperiment}
              onSystem={showSystem}
              onStartExplore={startExploration}
              explorationTag={guidedTag}
            />
            <Architecture
              active={system}
              onSelect={setSystem}
              stepIndex={activeStep?.archStepIndex}
              explorationTag={guidedTag}
              onOpenStudy={openCaseStudy}
            />
            <Lab
              active={experiment}
              onSelect={setExperiment}
              explorationTag={guidedTag}
            />
            <Skills
              onSkill={showSkill}
              onOpenStudy={openCaseStudy}
              onOpenSystem={showSystem}
              guidedSkill={guidedSkill}
              explorationTag={guidedTag}
            />
            <EngineeringJourney onOpenStudy={openCaseStudy} />
            <Achievements />
            <EvidenceVault
              onOpenStudy={openCaseStudy}
              onOpenBehindEngineering={openBehindEngineering}
            />
            <Credentials onSkill={showSkill} />
            <Contact onOpenBehindEngineering={openBehindEngineering} />
          </Suspense>
        )}
      </main>
      {activeExploration && (
        <Suspense fallback={null}>
          <IntelligenceDock
            projectId={activeExploration.projectId}
            stepIndex={activeExploration.stepIndex}
            onSelectProject={(id) => applyWalkthroughStep(id, 0, true)}
            onStepChange={(idx) =>
              applyWalkthroughStep(activeExploration.projectId, idx, true)
            }
            onNavigateStep={navigateExplorationStep}
            onReset={resetExploration}
            onExit={exitExploration}
          />
        </Suspense>
      )}
    </div>
  )
}
