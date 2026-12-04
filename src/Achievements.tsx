import { ArrowUpRight } from 'lucide-react'
import { resumeUrl } from './Navigation'
import { legacy } from './data/projects'

type MilestoneEntry = {
  kind: string
  metric: string
  title: string
  date: string
  issuer: string
  evidenceType: string
  note: string
  source: string
  link: string
  variant: 'marquee' | 'standing' | 'ledger' | 'fieldnote'
}

const milestones: MilestoneEntry[] = [
  {
    kind: 'HACKATHON · FEATURED',
    metric: 'Finalist',
    title: 'Adobe University Hackathon finalist',
    date: 'August 2026',
    issuer: 'Adobe University Hackathon',
    evidenceType: 'Verified résumé record · awaiting event photo',
    note: 'Reached the finalist stage of the Adobe University Hackathon competing on applied product and engineering problem solving.',
    source: resumeUrl,
    link: 'Read résumé',
    variant: 'marquee',
  },
  {
    kind: 'COMPETITION',
    metric: 'Top 5',
    title: 'Top 5 coding contest performer',
    date: 'June 2026',
    issuer: 'CipherSchools Tech Synergy',
    evidenceType: 'Verified résumé record',
    note: 'Named among five top performers in the CipherSchools Tech Synergy coding contest.',
    source: resumeUrl,
    link: 'Read résumé',
    variant: 'standing',
  },
  {
    kind: 'ALGORITHMS',
    metric: '250+ Solved',
    title: '250+ DSA problems solved',
    date: 'September 2026',
    issuer: 'Algorithmic practice',
    evidenceType: 'Verified résumé record',
    note: 'Sustained problem solving across data structures and algorithmic patterns recorded in my résumé.',
    source: resumeUrl,
    link: 'Read résumé',
    variant: 'standing',
  },
  {
    kind: 'ACADEMIC',
    metric: '8.47 CGPA',
    title: '8.47 CGPA at LPU',
    date: 'B.Tech · in progress',
    issuer: 'Lovely Professional University',
    evidenceType: 'Academic record in résumé',
    note: 'Computer Science and Engineering undergraduate standing across systems, databases, and machine learning coursework.',
    source: resumeUrl,
    link: 'Read academic record',
    variant: 'ledger',
  },
  {
    kind: 'COMMUNITY',
    metric: 'CyberSmart',
    title: 'WNS Care Foundation volunteer instructor',
    date: 'Community teaching',
    issuer: 'WNS Care Foundation · CyberSmart',
    evidenceType: 'Verified public archive record',
    note: 'Taught school students about digital safety and online privacy through the WNS CyberSmart initiative.',
    source: legacy + '#L897-L898',
    link: 'Original portfolio account',
    variant: 'fieldnote',
  },
]

export default function Achievements() {
  return (
    <section
      className="milestones-section museum-proof-section"
      id="achievements"
      aria-labelledby="achievements-title"
      tabIndex={-1}
    >
      <div className="wrap milestone-spread">
        <div className="profile-lead milestone-lead">
          <p className="overline">07 // DOCUMENTARY PROOF WALL</p>
          <h2 className="display-title" id="achievements-title">
            Milestones<span>.</span>
          </h2>
          <p>
            Competitions, algorithmic problem solving, academic standing, and
            community teaching backed by linked source documents.
          </p>
          <div className="milestone-summary-strip">
            <span>05 Verified entries · Zero synthetic media</span>
            <span>
              Event &amp; hackathon photos pending owner capture — only real
              documents are linked below.
            </span>
          </div>
        </div>
        <div className="milestone-grid milestone-proof-wall">
          {milestones.map((m, i) => (
            <article
              key={m.title}
              className={`milestone-card milestone-card--${m.variant}`}
              data-reveal
            >
              <div className="milestone-card-top">
                <span className="milestone-meta">
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <em>{m.kind}</em>
                  <span className="milestone-date">{m.date}</span>
                </span>
                <span className="milestone-badge">{m.metric}</span>
              </div>
              <div className="milestone-body">
                <h3 className="milestone-title">{m.title}</h3>
                <p className="milestone-issuer">{m.issuer}</p>
                <p className="milestone-note">{m.note}</p>
              </div>
              <div className="milestone-foot">
                <span className="milestone-evidence">{m.evidenceType}</span>
                <a
                  className="milestone-source"
                  href={m.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {m.link} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
