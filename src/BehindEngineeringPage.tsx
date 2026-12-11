import { useEffect, useState } from 'react'
import './below-fold'
import { ArrowLeft, ArrowUpRight, Check, Download, Share2 } from 'lucide-react'
import { Disclosure } from './Disclosure'
import { resumeUrl } from './Navigation'
import {
  behindEngineeringMeta,
  buildBehindEngineeringJsonLd,
  buildHomeJsonLd,
  GITHUB_URL,
  homePageMeta,
  PRODUCTION_ORIGIN,
} from './data/site'
import { PORTFOLIO_BENCHMARKS } from './data/benchmarks'
import { projects } from './data/projects'

function resolveClientOrigin(): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : ''
  if (
    host === 'gaurav-ojha-engineering-preview.berrymink1.chatgpt.site' ||
    host.endsWith('.netlify.app')
  ) {
    return window.location.origin
  }
  const canonical = document
    .querySelector<HTMLLinkElement>('link[rel="canonical"]')
    ?.getAttribute('href')
  if (canonical) {
    try {
      return new URL(canonical).origin
    } catch {
      // Fallback below
    }
  }
  return PRODUCTION_ORIGIN
}

function upsertHeadMeta(
  selector: string,
  attr: 'name' | 'property',
  key: string,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function syncHead(
  meta: ReturnType<typeof behindEngineeringMeta>,
  jsonLd: Record<string, unknown>,
) {
  document.title = meta.title
  upsertHeadMeta('meta[name="description"]', 'name', 'description', meta.description)
  upsertHeadMeta('meta[property="og:type"]', 'property', 'og:type', meta.ogType)
  upsertHeadMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl)
  upsertHeadMeta('meta[property="og:title"]', 'property', 'og:title', meta.title)
  upsertHeadMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    meta.description,
  )
  upsertHeadMeta('meta[property="og:image"]', 'property', 'og:image', meta.ogImageUrl)
  upsertHeadMeta(
    'meta[property="og:image:alt"]',
    'property',
    'og:image:alt',
    meta.ogImageAlt,
  )
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = meta.canonicalUrl
  const ldEl = document.getElementById('structured-data')
  if (ldEl) ldEl.textContent = JSON.stringify(jsonLd)
}

