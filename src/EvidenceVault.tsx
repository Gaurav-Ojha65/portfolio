import { useMemo, useState } from 'react'
import { ArrowUpRight, FileSearch, ShieldCheck } from 'lucide-react'
import { Disclosure } from './Disclosure'
import {
  evidenceCategories,
  evidenceItems,
  metricProofs,
  type EvidenceCategory,
} from './intelligence/evidenceVault'

export default function EvidenceVault({
  onOpenStudy,
  onOpenBehindEngineering,
}: {
  onOpenStudy?: (slug: string, opener?: HTMLElement | null) => void
  onOpenBehindEngineering?: (opener?: HTMLElement | null) => void
}) {
  const [category, setCategory] = useState<EvidenceCategory>('All')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(false)

  const normalized = search.trim().toLowerCase()
  const filtered = useMemo(() => {
    return evidenceItems.filter((item) => {
      if (category !== 'All' && item.category !== category) return false
      if (!normalized) return true
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.subject.toLowerCase().includes(normalized) ||
        item.provenance.toLowerCase().includes(normalized) ||
        item.summary.toLowerCase().includes(normalized)
      )
    })
  }, [category, normalized])

  const shownItems =
    expanded || normalized.length > 0 || category !== 'All'
      ? filtered
      : filtered.slice(0, 6)

  return (
    <section
      id="evidence-vault"
      className="vault-section"
      aria-labelledby="vault-title"
      tabIndex={-1}
    >
      <div className="wrap">
        <div className="section-line" data-reveal>
          <div>
            <p className="overline">07B // VERIFICATION ARCHIVE</p>
            <h2 className="display-title" id="vault-title">
              Evidence Vault<span>.</span>
            </h2>
          </div>
          <p>
            Search verified commits, evaluations, certificates and source code.
          </p>
        </div>

        <div className="vault-metric-bridges" aria-label="Verified claim-to-source links">
          {metricProofs.map((proof) => (
            <div key={proof.metric} className="vault-metric-card">
              <span className="vault-metric-proj">{proof.projectTitle}</span>
              <strong>{proof.metric}</strong>
              {proof.routePath && onOpenBehindEngineering ? (
                <a
                  href={proof.href}
                  className="vault-source-link"
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenBehindEngineering(e.currentTarget)
                  }}
                >
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{proof.sourceLabel}</span>
                </a>
              ) : (
                <a
                  href={proof.href}
                  target="_blank"
                  rel="noreferrer"
                  className="vault-source-link"
                >
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{proof.sourceLabel}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="vault-toolbar">
          <div
            className="vault-category-pills"
            role="group"
            aria-label="Filter evidence by category"
          >
            {evidenceCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="vault-search-box">
            <span className="sr-only">Search Evidence Vault</span>
            <FileSearch size={14} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search commits, metrics, certs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        <div className="vault-grid">
          {shownItems.map((item) => (
            <article key={item.id} className="vault-item-card">
              <div className="vault-item-meta">
                <span className="vault-cat-badge">{item.category}</span>
                <span className="vault-subject">{item.subject}</span>
              </div>
              <h3>{item.title}</h3>
              <div className="vault-item-actions">
                {item.routePath && onOpenBehindEngineering ? (
                  <a
                    href={item.href}
                    className="vault-open-link"
                    onClick={(e) => {
                      e.preventDefault()
                      onOpenBehindEngineering(e.currentTarget)
                    }}
                  >
                    Open engineering case study
                  </a>
                ) : (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="vault-open-link"
                  >
                    Inspect primary source <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                )}
                {item.caseSlug && onOpenStudy && (
                  <button
                    type="button"
                    className="vault-study-link"
                    onClick={(e) => onOpenStudy(item.caseSlug!, e.currentTarget)}
                  >
                    Case study
                  </button>
                )}
              </div>
              <Disclosure
                label="Provenance &amp; details"
                variant="dark"
                className="vault-item-disclosure"
              >
                <p>{item.summary}</p>
                <span className="vault-provenance">{item.provenance}</span>
              </Disclosure>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="vault-empty">
            No matching receipts for “{search}”. Clear the query or switch
            categories above.
          </p>
        )}

        <div className="vault-footer-controls">
          {category === 'All' && !normalized && filtered.length > 6 && (
            <button
              type="button"
              className="vault-toggle-btn"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded
                ? 'Collapse to top 6 receipts'
                : `Show all ${filtered.length} verified receipts`}
            </button>
          )}
          {onOpenBehindEngineering && (
            <a
              href="/behind-the-engineering"
              className="vault-report-cta"
              onClick={(e) => {
                e.preventDefault()
                onOpenBehindEngineering(e.currentTarget)
              }}
            >
              Read Behind the Engineering: How this site works{' '}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
