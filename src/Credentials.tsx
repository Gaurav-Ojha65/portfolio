import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react'

const certificates = [
  {
    name: 'Agentic AI Certified Foundations Associate',
    issuer: 'Oracle University',
    date: '13 September 2026',
    file: 'oracle-agentic-ai.pdf',
  },
  {
    name: 'DevOps to Cloud Engineer',
    issuer: 'CipherSchools',
    date: 'August 2026',
    file: 'cipher-devops.pdf',
    verify:
      'https://cipherschools.com/certificate/preview?id=6a79e5d6b520d6e01cee2d21',
  },
  {
    name: 'Database Management System · Part 1',
    issuer: 'Infosys Springboard',
    date: '20 July 2026',
    file: 'dbms-infosys.pdf',
    portal: 'https://verify.onwingspan.com/',
  },
  {
    name: 'Programming in Java',
    issuer: 'iamNeo / Lovely Professional University',
    date: '21 May 2026',
    file: 'java-neocolab.pdf',
    verify:
      'https://lpucolab438.examly.io/certificate/U2FsdGVkX188cpJ4lLFD5s7AsqbyaRRQIJL7DrVuEOA%3D',
  },
  {
    name: 'Gen AI NASSCOM',
    issuer: 'SFJ Skill Development Program',
    date: '27 February 2026',
    file: 'genai-nasscom.png',
  },
  {
    name: 'Programming Using C++',
    issuer: 'Infosys Springboard',
    date: '22 August 2025',
    file: 'cpp-infosys.pdf',
    portal: 'https://verify.onwingspan.com/',
  },
  {
    name: 'Cloud Fundamentals',
    issuer: 'Coding Tantra',
    date: '20 March 2025',
    file: 'cloud-fundamentals.png',
  },
  {
    name: 'C Programming',
    issuer: 'Coding Tantra',
    date: '24 January 2025',
    file: 'c-programming.png',
  },
  {
    name: 'Interview Skills',
    issuer: 'Coding Tantra',
    date: '17 October 2024',
    file: 'interview-skills.png',
  },
]
type Credential = (typeof certificates)[number]
const CertificateMat = lazy(() => import('./CertificateMat'))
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
const preview = (c: Credential) =>
  '/certs/previews/' + c.file.split('.')[0] + '.webp'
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
export default function Credentials() {
  const [index, setIndex] = useState(0),
    [open, setOpen] = useState(false)
  const selected = certificates[index]
  return (
    <section
      id="certifications"
      className="credentials-section"
      tabIndex={-1}
      aria-labelledby="certs-title"
    >
      <div className="wrap">
        <div className="section-line" data-reveal>
          <div>
            <p className="overline">08 // VERIFIED DOCUMENTS</p>
            <h2 className="display-title" id="certs-title">
              Credentials<span>.</span>
            </h2>
          </div>
          <p>Certificates from my coursework and training.</p>
        </div>
        <div className="credentials-spread">
          <figure className="featured-credential">
            <button
              className="document-mat"
              onClick={() => setOpen(true)}
              aria-label={'Enlarge ' + selected.name + ' certificate'}
            >
              <Suspense fallback={null}>
                <CertificateMat
                  key={selected.file}
                  src={preview(selected)}
                  alt={selected.name + ' certificate awarded to Gaurav Ojha'}
                />
              </Suspense>
              <span>
                <Maximize2 size={15} /> Enlarge
              </span>
            </button>
            <figcaption>
              <div aria-live="polite">
                <h3>{selected.name}</h3>
                <p>
                  {selected.issuer} · {selected.date}
                </p>
              </div>
              <DocumentLinks doc={selected} />
            </figcaption>
          </figure>
          <div
            className="credential-choices"
            role="group"
            aria-label="Certificate collection"
          >
            {certificates.map((c, i) => (
              <button
                key={c.file}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <span className="cert-row-title">
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  {c.name}
                </span>
                <small>{c.issuer}</small>
              </button>
            ))}
          </div>
          <div className="credential-mobile">
            <label htmlFor="certificate-choice">Choose certificate</label>
            <div>
              <select
                id="certificate-choice"
                value={index}
                onChange={(e) => setIndex(+e.target.value)}
              >
                {certificates.map((c, i) => (
                  <option key={c.file} value={i}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
            <button
              aria-label="Previous certificate"
              onClick={() =>
                setIndex(
                  (index + certificates.length - 1) % certificates.length,
                )
              }
            >
              <ChevronLeft size={18} />
            </button>
            <button
              aria-label="Next certificate"
              onClick={() => setIndex((index + 1) % certificates.length)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <p className="privacy-caption">
          Public copies preserve the awards and omit personal identifiers.
        </p>
      </div>
      {open && <Viewer doc={selected} close={() => setOpen(false)} />}
    </section>
  )
}
