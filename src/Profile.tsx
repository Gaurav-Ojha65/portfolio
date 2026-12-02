import { useState } from 'react'
import { Check, Copy, Plus, ArrowUpRight } from 'lucide-react'
import { projects } from './data/projects'
import { Brand, resumeUrl } from './Navigation'

const email = 'gauravojhavaranasi@gmail.com'
const available = new Set(projects.flatMap((p) => [...p.skills]))
const skillGroups = [
  {
    title: 'Machine learning',
    skills: [
      'Python',
      'PyTorch',
      'XGBoost',
      'MediaPipe',
      'scikit-learn',
      'SHAP',
    ],
  },
  {
    title: 'Software development',
    skills: [
      'Java',
      'JavaScript',
      'FastAPI',
      'Spring Boot',
      'React',
      'Next.js',
      'Express',
      'WebSockets',
      'Algorithms',
      'Recharts',
      'SVG',
    ],
  },
  {
    title: 'Cloud & data',
    skills: ['AWS', 'Terraform', 'Ansible', 'Nginx', 'PostgreSQL', 'MySQL'],
  },
]

export function Skills({ onSkill }: { onSkill: (skill: string) => void }) {
  const [highlight, setHighlight] = useState('Python')
  const matched = projects.filter((project) =>
    project.skills.includes(highlight),
  )
  return (
    <section
      id="skills"
      className="skills-section"
      aria-labelledby="skills-title"
      tabIndex={-1}
    >
      <div className="wrap skill-spread">
        <div className="profile-lead" data-reveal>
          <h2 className="display-title" id="skills-title">
            Skills in <br />
            practice<span>.</span>
          </h2>
          <p>Select a skill to explore where I used it.</p>
          <div className="skill-reading">
            <span>{highlight}</span>
            <p>{matched.map((p) => p.title).join(' · ')}</p>
          </div>
        </div>
        <div className="skill-groups">
          {skillGroups.map(({ title, skills }, i) => (
            <details key={title} open={i === 0 ? true : undefined}>
              <summary>
                {title}
                <Plus size={19} aria-hidden="true" />
              </summary>
              <div className="map-legend" aria-hidden="true">
                <span>Project coverage</span>
                <div>
                  {projects.map((p, n) => (
                    <span key={p.id} title={p.title}>
                      {String(n + 1).padStart(2, '0')}
                    </span>
                  ))}
                </div>
              </div>
              <div className="skill-map">
                {skills
                  .filter((skill) => available.has(skill))
                  .map((skill) => (
                    <button
                      key={skill}
                      onFocus={() => setHighlight(skill)}
                      onPointerEnter={() => setHighlight(skill)}
                      onClick={() => onSkill(skill)}
                      aria-label={skill}
                      title={
                        'View ' +
                        projects
                          .filter((p) => p.skills.includes(skill))
                          .map((p) => p.title)
                          .join(', ')
                      }
                    >
                      <span>{skill}</span>
                      <span className="matrix" aria-hidden="true">
                        {projects.map((p) => (
                          <i
                            key={p.id}
                            className={p.skills.includes(skill) ? 'used' : ''}
                          />
                        ))}
                      </span>
                    </button>
                  ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

const journey = [
  {
    time: 'July 2024',
    title: 'Computer science at LPU',
    note: 'I began my B.Tech in Computer Science and Engineering at Lovely Professional University in Punjab.',
    href: resumeUrl,
    link: 'Read résumé',
  },
  {
    time: 'March 2025',
    title: 'Cloud foundations',
    note: 'I studied cloud fundamentals before putting infrastructure into code with Terraform and Ansible.',
    href: '/certs/cloud-fundamentals.png',
    link: 'View certificate',
  },
  {
    time: 'March–April 2026',
    title: 'Learning systems and algorithms',
    note: 'I worked on mortgage risk modeling and a toolkit for exploring safe resource allocation in operating systems.',
    href: projects[0].evidence,
    link: 'Inspect model results',
  },
  {
    time: 'May 2026',
    title: 'Java programming',
    note: 'My Java programming coursework complements the Spring Boot work in CivicResolve AI.',
    href: '/certs/java-neocolab.pdf',
    link: 'View certificate',
  },
]

export function About() {
  return (
    <section
      className="about-section"
      id="about"
      aria-labelledby="about-title"
      tabIndex={-1}
    >
      <div className="wrap journey-spread">
        <div className="profile-lead" data-reveal>
          <p className="overline">About me</p>
          <h2 className="display-title" id="about-title">
            Engineering <br />
            journey<span>.</span>
          </h2>
          <p>
            I’m a third-year B.Tech CSE student at Lovely Professional
            University, pursuing AI/ML software development roles.
          </p>
        </div>
        <ol className="journey-line">
          {journey.map((j) => (
            <li key={j.time} data-reveal>
              <details>
                <summary>
                  <span>{j.time}</span>
                  <strong>{j.title}</strong>
                  <Plus size={17} />
                </summary>
                <div>
                  <p>{j.note}</p>
                  <a href={j.href} target="_blank" rel="noreferrer">
                    {j.link}
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Contact() {
  const [status, setStatus] = useState('')
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Email address copied.')
    } catch {
      setStatus('Select the address to copy it manually.')
    }
  }
  return (
    <section
      className="contact-section"
      id="contact"
      aria-labelledby="contact-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <div className="contact-row">
          <div data-reveal>
            <p className="contact-label">Contact</p>
            <h2 className="display-title" id="contact-title">
              Let’s talk<span>.</span>
            </h2>
          </div>
          <div className="contact-methods">
            <div className="email-line">
              <a href={'mailto:' + email}>{email}</a>
              <button aria-label="Copy email address" onClick={copyEmail}>
                {status.startsWith('Email') ? (
                  <Check size={18} />
                ) : (
                  <Copy size={18} />
                )}
              </button>
            </div>
            <p role="status" className="copy-status">
              {status}
            </p>
            <div className="social-links">
              <a href="https://github.com/Gaurav-Ojha65">GitHub</a>
              <a href="https://www.linkedin.com/in/gaurav-ojha18/">LinkedIn</a>
            </div>
          </div>
        </div>
        <footer className="footer">
          <Brand />
          <span>© {new Date().getFullYear()} Gaurav Ojha</span>
          <a href="#home">Back to top</a>
        </footer>
      </div>
    </section>
  )
}
