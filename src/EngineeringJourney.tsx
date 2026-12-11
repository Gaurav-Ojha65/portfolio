import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Disclosure } from './Disclosure'
import { resumeUrl, useCalmMode } from './Navigation'

type ChapterLink = {
  label: string
  href: string
  caseSlug?: string
  external?: boolean
}

type Chapter = {
  id: string
  period: string
  title: string
  subtitle: string
  summary: string
  facts: readonly string[]
  diagramTag: string
  links: readonly ChapterLink[]
}

const chapters: readonly Chapter[] = [
  {
    id: 'foundations',
    period: 'March 2021 – May 2024',
    title: 'Foundations',
    subtitle: 'Arrah (88%) → Varanasi (72.8%)',
    summary:
      'Completed Matriculation at Vivekanad Public School, Arrah (March 2021 – May 2022, 88%) and Intermediate studies at Little Flower House, Varanasi (March 2023 – May 2024, 72.8%).',
    facts: ['88% Matriculation', '72.8% Intermediate', 'Quantitative base'],
    diagramTag: 'ARRAH · 2021–2022  →  VARANASI · 2023–2024',
    links: [{ label: 'Read education record', href: resumeUrl, external: true }],
  },
  {
    id: 'computer-science',
    period: 'August 2024 – present',
    title: 'B.Tech in Computer Science and Engineering',
    subtitle: 'Lovely Professional University · Phagwara, Punjab · 8.47 CGPA',
    summary:
      'Currently a third-year B.Tech CSE student with an 8.47 CGPA. Solved 250+ data structures and algorithms problems and completed Interview Skills (Oct 2024), C Programming (Jan 2025), and C++ (Aug 2025).',
    facts: ['8.47 CGPA', '250+ DSA Problems', 'C & C++ Foundations'],
    diagramTag: 'ALGORITHMS · DATA STRUCTURES · SYSTEMS CORE',
    links: [
      {
        label: 'Open C++ certificate',
        href: '/certs/cpp-infosys.pdf',
        external: true,
      },
      { label: 'Read résumé', href: resumeUrl, external: true },
    ],
  },
  {
    id: 'cloud-foundations',
    period: 'March 2025',
    title: 'Cloud foundations',
    subtitle: 'Coding Tantra · Core cloud architecture & service models',
    summary:
      'Completed Cloud Fundamentals on 20 March 2025, establishing core cloud architecture, virtualization, storage, and managed service models ahead of infrastructure builds.',
    facts: ['20 March 2025', 'Virtualization & Storage', 'Cloud Fundamentals'],
    diagramTag: 'COMPUTE · NETWORK · STORAGE · SERVICE MODELS',
    links: [
      {
        label: 'View certificate',
        href: '/certs/cloud-fundamentals.png',
        external: true,
      },
    ],
  },
  {
    id: 'applied-engineering',
    period: 'May – August 2026',
    title: 'Cloud engineering at CipherSchools',
    subtitle: 'DevOps training · Java · DBMS · Dual-AZ AWS VPC',
    summary:
      'Named Top 5 in the CipherSchools Tech Synergy coding contest (June 2026), finished Java (May 2026) and DBMS Part 1 (July 2026), and completed DevOps to Cloud Engineer training (June – July 2026, certificate August 2026) with a Terraform and Ansible two-zone AWS deployment.',
    facts: ['Top 5 Contest (Jun 2026)', 'Terraform + Ansible', 'Dual-AZ AWS VPC'],
    diagramTag: 'TERRAFORM VPC · TWO ZONES · ANSIBLE CONFIGURATION',
    links: [
      {
        label: 'View training certificate',
        href: '/certs/cipher-devops.pdf',
        external: true,
      },
      {
        label: 'Read AWS case study',
        href: '/projects/three-tier-aws',
        caseSlug: 'three-tier-aws',
      },
    ],
  },
  {
    id: 'intelligent-systems',
    period: 'February – September 2026',
    title: 'Intelligent systems',
    subtitle: 'Applied ML, explainable scoring, real-time vision & Agentic AI',
    summary:
      'Earned Gen AI NASSCOM (February 2026), reached the finalist stage of the Adobe University Hackathon (August 2026), and achieved Oracle Agentic AI Certified Foundations Associate (September 2026) while engineering CivicResolve AI, Mortgage AI, and ASL Gesture Studio.',
    facts: ['83.80% NLP Acc', '0.9438 XGBoost AUC', 'Adobe Hackathon Finalist'],
    diagramTag: 'CIVICRESOLVE · MORTGAGE AI · ASL VISION',
    links: [
      {
        label: 'View Oracle certificate',
        href: '/certs/oracle-agentic-ai.pdf',
        external: true,
      },
      {
        label: 'Open CivicResolve study',
        href: '/projects/civicresolve-ai',
        caseSlug: 'civicresolve-ai',
      },
    ],
  },
  {
    id: 'present-direction',
    period: 'Current focus',
    title: 'Present direction',
    subtitle: 'AI/ML software engineering, backend systems & cloud reliability',
    summary:
      'Pursuing AI/ML software engineering, backend architecture, and cloud infrastructure roles while deepening practical work in Kafka streaming, Kubernetes orchestration, LLMs, and retrieval-augmented generation (RAG).',
    facts: ['Kafka & Kubernetes', 'LLMs & RAG', 'End-to-End Delivery'],
    diagramTag: 'KAFKA · KUBERNETES · LLMS & RAG · PRODUCTION DISCIPLINE',
    links: [{ label: 'Read résumé', href: resumeUrl, external: true }],
  },
]

