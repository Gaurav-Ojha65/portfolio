import { ArrowUpRight } from 'lucide-react'
import { resumeUrl } from './Navigation'
import { legacy } from './data/projects'

const milestones = [
  {
    kind: 'ACADEMIC',
    metric: '8.47 CGPA',
    title: '8.47 CGPA at LPU',
    date: 'B.Tech · in progress',
    note: 'Computer Science and Engineering, Lovely Professional University.',
    source: resumeUrl,
    link: 'Read academic record',
  },
  {
    kind: 'ALGORITHMS',
    metric: '250+ Solved',
    title: '250+ DSA problems solved',
    date: 'September 2026',
    note: 'Across programming platforms, as recorded in my résumé.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
    kind: 'HACKATHON',
    metric: 'Finalist',
    title: 'Adobe University Hackathon finalist',
    date: 'August 2026',
    note: 'Reached the finalist stage of the Adobe University Hackathon, as recorded in my résumé.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
    kind: 'COMPETITION',
    metric: 'Top 5',
    title: 'Top 5 coding contest performer',
    date: 'June 2026',
    note: 'Named among five top performers in the CipherSchools Tech Synergy coding contest.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
    kind: 'COMMUNITY',
    metric: 'CyberSmart',
    title: 'WNS Care Foundation volunteer instructor',
    date: 'Community teaching',
    note: 'Taught students about digital safety and online privacy through the WNS CyberSmart initiative.',
    source: legacy + '#L897-L898',
    link: 'Original portfolio account',
  },
]

export default function Achievements() {
  return (
    <section
      className="milestones-section"
      id="achievements"
      aria-labelledby="achievements-title"
      tabIndex={-1}
    >
      <div className="wrap milestone-spread">
        <div className="profile-lead milestone-lead">
          <p className="overline">07 // RECEIPTS &amp; PROOF</p>
          <h2 className="display-title" id="achievements-title">
            Milestones<span>.</span>
          </h2>
          <p>Problem solving, competitions, academic standing and community teaching.</p>
          <div className="milestone-summary-strip" aria-hidden="true">
            <span>05 Verified entries</span>
            <span>Academic · Algorithms · National · Community</span>
          </div>
        </div>
        <div className="milestone-grid">
          {milestones.map((m, i) => (
            <article
              key={m.title}
              className={
                'milestone-card' + (i === 0 ? ' milestone-card--lead' : '')
              }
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
              <h3 className="milestone-title">{m.title}</h3>
              <p className="milestone-note">{m.note}</p>
              <a
                className="milestone-source"
                href={m.source}
                target="_blank"
                rel="noreferrer"
              >
                {m.link} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
