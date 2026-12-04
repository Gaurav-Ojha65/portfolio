import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { type SystemId } from './data/architecture'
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
const About = lazy(() =>
  import('./Profile').then((m) => ({ default: m.About })),
)
const Achievements = lazy(() => import('./Achievements'))
const Credentials = lazy(() => import('./Credentials'))
const Contact = lazy(() =>
  import('./Profile').then((m) => ({ default: m.Contact })),
)

export default function App() {
  const [filter, setFilter] = useState('')
  const [experiment, setExperiment] = useState<ExperimentId>('banker')
  const [system, setSystem] = useState<SystemId>('civic')
  const mainRef = useRef<HTMLElement>(null)

  function showSystem(id: SystemId) {
    setSystem(id)
    requestAnimationFrame(() => goToSection('architecture'))
  }
  function showExperiment(id: ExperimentId) {
    setExperiment(id)
    requestAnimationFrame(() => goToSection('experiments'))
  }
  function showSkill(skill: string) {
    setFilter(skill)
    requestAnimationFrame(() => goToSection('projects'))
  }

  useEffect(() => {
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
  }, [])

  return (
    <div onClick={onSectionLink}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Hero onSkill={showSkill} />
        <Suspense fallback={null}>
          <StackStory />
          <TaglineReveal />
          <ProjectIndex
            filter={filter}
            onFilter={setFilter}
            onSkill={showSkill}
            onExperiment={showExperiment}
            onSystem={showSystem}
          />
          <Architecture active={system} onSelect={setSystem} />
          <Lab active={experiment} onSelect={setExperiment} />
          <Skills onSkill={showSkill} />
          <About />
          <Achievements />
          <Credentials />
          <Contact />
        </Suspense>
      </main>
    </div>
  )
}
