import { Suspense, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { lazySafe } from './lazySafe'
import { scrollToPosition } from './Navigation'

const certificates = [
  {
    name: 'Privacy and Security in Online Social Media',
    issuer: 'NPTEL · IIIT Hyderabad',
    date: 'Jul–Oct 2026 · Elite (77%)',
    file: 'nptel-privacy-security.pdf',
    relatedSkills: [],
  },
  {
    name: 'Agentic AI Certified Foundations Associate',
    issuer: 'Oracle University',
    date: '13 September 2026',
    file: 'oracle-agentic-ai.pdf',
    relatedSkills: ['Python', 'FastAPI', 'NLP'],
  },
  {
    name: 'DevOps to Cloud Engineer',
    issuer: 'CipherSchools',
    date: 'August 2026',
    file: 'cipher-devops.pdf',
    verify:
      'https://cipherschools.com/certificate/preview?id=6a79e5d6b520d6e01cee2d21',
    relatedSkills: ['AWS', 'Terraform', 'Ansible', 'Docker', 'Linux'],
  },
  {
    name: 'Database Management System · Part 1',
    issuer: 'Infosys Springboard',
    date: '20 July 2026',
    file: 'dbms-infosys.pdf',
    portal: 'https://verify.onwingspan.com/',
    relatedSkills: ['PostgreSQL', 'MySQL', 'SQL', 'Flyway'],
  },
  {
    name: 'Programming in Java',
    issuer: 'iamNeo / Lovely Professional University',
    date: '21 May 2026',
    file: 'java-neocolab.pdf',
    verify:
      'https://lpucolab438.examly.io/certificate/U2FsdGVkX188cpJ4lLFD5s7AsqbyaRRQIJL7DrVuEOA%3D',
    relatedSkills: ['Java', 'Spring Boot', 'Spring Security'],
  },
  {
    name: 'Gen AI NASSCOM',
    issuer: 'SFJ Skill Development Program',
    date: '27 February 2026',
    file: 'genai-nasscom.png',
    relatedSkills: ['NLP', 'Logistic Regression'],
  },
  {
    name: 'Programming Using C++',
    issuer: 'Infosys Springboard',
    date: '22 August 2025',
    file: 'cpp-infosys.pdf',
    portal: 'https://verify.onwingspan.com/',
    relatedSkills: ['Algorithms'],
  },
  {
    name: 'Cloud Fundamentals',
    issuer: 'Coding Tantra',
    date: '20 March 2025',
    file: 'cloud-fundamentals.png',
    relatedSkills: ['AWS', 'Computer Networks'],
  },
  {
    name: 'C Programming',
    issuer: 'Coding Tantra',
    date: '24 January 2025',
    file: 'c-programming.png',
    relatedSkills: ['Operating Systems', 'Algorithms'],
  },
  {
    name: 'Interview Skills',
    issuer: 'Coding Tantra',
    date: '17 October 2024',
    file: 'interview-skills.png',
    relatedSkills: ['Algorithms'],
  },
]

type Credential = (typeof certificates)[number]
const CertificateMat = lazySafe(() => import('./CertificateMat'))

const preview = (c: Credential) =>
  '/certs/previews/' + c.file.split('.')[0] + '.webp'

const pad = (n: number) => String(n).padStart(2, '0')

function DocumentLinks({ doc }: { doc: Credential }) {
  return (
    <div className="document-links">
      <a href={'/certs/' + doc.file} target="_blank" rel="noreferrer">
        Open document ({doc.file.split('.')[1].toUpperCase()})
      </a>
      {doc.verify && (
        <a href={doc.verify} target="_blank" rel="noreferrer">
          Verify with issuer
        </a>
      )}
      {doc.portal && (
        <a href={doc.portal} target="_blank" rel="noreferrer">
          Issuer verification portal
        </a>
      )}
    </div>
  )
}

function Viewer({ doc, close }: { doc: Credential; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!,
      opener = document.activeElement as HTMLElement | null,
      previous = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = previous
      opener?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="case-dialog credential-dialog"
      data-lenis-prevent=""
      aria-labelledby="document-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return
        const r = e.currentTarget.getBoundingClientRect()
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          close()
      }}
    >
      <div className="case-head">
        <span>Certificate viewer</span>
        <button
          className="icon-button"
          autoFocus
          onClick={close}
          aria-label="Close certificate"
        >
          <X size={20} />
        </button>
      </div>
      <div className="credential-sheet">
        <h2 id="document-title">{doc.name}</h2>
        <p>
          {doc.issuer} · {doc.date}
        </p>
        <img
          src={preview(doc)}
          alt={'Certificate awarded to Gaurav Ojha for ' + doc.name}
        />
        <DocumentLinks doc={doc} />
      </div>
    </dialog>
  )
}

