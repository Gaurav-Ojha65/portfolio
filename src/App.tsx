import { useEffect, useState } from 'react'
import Architecture from './Architecture'
import { type SystemId } from './data/architecture'
import Credentials from './Credentials'
import Achievements from './Achievements'
import Hero from './Hero'
import Navigation, { goToSection, onSectionLink } from './Navigation'
import ProjectIndex from './ProjectIndex'
import Lab, { type ExperimentId } from './Lab'
import { About, Contact, Skills } from './Profile'
import StackStory from './StackStory'
import TaglineReveal from './TaglineReveal'

export default function App() {
  const [filter, setFilter] = useState('')
  const [experiment, setExperiment] = useState<ExperimentId>('banker')
  const [system, setSystem] = useState<SystemId>('civic')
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
    // A first visit to a section can precede React mounting its anchor.
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return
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
    document
      .querySelectorAll('[data-reveal]')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div onClick={onSectionLink}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        <StackStory />
        <ProjectIndex
          filter={filter}
          onFilter={setFilter}
          onSkill={showSkill}
          onExperiment={showExperiment}
          onSystem={showSystem}
        />
        <TaglineReveal />
        <Architecture active={system} onSelect={setSystem} />
        <Lab active={experiment} onSelect={setExperiment} />
        <Skills onSkill={showSkill} />
        <About />
        <Achievements />
        <Credentials />
        <Contact />
      </main>
    </div>
  )
}
