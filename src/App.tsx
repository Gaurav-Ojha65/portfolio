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
    const scrollToHash = () => {
      const id = window.location.hash.slice(1)
      if (!id) return false
      const target = document.getElementById(id)
      if (!target) return false
      target.scrollIntoView({ behavior: 'instant' })
      return true
    }

    let hashDone = scrollToHash()

    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      const mutReduced = new MutationObserver(() => {
        if (!hashDone) hashDone = scrollToHash()
      })
      if (mainRef.current)
        mutReduced.observe(mainRef.current, { childList: true, subtree: true })
      return () => mutReduced.disconnect()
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
      if (!hashDone) hashDone = scrollToHash()
      document
        .querySelectorAll('[data-reveal]:not(.in-view)')
        .forEach((el) => observer.observe(el))
    }

    scan()
    const mut = new MutationObserver(scan)
    if (mainRef.current)
      mut.observe(mainRef.current, { childList: true, subtree: true })

    return () => {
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
        <Hero />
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
