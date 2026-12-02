import { Plus } from 'lucide-react'
import { resumeUrl } from './Navigation'
import { legacy } from './data/projects'

const milestones = [
  {
    title: '8.47 CGPA at LPU',
    date: 'B.Tech · in progress',
    note: 'Computer Science and Engineering, Lovely Professional University.',
    source: resumeUrl,
    link: 'Read academic record',
  },
  {
    title: '250+ DSA problems solved',
    date: 'September 2026',
    note: 'Across programming platforms, as recorded in my résumé.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
    title: 'Adobe University Hackathon finalist',
    date: 'August 2026',
    note: 'Reached the finalist stage of the Adobe University Hackathon, as recorded in my résumé.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
    title: 'Top 5 coding contest performer',
    date: 'June 2026',
    note: 'Named among five top performers in the CipherSchools Tech Synergy coding contest.',
    source: resumeUrl,
    link: 'Read résumé',
  },
  {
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
        <div className="profile-lead" data-reveal>
          <h2 className="display-title" id="achievements-title">
            Milestones<span>.</span>
          </h2>
          <p>Problem solving, competitions and community teaching.</p>
        </div>
        <div className="milestone-list">
          {milestones.map((m) => (
            <details key={m.title} data-reveal>
              <summary>
                <span>{m.date}</span>
                <strong>{m.title}</strong>
                <Plus size={17} aria-hidden="true" />
              </summary>
              <div>
                <p>{m.note}</p>
                <a href={m.source} target="_blank" rel="noreferrer">
                  {m.link}
                </a>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