function ChapterSchematic({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg
        viewBox="0 0 360 116"
        className="journey-schematic-svg"
        aria-hidden="true"
      >
        <path
          d="M 46 68 Q 125 32 180 58 T 314 38"
          fill="none"
          stroke="rgba(237,191,119,0.55)"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <circle cx="46" cy="68" r="6" fill="#edbf77" />
        <circle cx="180" cy="58" r="6" fill="#f4f2ec" />
        <circle
          cx="314"
          cy="38"
          r="8"
          fill="rgba(237,191,119,0.22)"
          stroke="#edbf77"
          strokeWidth="1.5"
        />
        <text x="46" y="92" textAnchor="middle" className="j-svg-lbl">
          ARRAH · 88%
        </text>
        <text x="180" y="84" textAnchor="middle" className="j-svg-lbl">
          VARANASI · 72.8%
        </text>
        <text x="314" y="68" textAnchor="middle" className="j-svg-lbl-hi">
          B.TECH CSE
        </text>
      </svg>
    )
  }

  if (index === 1) {
    return (
      <svg
        viewBox="0 0 360 116"
        className="journey-schematic-svg"
        aria-hidden="true"
      >
        <g stroke="rgba(188,205,212,0.28)" strokeWidth="1.2">
          <line x1="70" y1="32" x2="180" y2="26" />
          <line x1="70" y1="32" x2="180" y2="68" />
          <line x1="180" y1="26" x2="290" y2="46" />
          <line x1="180" y1="68" x2="290" y2="46" />
          <line x1="180" y1="26" x2="180" y2="68" />
        </g>
        <rect
          x="38"
          y="18"
          width="64"
          height="28"
          rx="6"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.18)"
        />
        <rect
          x="146"
          y="12"
          width="68"
          height="26"
          rx="6"
          fill="rgba(237,191,119,0.14)"
          stroke="rgba(237,191,119,0.55)"
        />
        <rect
          x="146"
          y="54"
          width="68"
          height="26"
          rx="6"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.18)"
        />
        <rect
          x="258"
          y="32"
          width="66"
          height="28"
          rx="6"
          fill="rgba(237,191,119,0.18)"
          stroke="#edbf77"
        />
        <text x="70" y="36" textAnchor="middle" className="j-svg-lbl">
          C / C++
        </text>
        <text x="180" y="29" textAnchor="middle" className="j-svg-lbl-hi">
          250+ DSA
        </text>
        <text x="180" y="71" textAnchor="middle" className="j-svg-lbl">
          8.47 CGPA
        </text>
        <text x="291" y="50" textAnchor="middle" className="j-svg-lbl-hi">
          SYSTEMS
        </text>
      </svg>
    )
  }

  if (index === 2) {
    return (
      <svg
        viewBox="0 0 360 116"
        className="journey-schematic-svg"
        aria-hidden="true"
      >
        <rect
          x="52"
          y="20"
          width="256"
          height="22"
          rx="6"
          fill="rgba(237,191,119,0.16)"
          stroke="rgba(237,191,119,0.6)"
        />
        <rect
          x="52"
          y="48"
          width="256"
          height="22"
          rx="6"
          fill="rgba(188,205,212,0.08)"
          stroke="rgba(188,205,212,0.3)"
        />
        <rect
          x="52"
          y="76"
          width="256"
          height="22"
          rx="6"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.18)"
        />
        <text x="180" y="35" textAnchor="middle" className="j-svg-lbl-hi">
          CLOUD SERVICE MODELS · SAAS / PAAS / IAAS
        </text>
        <text x="180" y="63" textAnchor="middle" className="j-svg-lbl">
          VIRTUALIZED COMPUTE &amp; MANAGED STORAGE
        </text>
        <text x="180" y="91" textAnchor="middle" className="j-svg-lbl">
          CODING TANTRA · 20 MARCH 2025
        </text>
      </svg>
    )
  }

  if (index === 3) {
    return (
      <svg
        viewBox="0 0 360 116"
        className="journey-schematic-svg"
        aria-hidden="true"
      >
        <rect
          x="26"
          y="16"
          width="144"
          height="78"
          rx="8"
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(237,191,119,0.42)"
          strokeDasharray="3 3"
        />
        <rect
          x="190"
          y="16"
          width="144"
          height="78"
          rx="8"
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(188,205,212,0.32)"
          strokeDasharray="3 3"
        />
        <rect
          x="42"
          y="36"
          width="112"
          height="22"
          rx="5"
          fill="rgba(237,191,119,0.16)"
          stroke="#edbf77"
        />
        <rect
          x="206"
          y="36"
          width="112"
          height="22"
          rx="5"
          fill="rgba(188,205,212,0.1)"
          stroke="rgba(188,205,212,0.45)"
        />
        <line
          x1="154"
          y1="47"
          x2="206"
          y2="47"
          stroke="#edbf77"
          strokeWidth="1.5"
        />
        <text x="98" y="29" textAnchor="middle" className="j-svg-lbl-hi">
          AVAILABILITY ZONE A
        </text>
        <text x="262" y="29" textAnchor="middle" className="j-svg-lbl">
          AVAILABILITY ZONE B
        </text>
        <text x="98" y="51" textAnchor="middle" className="j-svg-lbl-hi">
          TERRAFORM VPC
        </text>
        <text x="262" y="51" textAnchor="middle" className="j-svg-lbl">
          ANSIBLE CONFIG
        </text>
        <text x="180" y="84" textAnchor="middle" className="j-svg-lbl">
          PRIMARY + STANDBY RDS · JAVA · DBMS
        </text>
      </svg>
    )
  }

  if (index === 4) {
    return (
      <svg
        viewBox="0 0 360 116"
        className="journey-schematic-svg"
        aria-hidden="true"
      >
        <rect
          x="24"
          y="22"
          width="96"
          height="58"
          rx="8"
          fill="rgba(237,191,119,0.12)"
          stroke="rgba(237,191,119,0.6)"
        />
        <rect
          x="132"
          y="22"
          width="96"
          height="58"
          rx="8"
          fill="rgba(188,205,212,0.1)"
          stroke="rgba(188,205,212,0.42)"
        />
        <rect
          x="240"
          y="22"
          width="96"
          height="58"
          rx="8"
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.28)"
        />
        <text x="72" y="46" textAnchor="middle" className="j-svg-lbl-hi">
          CIVICRESOLVE
        </text>
        <text x="72" y="63" textAnchor="middle" className="j-svg-lbl">
          83.80% ACC
        </text>
        <text x="180" y="46" textAnchor="middle" className="j-svg-lbl-hi">
          MORTGAGE AI
        </text>
        <text x="180" y="63" textAnchor="middle" className="j-svg-lbl">
          0.9438 AUC
        </text>
        <text x="288" y="46" textAnchor="middle" className="j-svg-lbl-hi">
          ASL STUDIO
        </text>
        <text x="288" y="63" textAnchor="middle" className="j-svg-lbl">
          21-PT HAND
        </text>
        <text x="180" y="102" textAnchor="middle" className="j-svg-lbl">
          GEN AI NASSCOM · ADOBE FINALIST · ORACLE AGENTIC AI
        </text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 360 116"
      className="journey-schematic-svg"
      aria-hidden="true"
    >
      <circle
        cx="180"
        cy="54"
        r="34"
        fill="rgba(237,191,119,0.12)"
        stroke="#edbf77"
        strokeWidth="1.5"
      />
      <line
        x1="64"
        y1="30"
        x2="152"
        y2="46"
        stroke="rgba(237,191,119,0.5)"
        strokeWidth="1.2"
      />
      <line
        x1="64"
        y1="80"
        x2="152"
        y2="62"
        stroke="rgba(188,205,212,0.45)"
        strokeWidth="1.2"
      />
      <line
        x1="296"
        y1="30"
        x2="208"
        y2="46"
        stroke="rgba(237,191,119,0.5)"
        strokeWidth="1.2"
      />
      <line
        x1="296"
        y1="80"
        x2="208"
        y2="62"
        stroke="rgba(188,205,212,0.45)"
        strokeWidth="1.2"
      />
      <text x="64" y="24" textAnchor="middle" className="j-svg-lbl">
        KAFKA
      </text>
      <text x="64" y="96" textAnchor="middle" className="j-svg-lbl">
        KUBERNETES
      </text>
      <text x="296" y="24" textAnchor="middle" className="j-svg-lbl">
        LLMS &amp; RAG
      </text>
      <text x="296" y="96" textAnchor="middle" className="j-svg-lbl">
        CLOUD INFRA
      </text>
      <text x="180" y="51" textAnchor="middle" className="j-svg-lbl-hi">
        AI / ML
      </text>
      <text x="180" y="65" textAnchor="middle" className="j-svg-lbl">
        SYSTEMS
      </text>
    </svg>
  )
}

