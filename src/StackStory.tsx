import { useEffect, useRef, useState } from 'react'

type StackLayer = {
  code: string
  tag: string
  title: string
  summary: string
  metrics: readonly string[]
  tools: readonly string[]
}

const layers: readonly StackLayer[] = [
  {
    code: '01',
    tag: 'LAYER 01 · INTELLIGENCE & VISION',
    title: 'The models.',
    summary:
      'Predictive pipelines, fairness auditing and real time landmark inference backed by held out evaluation splits.',
    metrics: ['0.9438 ROC AUC', '83.80% NLP Acc', '21 XYZ Landmarks'],
    tools: [
      'PyTorch',
      'MediaPipe',
      'XGBoost',
      'LightGBM',
      'scikit-learn',
      'SHAP',
      'Fairlearn',
    ],
  },
  {
    code: '02',
    tag: 'LAYER 02 · SERVICES & CONTRACTS',
    title: 'The engine.',
    summary:
      'Spring Boot and FastAPI services with version checked updates, BCrypt security and WebSocket inference streams.',
    metrics: ['HTTP 409 Locking', 'FastAPI Bridge', 'JWT Auth'],
    tools: [
      'Spring Boot',
      'FastAPI',
      'Node.js',
      'Express.js',
      'REST APIs',
      'WebSockets',
    ],
  },
  {
    code: '03',
    tag: 'LAYER 03 · DATA & PERSISTENCE',
    title: 'The memory.',
    summary:
      'Transactional case histories, Flyway schema migrations and Monte Carlo stress testing across 10,000 scenarios.',
    metrics: ['12,726 Val Splits', 'Flyway Schema', '10k Risk Trials'],
    tools: ['PostgreSQL', 'MySQL', 'SQLite', 'Supabase', 'Flyway', 'Pandas'],
  },
  {
    code: '04',
    tag: 'LAYER 04 · CLOUD & INFRASTRUCTURE',
    title: 'The bedrock.',
    summary:
      'Two zone AWS networking provisioned in Terraform, configured via Ansible over a public bastion and isolated behind an ALB.',
    metrics: ['2-AZ VPC', 'Terraform IaC', 'Private RDS'],
    tools: [
      'AWS',
      'Terraform',
      'Ansible',
      'Docker',
      'Nginx',
      'GitHub Actions',
    ],
  },
]

const marqueeItems = [
  'ML MODELS',
  'FASTAPI',
  'SPRING BOOT',
  'POSTGRESQL',
  'PYTORCH',
  'TERRAFORM',
  'ANSIBLE',
  'REACT',
  'AWS 2-AZ VPC',
  'DOCKER',
]

export default function StackStory() {
  const section = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = section.current
    if (!el) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = matchMedia('(max-width: 820px)')
    let visible = false
    let raf = 0

    const sync = () => {
      raf = 0
      if (!visible || reduced.matches || narrow.matches) return
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const ratio = Math.max(0, Math.min(1, -rect.top / total))
      setProgress(ratio)
      const next = Math.min(3, Math.floor(ratio * 3.999))
      setActive((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (!raf && visible && !reduced.matches && !narrow.matches) {
        raf = requestAnimationFrame(sync)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) schedule()
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [])

  const current = layers[active]
  const spread = 34 + progress * 24

  return (
    <section
      id="stack-story"
      ref={section}
      className="stack-story"
      aria-labelledby="stack-story-heading"
    >
      <div className="stack-pin">
        <div className="wrap stack-head">
          <div className="stack-kicker">
            <span>Architecture in four strata</span>
            <h2 id="stack-story-heading" className="stack-heading">
              End to end, without handoffs<span>.</span>
            </h2>
          </div>
          <div
            className="stack-selector"
            role="group"
            aria-label="Engineering stack layers"
          >
            {layers.map((layer, i) => (
              <button
                key={layer.code}
                type="button"
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                <span>{layer.code}</span>
                {layer.title.replace('.', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="wrap stack-grid">
          <div className="stack-copy" key={current.code}>
            <p className="stack-tag">{current.tag}</p>
            <h3>{current.title}</h3>
            <p className="stack-summary">{current.summary}</p>
            <div className="stack-metrics">
              {current.metrics.map((metric) => (
                <span key={metric}>{metric}</span>
              ))}
            </div>
            <ul className="stack-tools" aria-label="Layer technologies">
              {current.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>

          <div className="stack-stage" aria-hidden="true">
            <div className="slab-scene">
              {layers.map((layer, i) => {
                const offset = (i - 1.5) * spread
                const isActive = i === active
                return (
                  <button
                    key={layer.code}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setActive(i)}
                    className={'slab-plate' + (isActive ? ' is-active' : '')}
                    style={{
                      transform: `translate3d(0, ${offset.toFixed(1)}px, ${(isActive ? 28 : 0) - i * 8}px) rotateX(55deg) rotateZ(-26deg)`,
                      zIndex: layers.length - i + (isActive ? 10 : 0),
                    }}
                  >
                    <div className="slab-head">
                      <span>{layer.code} //</span>
                      <strong>{layer.title.replace('.', '')}</strong>
                    </div>
                    <div className="slab-schematic">
                      {i === 0 && (
                        <svg viewBox="0 0 180 64">
                          <path d="M8 52 C42 48, 60 18, 92 22 C122 26, 146 10, 172 14" />
                          <circle cx="38" cy="40" r="3" />
                          <circle cx="92" cy="22" r="4" />
                          <circle cx="144" cy="14" r="3" />
                        </svg>
                      )}
                      {i === 1 && (
                        <div className="slab-routes">
                          <span>POST /grievances</span>
                          <span>PUT /review · 409</span>
                          <span>WS /stream</span>
                        </div>
                      )}
                      {i === 2 && (
                        <div className="slab-bars">
                          <i style={{ width: '84%' }} />
                          <i style={{ width: '94%' }} />
                          <i style={{ width: '68%' }} />
                        </div>
                      )}
                      {i === 3 && (
                        <div className="slab-vpc">
                          <span>ALB</span>
                          <span>AZ-A</span>
                          <span>AZ-B</span>
                          <span>RDS</span>
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="stack-ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx}>
                {item}
                <i />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
