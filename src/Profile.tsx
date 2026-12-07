import { Suspense, useEffect, useState } from 'react'
import { Check, Copy, Download, Plus, ArrowUpRight } from 'lucide-react'
import type { SystemId } from './data/architecture'
import { projects, mortgageSrc } from './data/projects'
import { getEdgesForSkill } from './intelligence/knowledgeGraph'
import { Disclosure } from './Disclosure'
import { lazySafe } from './lazySafe'
import { Brand, resumeUrl } from './Navigation'
import type { SkillItem } from './SkillsOrbit'

const SkillsOrbit = lazySafe(() => import('./SkillsOrbit'))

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

export function Skills({
  onSkill,
  onOpenStudy,
  onOpenSystem,
  guidedSkill,
  explorationTag,
}: {
  onSkill: (skill: string) => void
  onOpenStudy?: (slug: string, opener?: HTMLElement | null) => void
  onOpenSystem?: (id: SystemId) => void
  guidedSkill?: string
  explorationTag?: string
}) {
  const [highlight, setHighlight] = useState('Python')
  const [domainFilter, setDomainFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [indexExpanded, setIndexExpanded] = useState(false)

  useEffect(() => {
    if (guidedSkill) setHighlight(guidedSkill)
  }, [guidedSkill])
  const normalizedQuery = query.trim().toLowerCase()
  const activeEdges = getEdgesForSkill(highlight)
  const indexVisible = indexExpanded || normalizedQuery.length > 0 || domainFilter !== 'All'
  const filteredGroups = skillGroups.filter(
    (g) =>
      (domainFilter === 'All' || g.title === domainFilter) &&
      (!normalizedQuery ||
        g.title.toLowerCase().includes(normalizedQuery) ||
        g.skills.some((s) => s.toLowerCase().includes(normalizedQuery))),
  )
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
            <p className="overline">05 // ENGINEERING DNA</p>
            <h2 className="display-title" id="skills-title">
              Engineering DNA<span>.</span>
            </h2>
          </div>
          <p>
            Select any node to trace code-backed project relationships.
          </p>
        </div>

        {explorationTag && (
          <p className="section-intel-banner" aria-label="Active guided exploration">
            <span>Guided exploration active:</span>
            <strong>{explorationTag}</strong>
          </p>
        )}

        <div className="skill-spread">
          <div className="skill-orbit-column" data-reveal>
            <Suspense fallback={<div className="orbit-rack" style={{ minHeight: 420 }} />}>
              <SkillsOrbit
                skills={orbitSkills}
                active={highlight}
                onFocusSkill={setHighlight}
                onSelectSkill={onSkill}
                onOpenStudy={onOpenStudy}
                onOpenSystem={onOpenSystem}
                onResetFilters={() => {
                  setHighlight('Python')
                  setDomainFilter('All')
                  setQuery('')
                  setIndexExpanded(false)
                }}
              />
            </Suspense>
          </div>

          <div className="skill-groups">
            <div className="dna-text-nav" aria-label="Textual knowledge graph summary">
              <div className="dna-text-head">
                <span>Focused: <strong>{highlight}</strong></span>
                <small>
                  {activeEdges.length} {activeEdges.length === 1 ? 'link' : 'links'}
                </small>
              </div>
              {activeEdges.length > 0 && (
                <ul className="dna-edge-links-text">
                  {activeEdges.slice(0, 3).map((edge) => {
                    const neighbor =
                      edge.source === highlight ? edge.target : edge.source
                    return (
                      <li key={edge.id}>
                        <button
                          type="button"
                          onClick={() => setHighlight(neighbor)}
                        >
                          {neighbor}
                        </button>
                        <span> · {edge.kind.replace('_', ' ')}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
              {!indexVisible && (
                <div className="dna-quick-filter-row">
                  <button
                    type="button"
                    className="dna-quick-skill-btn"
                    onClick={() => onSkill(highlight)}
                  >
                    {highlight}
                  </button>
                  <span className="dna-quick-hint">Filter matching projects</span>
                </div>
              )}
            </div>
            <div className="skill-filter-bar">
              <div
                className="skill-domain-pills"
                role="group"
                aria-label="Filter skills by engineering domain"
              >
                {['All', ...skillGroups.map((g) => g.title)].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={domainFilter === cat}
                    onClick={() => setDomainFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <label className="skill-search-label">
                <span className="sr-only">Search verified skills</span>
                <input
                  type="search"
                  placeholder="Search tools (e.g. FastAPI, AWS)…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            </div>
            <Disclosure
              label="Technology matrix"
              hint={orbitSkills.length + ' verified tools'}
              expanded={indexVisible}
              onToggle={setIndexExpanded}
              variant="dark"
              className="skill-matrix-disclosure"
            >
              {filteredGroups.map(({ title, skills }) => {
                const matchedSkills = skills
                  .filter((skill) => available.has(skill))
                  .filter(
                    (skill) =>
                      !normalizedQuery ||
                      skill.toLowerCase().includes(normalizedQuery) ||
                      title.toLowerCase().includes(normalizedQuery),
                  )
                return (
                <details
                  key={title}
                  open={normalizedQuery.length > 0 || domainFilter !== 'All' ? true : undefined}
                >
                  <summary>
                    <span className="group-title-wrap">
                      <small>{String(skillGroups.findIndex((g) => g.title === title) + 1).padStart(2, '0')}</small>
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
                    {matchedSkills.map((skill) => (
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
              )})}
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
            </Disclosure>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Contact({
  onOpenBehindEngineering,
}: {
  onOpenBehindEngineering?: (opener?: HTMLElement | null) => void
}) {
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
      className="contact-section contact-obsidian"
      id="contact"
      aria-labelledby="contact-title"
      tabIndex={-1}
    >
      <div className="contact-signal-band contact-closing-stage">
        <div className="wrap">
          <div className="contact-top-band">
            <div>
              <p className="contact-label">09 // CONTACT &amp; HIRING</p>
              <h2 className="display-title contact-headline" id="contact-title">
                Let’s build <em>something sharp</em>
                <span>.</span>
              </h2>
              <p className="contact-intro">
                Third-year B.Tech CSE student (8.47 CGPA) pursuing AI/ML
                engineering, backend systems, and cloud infrastructure roles.
              </p>
            </div>
            <div className="contact-signature-card">
              <svg
                className="contact-motif-svg"
                viewBox="0 0 120 120"
                width="74"
                height="74"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="rgba(237,191,119,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 16 64 C 34 38, 86 38, 104 64"
                  fill="none"
                  stroke="rgba(237,191,119,0.58)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 22 76 C 42 52, 78 52, 98 76"
                  fill="none"
                  stroke="rgba(124,197,224,0.42)"
                  strokeWidth="1"
                />
              </svg>
              <img
                src="/gaurav-portrait.webp"
                alt="Gaurav Ojha"
                width={463}
                height={317}
                loading="lazy"
                decoding="async"
              />
              <div>
                <strong>Gaurav Ojha</strong>
                <span>Varanasi · LPU Punjab</span>
                <small>G/O · Living Intelligence</small>
              </div>
            </div>
          </div>
          <div className="contact-row">
            <div className="contact-primary">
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
              <a
                href="https://github.com/Gaurav-Ojha65"
                className="contact-channel-card"
              >
                <div>
                  <span>GitHub</span>
                  <small>@Gaurav-Ojha65 · Source repositories</small>
                </div>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/gaurav-ojha18/"
                className="contact-channel-card"
              >
                <div>
                  <span>LinkedIn</span>
                  <small>in/gaurav-ojha18 · Education &amp; updates</small>
                </div>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <div className="contact-dossier-note">
                <span>Academic Base</span>
                <small>Lovely Professional University · Phagwara, Punjab</small>
              </div>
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
            <div className="footer-nav-links">
              <a href="#evidence-vault">Evidence Vault</a>
              {onOpenBehindEngineering && (
                <a
                  href="/behind-the-engineering"
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenBehindEngineering(e.currentTarget)
                  }}
                >
                  Behind the Engineering
                </a>
              )}
              <a href="#home">Back to top</a>
            </div>
          </footer>
        </div>
      </div>
    </section>
  )
}
