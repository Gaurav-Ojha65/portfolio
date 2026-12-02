import { useState } from 'react'
import { Check, Copy, Plus, ArrowUpRight } from 'lucide-react'
import { projects, mortgageSrc } from './data/projects'
import { Brand, resumeUrl } from './Navigation'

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
          <details>
            <summary>
              Coursework & tooling <Plus size={19} />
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
              Currently learning <Plus size={19} />
            </summary>
            <p className="learning-note">
              Kafka, Kubernetes, large language models (LLMs) and
              retrieval-augmented generation (RAG).
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}

const journey = [
  {
    time: 'August 2024 – present',
    title: 'B.Tech in Computer Science and Engineering',
    note: 'Lovely Professional University, Phagwara, Punjab. Current CGPA is 8.47.',
    href: resumeUrl,
    link: 'Read résumé',
  },
  {
    time: 'March 2025',
    title: 'Cloud foundations',
    note: 'A first course in cloud computing, followed by hands-on infrastructure work.',
    href: '/certs/cloud-fundamentals.png',
    link: 'View certificate',
  },
  {
    time: 'June – July 2026',
    title: 'Cloud engineering at CipherSchools',
    note: 'I provisioned a two-zone AWS application with Terraform and configured it with Ansible. CipherSchools issued my course completion certificate in August.',
    href: '/certs/cipher-devops.pdf',
    link: 'View training certificate',
  },
  {
    time: 'School education',
    title: 'Before university',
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
          <p className="overline">About me</p>
          <h2 className="display-title" id="about-title">
            Engineering <br />
            journey<span>.</span>
          </h2>
          <p>
            I’m a third-year B.Tech CSE student at Lovely Professional
            University with an 8.47 CGPA. I’m pursuing AI/ML software
            development roles.
          </p>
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