export default function Credentials({
  onSkill,
}: {
  onSkill?: (skill: string) => void
} = {}) {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const fillRef = useRef<HTMLDivElement>(null)
  const entryRefs = useRef<(HTMLElement | null)[]>([])
  const scrollLockUntil = useRef(0)

  const [active, setActive] = useState(0)
  const [viewerDoc, setViewerDoc] = useState<Credential | null>(null)
  const [certsWarmed, setCertsWarmed] = useState(false)
  const [compactArchive, setCompactArchive] = useState(false)
  const [focusMode, setFocusMode] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.dataset.focusMode === 'true'
      : false,
  )
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? matchMedia('(max-width: 820px)').matches
      : false,
  )
  const [isReduced, setIsReduced] = useState(() =>
    typeof window !== 'undefined'
      ? matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )

  const isPinnedMode = !isMobile && !isReduced && !focusMode && !compactArchive
  const selected = certificates[active]

  useEffect(() => {
    const mobileMq = matchMedia('(max-width: 820px)')
    const motionMq = matchMedia('(prefers-reduced-motion: reduce)')
    const syncMedia = () => {
      setIsMobile(mobileMq.matches)
      setIsReduced(motionMq.matches)
    }
    const onFocusMode = (e: Event) => {
      setFocusMode(Boolean((e as CustomEvent<boolean>).detail))
    }
    syncMedia()
    mobileMq.addEventListener('change', syncMedia)
    motionMq.addEventListener('change', syncMedia)
    window.addEventListener('portfolio-focus-mode', onFocusMode)
    return () => {
      mobileMq.removeEventListener('change', syncMedia)
      motionMq.removeEventListener('change', syncMedia)
      window.removeEventListener('portfolio-focus-mode', onFocusMode)
    }
  }, [])

  // Warm off-viewport certificate thumbnails after initial load so full-page
  // captures and fast scrolling never expose unloaded obsidian frames.
  useEffect(() => {
    const startWarm = () => {
      certificates.slice(1).forEach((c) => {
        const img = new Image()
        img.decoding = 'async'
        img.src = preview(c)
      })
      setCertsWarmed(true)
    }
    if (document.readyState === 'complete') {
      startWarm()
      return
    }
    window.addEventListener('load', startWarm, { once: true })
    const fallback = window.setTimeout(startWarm, 900)
    return () => {
      window.removeEventListener('load', startWarm)
      window.clearTimeout(fallback)
    }
  }, [])

  // Desktop pinned scroll-driven 3D stacked certificate choreography
  useEffect(() => {
    if (!isPinnedMode) return
    const section = sectionRef.current
    if (!section) return

    let visibleInScreen = false
    let raf = 0

    const paintStack = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight)
      const progress = Math.max(0, Math.min(1, -rect.top / scrollSpan))
      const floatIdx = progress * (certificates.length - 1)

      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const delta = i - floatIdx

        if (delta < -1.15 || delta > 3.6) {
          card.style.opacity = '0'
          card.style.visibility = 'hidden'
          card.style.pointerEvents = 'none'
          return
        }

        card.style.visibility = 'visible'

        if (delta < 0) {
          const out = Math.min(1.05, -delta)
          const tx = -out * 380
          const ty = out * 10
          const rx = out * 1.2
          const ry = -out * 6.5
          const sc = 1 - out * 0.06
          const brightness = Math.max(0.72, 1 - out * 0.28)
          const op = out < 0.35 ? 1 : Math.max(0, 1 - (out - 0.35) * 2.2)
          card.style.transform = `perspective(1600px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) scale(${sc.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
          card.style.filter = brightness >= 0.995 ? 'none' : `brightness(${brightness.toFixed(3)})`
          card.style.opacity = op.toFixed(3)
          card.style.zIndex = String(Math.round(48 - out * 24))
          card.style.pointerEvents = out < 0.35 ? 'auto' : 'none'
        } else {
          const depth = Math.min(3.5, delta)
          const tx = depth * 18
          const ty = depth * 12
          const rx = -depth * 1.1
          const ry = -depth * 1.5
          const sc = 1 - depth * 0.048
          const brightness = depth <= 0.35 ? 1 : Math.max(0.32, 1 - depth * 0.24)
          const op = depth <= 2.3 ? 1 : Math.max(0, 1 - (depth - 2.3) * 0.85)
          card.style.transform = `perspective(1600px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) scale(${sc.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
          card.style.filter = brightness >= 0.995 ? 'none' : `brightness(${brightness.toFixed(3)})`
          card.style.opacity = op.toFixed(3)
          card.style.zIndex = String(Math.round(50 - depth * 10))
          card.style.pointerEvents = delta < 0.45 ? 'auto' : 'none'
        }
      })

      if (fillRef.current) {
        const barScale = Math.max(
          1 / certificates.length,
          (floatIdx + 1) / certificates.length,
        )
        fillRef.current.style.transform = `scaleX(${barScale.toFixed(4)})`
      }

      if (performance.now() > scrollLockUntil.current) {
        const nextIdx = Math.min(
          certificates.length - 1,
          Math.max(0, Math.round(floatIdx)),
        )
        setActive((prev) => (prev === nextIdx ? prev : nextIdx))
      }
    }

    const schedule = () => {
      if (!raf && visibleInScreen) raf = requestAnimationFrame(paintStack)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visibleInScreen = entries[0].isIntersecting
        if (visibleInScreen) schedule()
      },
      { rootMargin: '160px 0px' },
    )
    observer.observe(section)
    paintStack()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [isPinnedMode])

  // Natural vertical sequential reveal on mobile when motion is enabled
  useEffect(() => {
    if (isPinnedMode || isReduced || !('IntersectionObserver' in window)) {
      entryRefs.current.forEach((el) => el?.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08 },
    )
    entryRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [isPinnedMode, isReduced])

  const stepTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(certificates.length - 1, nextIdx))
    setActive(clamped)
    const section = sectionRef.current
    if (!section || !isPinnedMode) return
    const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight)
    const ratio = clamped / (certificates.length - 1)
    const sectionTop = section.getBoundingClientRect().top + window.scrollY
    scrollLockUntil.current = performance.now() + 900
    scrollToPosition(Math.round(sectionTop + ratio * scrollSpan))
  }

  const toggleCompactArchive = (nextCompact: boolean) => {
    setCompactArchive(nextCompact)
    requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
    })
  }

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className={
        'credentials-section' + (isPinnedMode ? ' is-pinned-certs' : '')
      }
      style={
        isPinnedMode
          ? { ['--cert-count' as string]: certificates.length }
          : undefined
      }
      tabIndex={-1}
      aria-labelledby="certs-title"
    >
      {isPinnedMode ? (
        <div className="credentials-pin">
          <div className="wrap certs-pin-shell">
            <div className="section-line certs-pin-head">
              <div>
                <p className="overline">08 // VERIFIED DOCUMENTS</p>
                <h2 className="display-title" id="certs-title">
                  Credentials<span>.</span>
                </h2>
              </div>
              <div className="certs-head-progress">
                <div className="certs-head-row">
                  <span className="cert-counter" aria-hidden="true">
                    <b>{pad(active + 1)}</b> / {pad(certificates.length)}
                  </span>
                  <button
                    type="button"
                    className="cert-view-toggle"
                    onClick={() => toggleCompactArchive(true)}
                  >
                    View all {certificates.length} grid
                  </button>
                </div>
                <div className="cert-progress-track" aria-hidden="true">
                  <div className="cert-progress-fill" ref={fillRef} />
                </div>
              </div>
            </div>

            <div className="certs-stage-grid">
              <div
                className="cert-deck"
                role="region"
                aria-label="Scroll-driven certificate exhibition"
              >
                {certificates.map((c, i) => {
                  const isActive = i === active
                  const nearActive = Math.abs(i - active) <= 2
                  return (
                    <div
                      key={c.file}
                      ref={(el) => {
                        cardRefs.current[i] = el
                      }}
                      className={
                        'cert-deck-card' + (isActive ? ' is-active' : '')
                      }
                      aria-hidden={!isActive || undefined}
                    >
                      {isActive ? (
                        <button
                          type="button"
                          className="cert-deck-frame"
                          onClick={() => setViewerDoc(c)}
                          aria-label={'Enlarge ' + c.name + ' certificate'}
                        >
                          {i === 0 ? (
                            <Suspense fallback={null}>
                              <CertificateMat
                                src={preview(c)}
                                alt={
                                  c.name +
                                  ' certificate awarded to Gaurav Ojha'
                                }
                              />
                            </Suspense>
                          ) : (
                            <img
                              src={preview(c)}
                              alt={
                                c.name + ' certificate awarded to Gaurav Ojha'
                              }
                              loading={certsWarmed || nearActive ? 'eager' : 'lazy'}
                              decoding={certsWarmed ? 'sync' : 'async'}
                              fetchPriority="low"
                            />
                          )}
                          <span className="cert-enlarge-chip">
                            <Maximize2 size={14} aria-hidden="true" /> Enlarge
                          </span>
                        </button>
                      ) : (
                        <div className="cert-deck-frame" aria-hidden="true">
                          {i === 0 ? (
                            <Suspense fallback={null}>
                              <CertificateMat src={preview(c)} alt="" />
                            </Suspense>
                          ) : (
                            <img
                              src={preview(c)}
                              alt=""
                              loading={certsWarmed || nearActive ? 'eager' : 'lazy'}
                              decoding={certsWarmed ? 'sync' : 'async'}
                              fetchPriority="low"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <aside className="cert-plaque">
                <div className="cert-plaque-top">
                  <span className="cert-plaque-index">
                    Certificate {pad(active + 1)} of {pad(certificates.length)}
                  </span>
                  <div
                    className="cert-step-controls"
                    role="group"
                    aria-label="Step through certificates"
                  >
                    <button
                      type="button"
                      className="icon-button cert-step-btn"
                      aria-label="Previous certificate"
                      disabled={active === 0}
                      onClick={() => stepTo(active - 1)}
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-button cert-step-btn"
                      aria-label="Next certificate"
                      disabled={active === certificates.length - 1}
                      onClick={() => stepTo(active + 1)}
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  className="cert-direct-strip"
                  role="group"
                  aria-label="Direct certificate jump index"
                >
                  {certificates.map((c, idx) => (
                    <button
                      key={c.file}
                      type="button"
                      className="cert-direct-pill"
                      aria-current={active === idx ? 'true' : undefined}
                      title={`${pad(idx + 1)}: ${c.name}`}
                      onClick={() => stepTo(idx)}
                    >
                      {pad(idx + 1)}
                    </button>
                  ))}
                </div>

                <div
                  className="cert-plaque-body"
                  key={selected.file}
                  aria-live="polite"
                >
                  <h3>{selected.name}</h3>
                  <p className="cert-issuer">
                    {selected.issuer} · {selected.date}
                  </p>
                  {selected.relatedSkills.length > 0 && (
                    <div
                      className="cert-skills-row"
                      role="group"
                      aria-label={`Skills connected to ${selected.name}`}
                    >
                      {selected.relatedSkills.map((sk) =>
                        onSkill ? (
                          <button
                            key={sk}
                            type="button"
                            className="cert-skill-chip"
                            onClick={() => onSkill(sk)}
                          >
                            {sk}
                          </button>
                        ) : (
                          <span key={sk} className="cert-skill-chip">
                            {sk}
                          </span>
                        ),
                      )}
                    </div>
                  )}
                  <div className="cert-plaque-actions">
                    <button
                      type="button"
                      className="cert-open-viewer"
                      onClick={() => setViewerDoc(selected)}
                    >
                      <Maximize2 size={14} aria-hidden="true" /> Inspect
                      fullscreen
                    </button>
                  </div>
                  <DocumentLinks doc={selected} />
                </div>

                <p className="privacy-caption">
                  Public redacted copies.
                </p>
              </aside>
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap">
          <div className="section-line">
            <div>
              <p className="overline">08 // VERIFIED DOCUMENTS</p>
              <h2 className="display-title" id="certs-title">
                Credentials<span>.</span>
              </h2>
            </div>
            <div className="certs-head-row">
              {compactArchive && !isMobile && !isReduced && !focusMode ? (
                <button
                  type="button"
                  className="cert-view-toggle"
                  onClick={() => toggleCompactArchive(false)}
                >
                  Return to pinned deck
                </button>
              ) : null}
            </div>
          </div>

          <div className="cert-sequence-list">
            {certificates.map((c, i) => (
              <article
                key={c.file}
                ref={(el) => {
                  entryRefs.current[i] = el
                }}
                className={
                  'cert-sequence-item' + (i === 0 ? ' is-visible' : '')
                }
              >
                <button
                  type="button"
                  className="document-mat"
                  onClick={() => setViewerDoc(c)}
                  aria-label={'Enlarge ' + c.name + ' certificate'}
                >
                  {i === 0 ? (
                    <Suspense fallback={null}>
                      <CertificateMat
                        src={preview(c)}
                        alt={c.name + ' certificate awarded to Gaurav Ojha'}
                      />
                    </Suspense>
                  ) : (
                    <img
                      src={preview(c)}
                      alt={c.name + ' certificate awarded to Gaurav Ojha'}
                      loading={certsWarmed ? 'eager' : 'lazy'}
                      decoding={certsWarmed ? 'sync' : 'async'}
                      fetchPriority="low"
                    />
                  )}
                  <span className="cert-enlarge-chip">
                    <Maximize2 size={15} aria-hidden="true" /> Enlarge
                  </span>
                </button>
                <div className="cert-sequence-meta">
                  <span className="cert-sequence-num">
                    {pad(i + 1)} / {pad(certificates.length)}
                  </span>
                  <h3>{c.name}</h3>
                  <p>
                    {c.issuer} · {c.date}
                  </p>
                  {c.relatedSkills.length > 0 && (
                    <div className="cert-skills-row is-compact">
                      {c.relatedSkills.map((sk) =>
                        onSkill ? (
                          <button
                            key={sk}
                            type="button"
                            className="cert-skill-chip"
                            onClick={() => onSkill(sk)}
                          >
                            {sk}
                          </button>
                        ) : (
                          <span key={sk} className="cert-skill-chip">
                            {sk}
                          </span>
                        ),
                      )}
                    </div>
                  )}
                  <DocumentLinks doc={c} />
                </div>
              </article>
            ))}
          </div>

          <p className="privacy-caption">
            Public redacted copies.
          </p>
        </div>
      )}

      {viewerDoc && (
        <Viewer doc={viewerDoc} close={() => setViewerDoc(null)} />
      )}
    </section>
  )
}
