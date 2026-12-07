import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Navigation,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react'
import { Disclosure } from './Disclosure'
import {
  getWalkthroughByProjectId,
  projectWalkthroughs,
  shareableExplorationUrl,
  type ExplorationStep,
} from './intelligence/projectIntelligence'

export function IntelligenceDock({
  projectId,
  stepIndex,
  onSelectProject,
  onStepChange,
  onNavigateStep,
  onReset,
  onExit,
}: {
  projectId: string
  stepIndex: number
  onSelectProject: (id: string) => void
  onStepChange: (nextIndex: number) => void
  onNavigateStep: (step: ExplorationStep) => void
  onReset: () => void
  onExit: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [copyFallback, setCopyFallback] = useState(false)
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 640px)').matches
      : false,
  )

  const walkthrough = getWalkthroughByProjectId(projectId)
  if (!walkthrough) return null
  const clampedIdx = Math.max(
    0,
    Math.min(walkthrough.steps.length - 1, stepIndex),
  )
  const step = walkthrough.steps[clampedIdx]

  const copyShareUrl = async () => {
    const url = shareableExplorationUrl(walkthrough.projectId, clampedIdx)
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setCopyFallback(false)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
      setCopyFallback(true)
      window.setTimeout(() => setCopyFallback(false), 4000)
    }
  }

  return (
    <aside
      className={'intelligence-dock' + (collapsed ? ' is-collapsed' : '')}
      aria-label={`Guided project exploration: ${walkthrough.title}`}
    >
      <div className="wrap intel-dock-shell">
        <div className="intel-dock-top">
          <div className="intel-dock-brand">
            <Compass size={14} aria-hidden="true" />
            <span className="intel-brand-label">Follow the Intelligence</span>
            <label htmlFor="intel-project-select" className="sr-only">
              Switch explored project
            </label>
            <select
              id="intel-project-select"
              value={walkthrough.projectId}
              onChange={(e) => onSelectProject(e.target.value)}
            >
              {projectWalkthroughs.map((wt) => (
                <option key={wt.projectId} value={wt.projectId}>
                  {wt.title}
                </option>
              ))}
            </select>
            <span className="intel-progress-count" aria-live="polite">
              Step {clampedIdx + 1} / {walkthrough.steps.length}
            </span>
          </div>

          <div
            className="intel-step-rail"
            role="group"
            aria-label={`${walkthrough.title} exploration steps`}
          >
            {walkthrough.steps.map((item, idx) => {
              const code = String(idx + 1).padStart(2, '0')
              return (
                <button
                  key={item.id}
                  type="button"
                  className="intel-rail-pill"
                  title={item.title}
                  aria-pressed={idx === clampedIdx}
                  onClick={() => {
                    onStepChange(idx)
                    onNavigateStep(item)
                  }}
                >
                  <span className="intel-rail-idx">{code}</span>
                  <span className="sr-only"> — {item.title}</span>
                </button>
              )
            })}
          </div>

          <div className="intel-dock-actions">
            {collapsed && (
              <>
                <button
                  type="button"
                  className="intel-icon-btn"
                  disabled={clampedIdx === 0}
                  onClick={() => onStepChange(clampedIdx - 1)}
                  aria-label="Previous exploration step"
                >
                  <ChevronLeft size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="intel-icon-btn"
                  disabled={clampedIdx >= walkthrough.steps.length - 1}
                  onClick={() => onStepChange(clampedIdx + 1)}
                  aria-label="Next exploration step"
                >
                  <ChevronRight size={13} aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              className="intel-icon-btn"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <ChevronUp size={13} aria-hidden="true" />
              ) : (
                <ChevronDown size={13} aria-hidden="true" />
              )}
              <span>{collapsed ? 'Expand' : 'Hide'}</span>
              <span className="sr-only"> exploration panel</span>
            </button>
            <button
              type="button"
              className="intel-icon-btn"
              onClick={copyShareUrl}
            >
              {copied ? (
                <Check size={13} aria-hidden="true" />
              ) : (
                <Share2 size={13} aria-hidden="true" />
              )}
              <span>
                {copied ? 'Copied' : copyFallback ? 'Copy bar URL' : 'Share path'}
              </span>
            </button>
            <button
              type="button"
              className="intel-icon-btn"
              onClick={onReset}
              title="Reset guided exploration context to Step 1"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              className="intel-icon-btn is-close"
              onClick={onExit}
              aria-label="Exit guided exploration"
            >
              <X size={13} aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="intel-dock-body">
            <div className="intel-step-info">
              <div className="intel-step-head">
                <span className="intel-stage-tag">{step.stageTag}</span>
                <strong className="intel-step-title">{step.title}</strong>
              </div>
              <Disclosure
                label="Stage notes"
                variant="inline"
                className="intel-notes-disclosure"
              >
                <p>{step.summary}</p>
                <span className="intel-sim-note">{step.simulationNote}</span>
              </Disclosure>
            </div>

            <div className="intel-step-controls">
              <div className="intel-nav-pair">
                <button
                  type="button"
                  className="intel-step-btn"
                  disabled={clampedIdx === 0}
                  onClick={() => onStepChange(clampedIdx - 1)}
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  className="intel-step-btn"
                  disabled={clampedIdx >= walkthrough.steps.length - 1}
                  onClick={() => onStepChange(clampedIdx + 1)}
                >
                  <span>Next</span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                className="intel-jump-btn"
                onClick={() => onNavigateStep(step)}
              >
                <Navigation size={13} aria-hidden="true" />
                <span>
                  {step.sectionId === 'case-study'
                    ? 'Open case study'
                    : 'Go to stage'}
                </span>
              </button>

              <a
                href={step.evidenceUrl}
                target="_blank"
                rel="noreferrer"
                className="intel-evidence-btn"
              >
                <span>{step.evidenceLabel}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