export default function BehindEngineeringPage({
  onReturn,
  onNavigateVault,
}: {
  onReturn: () => void
  onNavigateVault: () => void
}) {
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'fallback'>(
    'idle',
  )

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const origin = resolveClientOrigin()
    syncHead(behindEngineeringMeta(origin), buildBehindEngineeringJsonLd(origin))
    return () => {
      syncHead(homePageMeta(origin), buildHomeJsonLd(origin, projects))
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onReturn()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onReturn])

  const shareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareState('copied')
      window.setTimeout(() => setShareState('idle'), 2400)
    } catch {
      setShareState('fallback')
      window.setTimeout(() => setShareState('idle'), 4000)
    }
  }

  return (
    <main className="case-page behind-page">
      <div className="case-topbar">
        <div className="wrap case-topbar-inner">
          <div className="case-topbar-left">
            <button
              type="button"
              className="case-back-btn"
              onClick={onReturn}
              aria-label="Return to portfolio"
            >
              <ArrowLeft size={15} aria-hidden="true" /> Return to portfolio
            </button>
            <span className="case-breadcrumb">
              LIVING INTELLIGENCE · BEHIND THE ENGINEERING
            </span>
          </div>

          <div className="case-topbar-actions">
            <button
              type="button"
              className="case-share-btn"
              onClick={shareUrl}
            >
              {shareState === 'copied' ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Share2 size={14} aria-hidden="true" />
              )}
              <span>
                {shareState === 'copied'
                  ? 'URL copied'
                  : shareState === 'fallback'
                    ? 'Copy URL from bar'
                    : 'Share URL'}
              </span>
            </button>
            <a
              className="case-ext-pill"
              href={GITHUB_URL + '/portfolio'}
              target="_blank"
              rel="noreferrer"
            >
              GitHub repo <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="case-ext-pill"
              onClick={onNavigateVault}
            >
              Evidence Vault ↓
            </button>
            <a className="case-ext-pill is-primary" href={resumeUrl} download>
              Résumé <Download size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <header className="case-hero-band" id="be-overview">
        <div className="wrap">
          <div className="case-hero-copy">
            <p className="case-eyebrow">PORTFOLIO ARCHITECTURE // CASE STUDY</p>
            <h1>Behind the Engineering.</h1>
            <p className="case-summary">
              How The Living Intelligence System unites React 19, TypeScript,
              Vite static pre-rendering, WebGL2 relief shaders, Three.js PBR
              geometry, deterministic scientific labs, and Playwright/Axe CI checks.
            </p>
          </div>
          <div className="case-kpi-grid">
            <div className="case-kpi-card">
              <b>{PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.medianMs.toLocaleString('en-US')} ms</b>
              <span>Median cold mobile LCP (5 runs, V4)</span>
            </div>
            <div className="case-kpi-card">
              <b>{PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.cls} CLS</b>
              <span>Zero Three.js fetched at y=0</span>
            </div>
            <div className="case-kpi-card">
              <b>{PORTFOLIO_BENCHMARKS.accessibility.axeViolations} Auto</b>
              <span>axe-core automated WCAG checks</span>
            </div>
            <div className="case-kpi-card">
              <b>{PORTFOLIO_BENCHMARKS.accessibility.enginesVerified.length} Engines</b>
              <span>Chromium, Firefox &amp; WebKit tested</span>
            </div>
          </div>
        </div>
      </header>

      <div className="case-content-band">
        <div className="wrap case-content-grid">
          <aside className="case-toc-sticky" aria-label="Case study contents">
            <div className="case-toc-links">
              <span className="case-sec-num">CONTENTS</span>
              <a href="#be-app">01 · Application architecture</a>
              <a href="#be-rendering">02 · Rendering pipeline</a>
              <a href="#be-performance">03 · Performance engineering</a>
              <a href="#be-evolution">04 · Development evolution</a>
              <a href="#be-decisions">05 · Engineering decisions</a>
              <a href="#be-verification">06 · Verification &amp; checks</a>
              <a href="#be-transparency">07 · Development transparency</a>
            </div>
            <div className="case-scope-box">
              <span>PROVENANCE SCOPE</span>
              <p>
                Every comparison image, commit citation, and timing measurement on
                this page reflects recorded git history and local Playwright runs.
              </p>
            </div>
          </aside>

          <div className="case-narrative">
            <section id="be-app" className="case-block">
              <span className="case-sec-num">01 // ARCHITECTURE</span>
              <h2>Application Architecture</h2>
              <p>
                Isolated route metadata, lazy WebGL boundaries, and zero-store context sync:
              </p>
              <figure className="behind-diagram-card">
                <svg
                  viewBox="0 0 680 148"
                  className="behind-arch-svg"
                  role="img"
                  aria-label="Portfolio application architecture from minimal CSS/HTML entry shell to IntersectionObserver WebGL gates and shared math kernels"
                >
                  <rect x="8" y="22" width="144" height="104" rx="10" fill="#121d28" stroke="#edbf77" strokeWidth="1.2" />
                  <text x="80" y="54" textAnchor="middle" fill="#f5ce8d" fontSize="10" fontFamily="monospace">CRITICAL SHELL</text>
                  <text x="80" y="76" textAnchor="middle" fill="#f4f2ec" fontSize="13" fontWeight="600">Hero + Nav</text>
                  <text x="80" y="96" textAnchor="middle" fill="#9eb2bf" fontSize="10">{PORTFOLIO_BENCHMARKS.criticalCssSplit.afterRawKb} kB CSS</text>
                  <text x="80" y="112" textAnchor="middle" fill="#9eb2bf" fontSize="10">y = 0 instant paint</text>

                  <path d="M 154 74 H 188" stroke="#edbf77" strokeWidth="1.5" strokeDasharray="4 3" />
                  <rect x="190" y="22" width="146" height="104" rx="10" fill="#121d28" stroke="rgba(124,197,224,0.65)" strokeWidth="1.2" />
                  <text x="263" y="54" textAnchor="middle" fill="#7cc5e0" fontSize="10" fontFamily="monospace">LAZY &amp; IO GATES</text>
                  <text x="263" y="76" textAnchor="middle" fill="#f4f2ec" fontSize="13" fontWeight="600">lazySafe + IO</text>
                  <text x="263" y="96" textAnchor="middle" fill="#9eb2bf" fontSize="10">Three.js deferred</text>
                  <text x="263" y="112" textAnchor="middle" fill="#9eb2bf" fontSize="10">unload abort safe</text>

                  <path d="M 338 74 H 372" stroke="#7cc5e0" strokeWidth="1.5" strokeDasharray="4 3" />
                  <rect x="374" y="22" width="142" height="104" rx="10" fill="#121d28" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
                  <text x="445" y="54" textAnchor="middle" fill="#edbf77" fontSize="10" fontFamily="monospace">SHARED KERNELS</text>
                  <text x="445" y="76" textAnchor="middle" fill="#f4f2ec" fontSize="13" fontWeight="600">labMath + Graph</text>
                  <text x="445" y="96" textAnchor="middle" fill="#9eb2bf" fontSize="10">Unit tested</text>
                  <text x="445" y="112" textAnchor="middle" fill="#9eb2bf" fontSize="10">URL state sync</text>

                  <path d="M 518 74 H 546" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeDasharray="4 3" />
                  <rect x="548" y="22" width="124" height="104" rx="10" fill="#121d28" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
                  <text x="610" y="54" textAnchor="middle" fill="#7cc5e0" fontSize="10" fontFamily="monospace">BUILD EMITTER</text>
                  <text x="610" y="76" textAnchor="middle" fill="#f4f2ec" fontSize="13" fontWeight="600">8 Static URLs</text>
                  <text x="610" y="96" textAnchor="middle" fill="#9eb2bf" fontSize="10">JSON-LD + OG</text>
                  <text x="610" y="112" textAnchor="middle" fill="#9eb2bf" fontSize="10">Sitemap + SEO</text>
                </svg>
                <figcaption>
                  Runtime pipeline separating initial critical CSS ({PORTFOLIO_BENCHMARKS.criticalCssSplit.afterGzipKb} kB gzip) from lazy below-the-fold chunks, Three.js viewport gates, shared math helpers, and static route generation.
                </figcaption>
              </figure>
              <Disclosure
                label="Architecture module details"
                variant="light"
              >
                <p>
                  This portfolio pairs a React 19 + TypeScript single-page application
                  with a custom Vite 7 static HTML emitter (<code>vite.config.ts</code>)
                  generating isolated meta tags, canonical links, Open Graph previews,
                  sitemap URLs, and JSON-LD graphs for <code>/</code>, all six{' '}
                  <code>/projects/&lt;slug&gt;</code> routes, and{' '}
                  <code>/behind-the-engineering</code>.
                </p>
                <p>
                  Shared intelligence modules (<code>projectIntelligence.ts</code>,{' '}
                  <code>knowledgeGraph.ts</code>, and <code>evidenceVault.ts</code>)
                  synchronize project walkthroughs, URL deep links, knowledge graph
                  relationships, and Evidence Vault queries without imposing opaque
                  global stores or hijacking passive scrolling.
                </p>
              </Disclosure>
            </section>

            <section id="be-rendering" className="case-block">
              <span className="case-sec-num">02 // RENDERING PIPELINE</span>
              <h2>Rendering &amp; Fallback Architecture</h2>
              <ul className="behind-list">
                <li>
                  <strong>Hero Luminance Relief (<code>portraitRelief.ts</code>):</strong>{' '}
                  Converts <code>/gaurav-portrait.webp</code> into a WebGL2 vertex
                  luminance contour mesh, falling back deterministically to 2D
                  Canvas scanline depth extrusion when WebGL is disabled or lost (
                  <code>webglcontextlost</code>).
                </li>
                <li>
                  <strong>Computational Core (<code>coreSceneWebGL.ts</code>):</strong>{' '}
                  Procedural <code>Three.js</code> studio lightbox environment (
                  <code>PMREMGenerator</code>), beveled brushed-titanium billet trays,
                  anisotropic procedural normal/roughness <code>DataTexture</code> maps,
                  instanced fastener batches ({PORTFOLIO_BENCHMARKS.coreTelemetry.note}),
                  raycast module picking, waveguide request pulse tracing, and Canvas 2D
                  fallback (<code>coreSceneFallback2D.ts</code>).
                </li>
                <li>
                  <strong>Scientific Instruments (<code>labSceneWebGL.ts</code>,{' '}
                  <code>ClassifierInstrument.tsx</code>, <code>NeuralExperiment.tsx</code>):</strong>{' '}
                  Combines WebGL glass resource chambers and miniature Dual-AZ server
                  islands with a <code>96×96</code> live k-NN Voronoi surface and a
                  real <code>3→4→1</code> sigmoid forward-pass graph.
                </li>
              </ul>
            </section>

            <section id="be-performance" className="case-block">
              <span className="case-sec-num">03 // PERFORMANCE</span>
              <h2>Performance Engineering</h2>
              <p>
                To keep initial mobile loading below budget while shipping
                interactive WebGL scenes below the fold:
              </p>
              <ul className="behind-list">
                <li>
                  <strong>Deferred below-the-fold mount (<code>App.tsx</code>):</strong>{' '}
                  At initial homepage load, only Navigation and Hero mount eagerly;
                  downstream sections and lazy chunks wait past initial paint and
                  unlock immediately on hash, scroll, pointer, or exploration query.
                </li>
                <li>
                  <strong>Strict Three.js viewport gating:</strong> <code>StackScene3D</code>{' '}
                  and <code>SpatialFigure</code> gate dynamic <code>import()</code> behind{' '}
                  <code>IntersectionObserver</code> (<code>rootMargin: &apos;650px 0px&apos;</code>),
                  keeping the <code>{PORTFOLIO_BENCHMARKS.threeChunkLabel}</code>{' '}
                  Three.js vendor chunk unfetched at <code>y = 0</code> (
                  <code>threeFetchedAtY0: false</code>) while splitting below-the-fold
                  styles down so critical entry CSS stays at{' '}
                  <code>{PORTFOLIO_BENCHMARKS.criticalCssSplit.afterRawKb} kB</code>{' '}
                  ({PORTFOLIO_BENCHMARKS.criticalCssSplit.afterGzipKb} kB gzip vs{' '}
                  {PORTFOLIO_BENCHMARKS.criticalCssSplit.beforeRawKb} kB earlier).
                </li>
                <li>
                  <strong>Loop suspension &amp; disposal:</strong> WebGL, Canvas, and
                  scroll RAF loops pause when offscreen or under Focus mode /{' '}
                  <code>prefers-reduced-motion</code> and invoke geometry/material/renderer{' '}
                  <code>dispose()</code> on cleanup.
                </li>
              </ul>
              <figure className="behind-bench-chart" aria-label="Measured cold mobile LCP comparison across historical and release milestones">
                <div className="behind-bench-row">
                  <span>V3 baseline ({PORTFOLIO_BENCHMARKS.historicalV3Baseline.commit}, historical)</span>
                  <div className="behind-bench-track">
                    <i style={{ width: `${Math.round((PORTFOLIO_BENCHMARKS.historicalV3Baseline.medianMs / 2500) * 100)}%` }} />
                  </div>
                  <b>{PORTFOLIO_BENCHMARKS.historicalV3Baseline.medianMs} ms</b>
                </div>
                <div className="behind-bench-row">
                  <span>V4 release median ({PORTFOLIO_BENCHMARKS.criticalCssSplit.afterRawKb} kB CSS split)</span>
                  <div className="behind-bench-track is-amber">
                    <i style={{ width: `${Math.round((PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.medianMs / 2500) * 100)}%` }} />
                  </div>
                  <b>{PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.medianMs} ms</b>
                </div>
                <div className="behind-bench-row">
                  <span>Hard mobile budget ceiling</span>
                  <div className="behind-bench-track is-budget">
                    <i style={{ width: '100%' }} />
                  </div>
                  <b>2,500 ms</b>
                </div>
                <figcaption>
                  Scaled against the 2,500 ms mobile LCP budget under 390×844 viewport, 4× CPU slowdown, and 1.6 Mbps network throttling.
                </figcaption>
              </figure>
            </section>

            <section id="be-evolution" className="case-block">
              <span className="case-sec-num">04 // GIT EVOLUTION</span>
              <h2>Authentic Development Evolution</h2>
              <p>
                Before-and-after screenshots curated from committed repository
                baselines show genuine incremental evolution:
              </p>
              <div className="behind-evolution-grid">
                <figure className="behind-compare-card">
                  <div className="behind-pair">
                    <div>
                      <span>Before · Wireframe baseline</span>
                      <img
                        src="/evolution/core-before.png"
                        alt="Earlier wireframe 4-layer stack before Three.js PBR upgrade"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <span>After · Brushed titanium PBR Core</span>
                      <img
                        src="/evolution/core-after.png"
                        alt="Upgraded Three.js brushed-titanium Computational Core hardware machine"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <figcaption>
                    Computational Core upgrade from wireframe slabs to studio-lit
                    beveled titanium trays, copper interconnects, and waveguide tracing.
                  </figcaption>
                </figure>

                <figure className="behind-compare-card">
                  <div className="behind-pair">
                    <div>
                      <span>Before · Isometric grey blocks</span>
                      <img
                        src="/evolution/lab-before.png"
                        alt="Earlier isometric resource stacks inside Banker experiment"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <span>After · Glass chambers &amp; companion</span>
                      <img
                        src="/evolution/lab-after.png"
                        alt="Upgraded glass resource chambers, machined plinth and analytical companion"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <figcaption>
                    Banker’s safety visualizer transformed into enclosed resource
                    vaults paired with Need vs Work fit readouts and Challenges.
                  </figcaption>
                </figure>

                <figure className="behind-compare-card">
                  <div className="behind-pair">
                    <div>
                      <span>Before · Baseline architecture cards</span>
                      <img
                        src="/evolution/arch-before.png"
                        alt="Earlier flat architecture workflow card layout"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <span>After · C4 overview, trace &amp; decisions</span>
                      <img
                        src="/evolution/arch-after.png"
                        alt="Upgraded C4 System Studies with overview, trace badges and component contracts"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <figcaption>
                    Architecture Inspector extended with C4 boundaries, dynamic edge
                    labels, container IO/failure contracts, and decision disclosures.
                  </figcaption>
                </figure>
              </div>
            </section>

            <section id="be-decisions" className="case-block">
              <span className="case-sec-num">05 // TRADE-OFFS &amp; FIXES</span>
              <h2>Engineering Decisions &amp; Resolved Defects</h2>
              <ul className="behind-list">
                <li>
                  <strong>Credentials stack z-index fix:</strong> Pinned card exit
                  transforms previously kept higher stacking indices than incoming
                  active cards, causing semi-transparent overlap across cards. Fixed
                  depth z-ordering + matte backing for crisp legibility.
                </li>
                <li>
                  <strong>Engineering DNA node separation:</strong> Expanded spherical
                  front-plane collision resolution from 9 to 16 orthogonal separation
                  passes so dense technology clusters (like <code>Java</code> and{' '}
                  <code>Python</code>) stay non-overlapping.
                </li>
                <li>
                  <strong>Zero scroll hijacking:</strong> Guided exploration updates
                  context and URLs immediately and only scrolls when explicitly triggered
                  via <em>Go to stage</em>.
                </li>
                <li>
                  <strong>Preview SEO &amp; PDF caching:</strong> Preview environments
                  emit <code>Allow: /</code> alongside <code>X-Robots-Tag: noindex, nofollow</code>{' '}
                  so crawlers can read exclusion rules, and unversioned{' '}
                  <code>/assets/Gaurav.pdf</code> revalidates every hour.
                </li>
              </ul>
            </section>

            <section id="be-verification" className="case-block">
              <span className="case-sec-num">06 // VERIFICATION</span>
              <h2>Dated Verification &amp; Accessibility Boundary</h2>
              <p>
                Executed against local production builds (<code>npm run build</code>) on{' '}
                <code>{PORTFOLIO_BENCHMARKS.version}</code> ({PORTFOLIO_BENCHMARKS.measuredDate}):
              </p>
              <div className="behind-table-wrap">
                <table className="behind-table">
                  <thead>
                    <tr>
                      <th>Verification track</th>
                      <th>Conditions &amp; source</th>
                      <th>Observed result</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Playwright &amp; Math Unit Suite</td>
                      <td>Desktop + mobile UI, <code>tests/unit-math.mjs</code>, SEO, 404</td>
                      <td>All automated regression checks passed; 0 runtime errors</td>
                    </tr>
                    <tr>
                      <td>Automated Accessibility</td>
                      <td><code>@axe-core/playwright</code> + Playwright keyboard checks</td>
                      <td>{PORTFOLIO_BENCHMARKS.accessibility.axeViolations} automated scan violations across tested routes</td>
                    </tr>
                    <tr>
                      <td>V4 Cold Mobile LCP / CLS</td>
                      <td>
                        {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.conditions.viewport},{' '}
                        {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.conditions.cpuThrottle},{' '}
                        {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.conditions.network} ({PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.conditions.cache})
                      </td>
                      <td>
                        Samples [{PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.samplesMs.join(', ')}] ms;
                        median {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.medianMs.toLocaleString('en-US')} ms;
                        worst {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.worstMs.toLocaleString('en-US')} ms;{' '}
                        {PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.cls} CLS; Three.js off at y=0
                      </td>
                    </tr>
                    <tr>
                      <td>Historical V3 Baseline ({PORTFOLIO_BENCHMARKS.historicalV3Baseline.commit})</td>
                      <td><code>{PORTFOLIO_BENCHMARKS.historicalV3Baseline.branch}</code> · 3-run reference</td>
                      <td>
                        [{PORTFOLIO_BENCHMARKS.historicalV3Baseline.samplesMs.join(', ')}] ms;
                        median {PORTFOLIO_BENCHMARKS.historicalV3Baseline.medianMs.toLocaleString('en-US')} ms
                      </td>
                    </tr>
                    <tr>
                      <td>Cross-Browser &amp; Fallback</td>
                      <td>
                        {PORTFOLIO_BENCHMARKS.accessibility.enginesVerified.join(', ')} (
                        {PORTFOLIO_BENCHMARKS.accessibility.viewportMatrix}) + WebGL loss Canvas 2D
                      </td>
                      <td>0 horizontal overflow; WebGL &amp; Canvas 2D fallbacks verified</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="behind-note">
                <strong>Accessibility boundary:</strong> Zero automated{' '}
                <code>axe-core</code> violations verify machine-checkable contrast,
                heading hierarchy, landmark, and label rules only. Full manual
                screen-reader (NVDA/VoiceOver) and physical mobile device WCAG sign-off
                were not run in this automated environment.
              </p>
            </section>

            <section id="be-transparency" className="case-block">
              <span className="case-sec-num">07 // TRANSPARENCY</span>
              <h2>Development Transparency</h2>
              <p>
                This portfolio was developed by Gaurav Ojha using AI-assisted coding,
                architecture review, automated testing scaffolding, and iterative
                visual refinement tools. I do not claim that every line of code,
                shader, or layout was authored purely by hand without assistance.
              </p>
              <p>
                Every underlying project repository, certificate, model metric, and
                commit hash referenced across the site originates from real
                verified project builds and academic documentation.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
