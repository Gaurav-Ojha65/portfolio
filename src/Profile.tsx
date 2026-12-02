import { lazy, Suspense, useState } from 'react'
import { Check, Copy, Download, Plus, ArrowUpRight } from 'lucide-react'
import { projects, mortgageSrc } from './data/projects'
import { Brand, resumeUrl } from './Navigation'
import type { SkillItem } from './SkillsOrbit'

const SkillsOrbit = lazy(() => import('./SkillsOrbit'))

const email = 'gauravojhavaranasi@gmail.com'
const available = new Set(projects.flatMap((p) => [...p.skills]))
const skillGroups = [
  {
    title: 'Languages',
    skills: ['Python', 'Java', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    title: 'Machine learning',
    skills: [
      'NLP',
      'scikit-learn',
      'Logistic Regression',
      'Pandas',
      'NumPy',
      'OpenCV',
      'PyTorch',
      'MediaPipe',
      'XGBoost',
      'LightGBM',
      'SHAP',
      'Fairlearn',
    ],
  },
  {
    title: 'Backend & databases',
    skills: [
      'Spring Boot',
      'Spring Security',
      'FastAPI',
      'REST APIs',
      'JWT',
      'WebSockets',
      'Node.js',
      'Express.js',
      'PostgreSQL',
      'MySQL',
      'SQLite',
      'Supabase',
      'Flyway',
    ],
  },
  {
    title: 'Frontend',
    skills: ['React', 'Next.js', 'Tailwind CSS', 'Recharts', 'SVG'],
  },
  {
    title: 'Cloud & infrastructure',
    skills: [
      'AWS',
      'Terraform',
      'Ansible',
      'Docker',
      'Linux',
      'Nginx',
      'GitHub Actions',
    ],
  },
  {
    title: 'Computer science',
    skills: ['Algorithms', 'Operating Systems', 'Computer Networks'],
  },
]

const orbitSkills: readonly SkillItem[] = skillGroups.flatMap(
  ({ title, skills }, groupIndex) =>
    skills
      .filter((skill) => available.has(skill))
      .map((name) => ({ name, category: title, groupIndex })),
)

export function Skills({ onSkill }: { onSkill: (skill: string) => void }) {
  const [highlight, setHighlight] = useState('Python')
  return (
    <section
      id="skills"
      className="skills-section"
      aria-labelledby="skills-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <div className="section-line" data-reveal>
          <div>
            <p className="overline">05 // STACK &amp; CAPABILITIES</p>
            <h2 className="display-title" id="skills-title">
              Skills in practice<span>.</span>
            </h2>
          </div>
          <p>
            Rotate the 3D orbital rack or pick any skill below to filter the
            verified projects that use it.
          </p>
        </div>

        <div className="skill-spread">
          <div className="skill-orbit-column" data-reveal>
            <Suspense fallback={<div className="orbit-rack" style={{ minHeight: 420 }} />}>
              <SkillsOrbit
                skills={orbitSkills}
                active={highlight}
                onFocusSkill={setHighlight}
                onSelectSkill={onSkill}
              />
            </Suspense>
          </div>

          <div className="skill-groups">
            {skillGroups.map(({ title, skills }, i) => (
              <details key={title} open={i === 0 ? true : undefined}>
                <summary>
                  <span className="group-title-wrap">
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    {title}
                  </span>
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
                        data-active={highlight === skill}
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
            <details>
              <summary>
                <span className="group-title-wrap">
                  <small>07</small>
                  Coursework &amp; tooling
                </span>
                <Plus size={19} aria-hidden="true" />
              </summary>
              <dl className="skill-notes">
                <dt>C and C++</dt>
                <dd>
                  Programming coursework.{' '}
                  <a href="#certifications">View certificates</a>
                </dd>
                <dt>DBMS</dt>
                <dd>
                  Database Management System, Part 1 at Infosys Springboard.{' '}
                  <a href="/certs/dbms-infosys.pdf">Open certificate</a>
                </dd>
                <dt>Flask</dt>
                <dd>
                  Listed in my <a href={resumeUrl}>résumé</a> alongside FastAPI.
                </dd>
                <dt>Redis</dt>
                <dd>
                  Configured as a service in Mortgage AI’s{' '}
                  <a href={mortgageSrc + '.github/workflows/ci-cd.yml'}>
                    CI workflow
                  </a>
                  .
                </dd>
                <dt>D3.js</dt>
                <dd>
                  Listed in the OS toolkit’s{' '}
                  <a
                    href={
                      projects.find((p) => p.id === 'banker')!.repo +
                      '/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/package.json'
                    }
                  >
                    dependencies
                  </a>
                  . Its wait-for graph uses SVG.
                </dd>
              </dl>
            </details>
            <details>
              <summary>
                <span className="group-title-wrap">
                  <small>08</small>
                  Currently learning
                </span>
                <Plus size={19} aria-hidden="true" />
              </summary>
              <p className="learning-note">
                Kafka, Kubernetes, large language models (LLMs) and
                retrieval-augmented generation (RAG).
              </p>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}

const journey = [
  {
    time: 'August 2024 – present',
    title: 'B.Tech in Computer Science and Engineering',
    sub: 'Lovely Professional University · Phagwara, Punjab · 8.47 CGPA',
    note: 'Lovely Professional University, Phagwara, Punjab. Current CGPA is 8.47.',
    href: resumeUrl,
    link: 'Read résumé',
  },
  {
    time: 'March 2025',
    title: 'Cloud foundations',
    sub: 'Core cloud architecture & service models',
    note: 'A first course in cloud computing, followed by hands-on infrastructure work.',
    href: '/certs/cloud-fundamentals.png',
    link: 'View certificate',
  },
  {
    time: 'June – July 2026',
    title: 'Cloud engineering at CipherSchools',
    sub: 'Two-zone AWS VPC provisioned with Terraform & Ansible',
    note: 'I provisioned a two-zone AWS application with Terraform and configured it with Ansible. CipherSchools issued my course completion certificate in August.',
    href: '/certs/cipher-devops.pdf',
    link: 'View training certificate',
  },
  {
    time: 'School education',
    title: 'Before university',
    sub: 'Intermediate 72.8% (Varanasi) · Matriculation 88% (Arrah)',
    note: 'Little Flower House, Varanasi · Intermediate, March 2023 – May 2024, 72.8%. Vivekanad Public School, Arrah · Matriculation, March 2021 – May 2022, 88%.',
    href: resumeUrl,
    link: 'Read education record',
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
          <p className="overline">06 // ABOUT &amp; DOSSIER</p>
          <h2 className="display-title" id="about-title">
            Engineering <br />
            journey<span>.</span>
          </h2>
          <figure className="dossier-plate">
            <img
              src="/gaurav-portrait.webp"
              alt="Gaurav Ojha portrait"
              loading="eager"
              decoding="async"
            />
            <figcaption>
              <strong>Gaurav Ojha</strong>
              <span>B.Tech CSE · Lovely Professional University</span>
            </figcaption>
          </figure>
          <p>
            I’m a third-year B.Tech CSE student at Lovely Professional
            University with an 8.47 CGPA. I’m pursuing AI/ML software
            development roles.
          </p>
          <div className="dossier-metrics">
            <div>
              <strong>8.47</strong>
              <span>University CGPA</span>
            </div>
            <div>
              <strong>250+</strong>
              <span>DSA problems</span>
            </div>
            <div>
              <strong>6</strong>
              <span>Projects</span>
            </div>
            <div>
              <strong>9</strong>
              <span>Credentials</span>
            </div>
          </div>
          <details className="interests">
            <summary>What I’m exploring</summary>
            <p>
              Intelligent applications, backend and distributed systems, cloud
              infrastructure, and the data structures and algorithms that
              connect them.
            </p>
          </details>
          <div className="profile-jumps">
            <a href="#achievements">Milestones</a>
            <a href="#certifications">Credentials</a>
          </div>
        </div>
        <ol className="journey-line">
          {journey.map((j) => (
            <li key={j.time} data-reveal>
              <details>
                <summary>
                  <span>{j.time}</span>
                  <strong>{j.title}</strong>
                  <small className="journey-sub">{j.sub}</small>
                  <Plus size={17} aria-hidden="true" />
                </summary>
                <div>
                  <p>{j.note}</p>
                  <a href={j.href} target="_blank" rel="noreferrer">
                    {j.link}
                    <ArrowUpRight size={14} aria-hidden="true" />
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
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const draft =
    'mailto:' +
    email +
    '?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(body)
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
      <div className="contact-signal-band">
        <div className="wrap">
          <p className="contact-label">09 // CONTACT &amp; HIRING</p>
          <h2 className="display-title" id="contact-title">
            Let’s build something sharp<span>.</span>
          </h2>
          <div className="contact-row">
            <div className="contact-primary" data-reveal>
              <span className="contact-sub">Fastest way to reach me</span>
              <div className="email-line">
                <a href={'mailto:' + email}>{email}</a>
              </div>
              <div className="contact-buttons">
                <button
                  type="button"
                  className="contact-action-btn"
                  aria-label="Copy email address"
                  onClick={copyEmail}
                >
                  {status.startsWith('Email') ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                  Copy email
                </button>
                <a className="contact-resume-btn" href={resumeUrl} download>
                  Download résumé <Download size={15} aria-hidden="true" />
                </a>
              </div>
              <p role="status" className="copy-status">
                {status}
              </p>
              <details className="email-draft">
                <summary>Compose a message</summary>
                <div>
                  <label>
                    Subject
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={140}
                    />
                  </label>
                  <label>
                    Message
                    <textarea
                      rows={3}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      maxLength={2000}
                    />
                  </label>
                  <a href={draft}>Open email draft</a>
                  <small>Send it from your email app.</small>
                </div>
              </details>
            </div>
            <div className="contact-channels">
              <a href="https://github.com/Gaurav-Ojha65">
                <span>GitHub</span>
                <small>@Gaurav-Ojha65</small>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a href="https://www.linkedin.com/in/gaurav-ojha18/">
                <span>LinkedIn</span>
                <small>in/gaurav-ojha18</small>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-footer-wrap">
        <div className="wrap">
          <div className="footer-wordmark" aria-hidden="true">
            GAURAV OJHA
          </div>
          <footer className="footer">
            <Brand />
            <span>© {new Date().getFullYear()} Gaurav Ojha</span>
            <a href="#home">Back to top</a>
          </footer>
        </div>
      </div>
    </section>
  )
}