export default function EngineeringJourney({
  onOpenStudy,
}: {
  onOpenStudy: (slug: string, opener?: HTMLElement | null) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const timelineRef = useRef<HTMLOListElement>(null)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const calm = useCalmMode()

  const activeChapter = useMemo(() => chapters[activeIndex], [activeIndex])

  useEffect(() => {
    const timeline = timelineRef.current
    if (!timeline) return

    if (calm) {
      setScrollProgress(1)
      return
    }

    let raf = 0

    const measure = () => {
      raf = 0
      const rect = timeline.getBoundingClientRect()
      const anchorY = window.innerHeight * 0.44
      const span = Math.max(rect.height, 1)
      const ratio = Math.min(1, Math.max(0.08, (anchorY - rect.top) / span))
      setScrollProgress(ratio)

      let closest = 0
      let closestDist = Number.POSITIVE_INFINITY
      itemRefs.current.forEach((node, idx) => {
        if (!node) return
        const r = node.getBoundingClientRect()
        const center = r.top + r.height * 0.42
        const dist = Math.abs(center - anchorY)
        if (dist < closestDist) {
          closestDist = dist
          closest = idx
        }
      })

      if (rect.top < window.innerHeight * 0.85 && rect.bottom > 120) {
        setActiveIndex((prev) => (prev === closest ? prev : closest))
      }
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [calm])

  const selectChapter = (idx: number) => {
    const clamped = Math.max(0, Math.min(chapters.length - 1, idx))
    setActiveIndex(clamped)
    setScrollProgress((clamped + 1) / chapters.length)
  }

  return (
    <section
      ref={sectionRef}
      className="about-section journey-experience"
      id="about"
      aria-labelledby="about-title"
      tabIndex={-1}
    >
      <div className="wrap journey-spread">
        <div className="profile-lead journey-sticky-stage">
          <p className="overline">06 // CHRONOLOGICAL TRAJECTORY</p>
          <h2 className="display-title" id="about-title">
            Engineering <br />
            journey<span>.</span>
          </h2>

          <figure className="dossier-plate">
            <img
              src="/gaurav-portrait.webp"
              alt="Gaurav Ojha portrait"
              width={463}
              height={317}
              loading="eager"
              decoding="async"
            />
            <figcaption>
              <strong>Gaurav Ojha</strong>
              <span>B.Tech CSE · Lovely Professional University</span>
            </figcaption>
          </figure>

          <p className="journey-bio">
            B.Tech CSE (8.47 CGPA) · ML systems, backend services, and cloud infrastructure.
          </p>

          <div
            className="journey-stage-card"
            aria-live="polite"
            aria-label="Active journey stage"
          >
            <div className="journey-stage-head">
              <span className="journey-stage-counter">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(chapters.length).padStart(2, '0')}
              </span>
              <span className="journey-stage-period">
                {activeChapter.period}
              </span>
            </div>
            <strong className="journey-stage-title">
              {activeChapter.title}
            </strong>
            <ChapterSchematic index={activeIndex} />
            <p className="journey-stage-caption">{activeChapter.diagramTag}</p>
            <div className="journey-stage-controls">
              <button
                type="button"
                className="journey-step-btn"
                aria-label="Previous journey chapter"
                disabled={activeIndex === 0}
                onClick={() => selectChapter(activeIndex - 1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <div
                className="journey-step-dots"
                role="tablist"
                aria-label="Select journey chapter"
              >
                {chapters.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={activeIndex === idx}
                    aria-label={ch.title}
                    className="journey-dot"
                    data-active={activeIndex === idx}
                    onClick={() => selectChapter(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="journey-step-btn"
                aria-label="Next journey chapter"
                disabled={activeIndex === chapters.length - 1}
                onClick={() => selectChapter(activeIndex + 1)}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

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

          <div className="profile-jumps">
            <a href="#achievements">Milestones</a>
            <a href="#certifications">Credentials</a>
          </div>
        </div>

        <div className="journey-track-wrap">
          <div className="journey-rail" aria-hidden="true">
            <span
              className="journey-rail-fill"
              style={{
                transform: `scaleY(${scrollProgress.toFixed(3)})`,
              }}
            />
          </div>
          <ol className="journey-line" ref={timelineRef}>
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeIndex
              return (
                <li
                  key={chapter.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el
                  }}
                  className="journey-chapter"
                  data-active={isActive ? 'true' : 'false'}
                  data-reveal
                >
                  <span className="journey-node" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="journey-chapter-card">
                    <div className="journey-chapter-top">
                      <time>{chapter.period}</time>
                      <span className="journey-phase-idx">
                        PHASE {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="journey-chapter-trigger"
                      aria-pressed={isActive}
                      onClick={() => selectChapter(idx)}
                    >
                      <span className="journey-chapter-title">
                        {chapter.title}
                      </span>
                    </button>
                    <small className="journey-chapter-sub">
                      {chapter.subtitle}
                    </small>
                    <ul
                      className="journey-facts"
                      aria-label={chapter.title + ' highlights'}
                    >
                      {chapter.facts.map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                    <Disclosure
                      label="Chapter notes"
                      variant="dark"
                      className="journey-note-disclosure"
                    >
                      <p className="journey-chapter-summary">{chapter.summary}</p>
                    </Disclosure>
                    <div className="journey-chapter-links">
                      {chapter.links.map((item) =>
                        item.caseSlug ? (
                          <a
                            key={item.label}
                            href={item.href}
                            className="journey-doc-link"
                            onClick={(e) => {
                              e.preventDefault()
                              onOpenStudy(item.caseSlug!, e.currentTarget)
                            }}
                          >
                            {item.label}{' '}
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        ) : (
                          <a
                            key={item.label}
                            href={item.href}
                            target={item.external ? '_blank' : undefined}
                            rel={item.external ? 'noreferrer' : undefined}
                            className="journey-doc-link"
                          >
                            {item.label}{' '}
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        ),
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
