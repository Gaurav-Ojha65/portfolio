import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  Activity,
  CheckCircle2,
  Crosshair,
  GitCommitHorizontal,
  HelpCircle,
  Layers,
  Network,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import SpatialFigure from './SpatialFigure'
import ClassifierInstrument from './ClassifierInstrument'
import NeuralExperiment from './NeuralExperiment'
import { useCalmMode } from './Navigation'
import type { LabProcessStation } from './lab/labSceneFallback2D'
import './lab.css'

export type ExperimentId = 'classifier' | 'routing' | 'banker' | 'network'
type Resources = [number, number, number]

const experiments: {
  id: ExperimentId
  label: string
  subtitle: string
  icon: typeof ShieldCheck
}[] = [
  {
    id: 'banker',
    label: 'Resource safety',
    subtitle: 'Banker’s algorithm',
    icon: Layers,
  },
  {
    id: 'classifier',
    label: 'ML classifier',
    subtitle: 'k-NN classification',
    icon: Crosshair,
  },
  {
    id: 'routing',
    label: 'Cloud routing',
    subtitle: 'Failover & load routing',
    icon: Server,
  },
  {
    id: 'network',
    label: 'Neural network',
    subtitle: 'Forward propagation',
    icon: Network,
  },
]

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}) {
  const id = useId()
  return (
    <div className="glab-slider">
      <label htmlFor={id}>
        {label}
        <span>
          {value}
          {suffix}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function Routing({
  active,
  challengeMode = false,
}: {
  active: boolean
  challengeMode?: boolean
}) {
  const calm = useCalmMode()
  const [rate, setRate] = useState(80)
  const [zoneCap, setZoneCap] = useState(60)
  const [zones, setZones] = useState<[boolean, boolean]>([true, true])

  const resetCloudChallenge = () => {
    setRate(100)
    setZoneCap(60)
    setZones([true, false])
  }

  useEffect(() => {
    if (challengeMode) resetCloudChallenge()
  }, [challengeMode])

  const onlineCount = zones.filter(Boolean).length
  const totalCapacity = onlineCount * zoneCap
  const handled = Math.min(rate, totalCapacity)
  const unserved = rate - handled
  const cloudChallengeSolved =
    challengeMode && unserved === 0 && onlineCount > 0
  const first = zones[0] ? Math.ceil(handled / Math.max(1, onlineCount)) : 0
  const traffic = [first, handled - first]
  const utilPct =
    totalCapacity > 0
      ? Math.min(100, Math.round((handled / totalCapacity) * 100))
      : 100

  function toggleZone(i: number) {
    setZones((current) =>
      i === 0 ? [!current[0], current[1]] : [current[0], !current[1]],
    )
  }

  const companionMsg =
    onlineCount === 0
      ? `Service unavailable: both AZ islands are offline with 0/s active capacity — all ${rate} req/s go unserved.`
      : onlineCount === 1
        ? `Single-AZ failover active: Zone ${zones[0] ? 'A' : 'B'} serves ${handled} req/s alone${unserved > 0 ? ` while ${unserved} req/s exceed its ${zoneCap} req/s ceiling` : ' within zone capacity'}.`
        : `Active-active load balancing routes ${traffic[0]} req/s to Zone A and ${traffic[1]} req/s to Zone B (${totalCapacity} req/s total pool).`

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">
              EXHIBIT 03 // MINIATURE CLOUD DATA CENTRE
            </span>
            <h3>Multi-zone routing</h3>
          </div>
          <span>Simplified capacity simulation</span>
        </div>

        <SpatialFigure
          units="requests"
          active={active}
          calm={calm}
          routingRate={rate}
          routingCap={zoneCap}
          unservedRate={unserved}
          columns={zones.map((online, i) => ({
            label: i === 0 ? 'Zone A' : 'Zone B',
            value: traffic[i],
            online,
          }))}
        />

        <div className="routing-util-wrap" aria-hidden="true">
          <div className="routing-util-meta">
            <span>Pool utilization · {utilPct}%</span>
            <span>
              {unserved > 0
                ? `${unserved} req/s unserved (saturated)`
                : `${Math.max(0, totalCapacity - handled)} req/s headroom remaining`}
            </span>
          </div>
          <div className="routing-util-bar">
            <i
              style={{
                width: `${utilPct}%`,
                background:
                  unserved > 0
                    ? '#f09474'
                    : utilPct > 85
                      ? '#edbf77'
                      : '#7cc5e0',
              }}
            />
          </div>
        </div>
        <div className="lab-sim-note">
          Simplified capacity simulation (not live AWS monitoring) · {zoneCap}{' '}
          req/s max per AZ · {totalCapacity} req/s cluster total
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Interactive capacity simulation modeling an Application Load Balancer
          distributing traffic across two Availability Zones.
        </p>

        {challengeMode && (
          <div className="lab-challenge-card" aria-live="polite">
            <div className="lab-challenge-top">
              <span className="lab-challenge-kicker">
                CHALLENGE 03 · RESTORE THE CLOUD
              </span>
              <span
                className={`lab-challenge-badge ${cloudChallengeSolved ? 'is-solved' : ''}`}
              >
                {cloudChallengeSolved
                  ? 'Solved · 0 unserved/s'
                  : `${unserved} req/s dropped`}
              </span>
            </div>
            <p className="lab-challenge-goal">
              Zone B is offline under 100 req/s ingress while Zone A holds 60
              req/s. Recover Zone B or expand healthy AZ capacity until unserved
              requests drop to 0 req/s.
            </p>
            <p className="lab-challenge-feedback">
              {cloudChallengeSolved
                ? `Verified: ${onlineCount} online AZ zone(s) provide ${totalCapacity} req/s capacity, serving all ${handled} req/s cleanly.`
                : `Remaining gap: ${onlineCount} active AZ zone(s) provide ${totalCapacity} req/s vs ${rate} req/s ingress (${unserved} req/s unserved).`}
            </p>
            <div className="lab-challenge-actions">
              <button
                type="button"
                className="lab-challenge-reset"
                onClick={resetCloudChallenge}
              >
                Reset challenge
              </button>
            </div>
          </div>
        )}

        <div
          className="lab-hero-status"
          data-tone={unserved > 0 ? 'warn' : 'amber'}
          role="status"
        >
          <div className="lab-hero-copy">
            <span>Requests served</span>
            <strong>
              {handled} req/s<small>{unserved} unserved / s</small>
            </strong>
          </div>
          <span
            className={`lab-status-pill ${unserved > 0 ? 'is-warn' : 'is-safe'}`}
          >
            {unserved > 0 ? (
              <ShieldAlert size={13} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={13} aria-hidden="true" />
            )}
            {onlineCount === 0
              ? 'Complete outage'
              : unserved > 0
                ? 'Shedding load'
                : `${onlineCount}/2 AZ healthy`}
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Server size={13} aria-hidden="true" />
              Routing
            </span>
            <span className="lab-kv-val">{companionMsg}</span>
            <span className="lab-kv-badge">Cap {totalCapacity}/s</span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Activity size={13} aria-hidden="true" />
              Next
            </span>
            <span className="lab-kv-val">
              {onlineCount === 0
                ? 'Restore Zone A or Zone B to resume routing through healthy server racks.'
                : unserved > 0
                  ? 'Restore the offline AZ or raise Zone capacity to eliminate unserved queue load.'
                  : 'Take Zone A or B offline or raise Incoming traffic to inspect failover & saturation.'}
            </span>
          </div>
        </div>

        <Slider
          label="Incoming traffic"
          value={rate}
          min={0}
          max={160}
          step={5}
          suffix=" req/s"
          onChange={setRate}
        />
        <Slider
          label="Zone capacity"
          value={zoneCap}
          min={40}
          max={100}
          step={10}
          suffix=" req/s"
          onChange={setZoneCap}
        />
        <fieldset className="glab-options">
          <legend>Zone availability</legend>
          <div>
            {zones.map((healthy, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={healthy}
                onClick={() => toggleZone(i)}
              >
                Zone {i === 0 ? 'A' : 'B'} · {healthy ? 'On' : 'Off'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setRate(80)
                setZoneCap(60)
                setZones([true, true])
              }}
            >
              Reset routing
            </button>
          </div>
        </fieldset>
      </div>
    </div>
  )
}

const initialAllocation: Resources[] = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2],
]
const maximum: Resources[] = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3],
]
const capacities: Resources[] = [
  [3, 3, 2],
  [0, 1, 0],
]

function safetyTrace(initial: Resources, allocMatrix: Resources[]) {
  const needMatrix = maximum.map((row, i) =>
    row.map((n, j) => n - allocMatrix[i][j]),
  )
  const work = [...initial]
  const sequence: number[] = []
  while (sequence.length < needMatrix.length) {
    const next = needMatrix.findIndex(
      (row, i) => !sequence.includes(i) && row.every((n, j) => n <= work[j]),
    )
    if (next === -1) break
    sequence.push(next)
    allocMatrix[next].forEach((value, j) => {
      work[j] += value
    })
  }
  return { sequence, needMatrix }
}

function Banker({
  active,
  challengeMode = false,
}: {
  active: boolean
  challengeMode?: boolean
}) {
  const calm = useCalmMode()
  const [preset, setPreset] = useState(0)
  const [customAvailable, setCustomAvailable] = useState<Resources>([3, 3, 2])
  const [isCustom, setIsCustom] = useState(false)
  const [alloc, setAlloc] = useState<Resources[]>(() =>
    initialAllocation.map((r) => [...r] as Resources),
  )
  const [guardMsg, setGuardMsg] = useState('')
  const [step, setStep] = useState(0)

  const resetBankerChallenge = () => {
    setIsCustom(true)
    setCustomAvailable([2, 1, 0])
    setAlloc(initialAllocation.map((r) => [...r] as Resources))
    setGuardMsg('')
    setStep(0)
  }

  useEffect(() => {
    if (challengeMode) resetBankerChallenge()
  }, [challengeMode])

  const activeAvailable = isCustom ? customAvailable : capacities[preset]
  const { sequence, needMatrix } = safetyTrace(activeAvailable, alloc)
  const done = sequence.slice(0, step)
  const work = activeAvailable.map(
    (n, j) => n + done.reduce((sum, i) => sum + alloc[i][j], 0),
  )
  const terminal = step === sequence.length
  const nextProc = !terminal ? sequence[step] : null
  const justReleasedProc = done.length ? done[done.length - 1] : null
  const bankerChallengeSolved =
    challengeMode && sequence.length === alloc.length && step === alloc.length

  const procStations: LabProcessStation[] = needMatrix.map((row, idx) => {
    const isDone = done.includes(idx)
    const isNext = nextProc === idx
    const fitsNow = !isDone && row.every((n, j) => n <= work[j])
    const state = isDone
      ? 'Finished'
      : isNext
        ? 'Next'
        : fitsNow
          ? 'Ready'
          : terminal
            ? 'Blocked'
            : 'Waiting'
    return {
      need: [row[0], row[1], row[2]],
      alloc: [alloc[idx][0], alloc[idx][1], alloc[idx][2]],
      state,
    }
  })

  const outcome = terminal
    ? step === alloc.length
      ? 'Safe sequence found'
      : 'No safe sequence'
    : `P${sequence[step]} can finish`

  const prevStepEffect =
    justReleasedProc !== null
      ? `P${justReleasedProc} completed Need (${needMatrix[justReleasedProc].join('·')}) and returned Allocated (${alloc[justReleasedProc].join('·')}) → pool now ${work.join('/')}.`
      : `Initial pool holds (${activeAvailable.join(' / ')}) with no releases executed yet.`

  const currentWhy =
    nextProc !== null
      ? `P${nextProc} remaining Need (${needMatrix[nextProc].join('·')}) fits inside Available Work (${work.join('·')}).`
      : step === alloc.length
        ? 'All 5 processes completed cleanly via an ordering free of circular deadlock.'
        : `Unsafe state: no remaining waiting process can satisfy its Need using Work (${work.join('·')}). Note: unsafe indicates safety cannot be guaranteed, not that deadlock has already occurred.`

  const nextLookahead =
    nextProc !== null
      ? `Running step releases P${nextProc}’s Allocated (${alloc[nextProc].join('·')}), expanding chambers to ${work.map((w, j) => w + alloc[nextProc][j]).join(' / ')}.`
      : 'Use Reset or adjust Initial availability (A, B, C) to test another resource schedule.'

  function updateAvail(idx: number, val: number) {
    const clamped = Math.max(0, Math.min(9, Math.round(val || 0)))
    setIsCustom(true)
    setStep(0)
    setGuardMsg('')
    setCustomAvailable((prev) => {
      const next = [...prev] as Resources
      next[idx] = clamped
      return next
    })
  }

  function updateAlloc(proc: number, res: number, val: number) {
    const maxAllowed = maximum[proc][res]
    if (val > maxAllowed || val < 0) {
      setGuardMsg(
        `P${proc} ${['A', 'B', 'C'][res]} allocation must stay between 0 and Max (${maxAllowed}).`,
      )
      return
    }
    setGuardMsg('')
    setStep(0)
    setAlloc((prev) =>
      prev.map((row, idx) =>
        idx === proc
          ? (row.map((v, rIdx) => (rIdx === res ? val : v)) as Resources)
          : row,
      ),
    )
  }

  const resetAll = (targetPreset = preset) => {
    setIsCustom(false)
    setPreset(targetPreset)
    setCustomAvailable([...capacities[targetPreset]] as Resources)
    setAlloc(initialAllocation.map((r) => [...r] as Resources))
    setGuardMsg('')
    setStep(0)
  }

  return (
    <div className="glab-split">
      <div className="glab-display">
        <div className="glab-viz-header">
          <div>
            <span className="lab-exhibit-tag">
              EXHIBIT 01 // RESOURCE ORCHESTRATION MACHINE
            </span>
            <h3>Banker’s algorithm</h3>
          </div>
          <span>3 resource chambers · Step {step}/{alloc.length}</span>
        </div>

        <SpatialFigure
          units="resources"
          active={active}
          stepKey={step}
          calm={calm}
          processes={procStations}
          activeProcIdx={nextProc}
          releasedProcIdx={justReleasedProc}
          columns={work.map((value, j) => ({
            label: ['A', 'B', 'C'][j],
            value,
            returned: justReleasedProc !== null ? alloc[justReleasedProc][j] : 0,
          }))}
        />

        {/* Connected 5-Process Controller Stations P0..P4 */}
        <div
          className="banker-process-strip"
          aria-label="Process readiness overview"
        >
          {procStations.map((st, idx) => (
            <div
              key={idx}
              className={`banker-proc-chip ${st.state === 'Next' ? 'is-next' : ''} ${st.state === 'Finished' ? 'is-done' : ''} ${st.state === 'Blocked' ? 'is-deadlocked' : ''}`}
            >
              <div className="banker-proc-head">
                <strong>P{idx}</strong>
                <span>{st.state}</span>
              </div>
              <small>Need {st.need.join('·')}</small>
              <small>Alloc {st.alloc.join('·')}</small>
            </div>
          ))}
        </div>

        {nextProc !== null ? (
          <div className="banker-fit-bar">
            <span>Check P{nextProc}:</span>
            {['A', 'B', 'C'].map((resLbl, j) => (
              <span key={resLbl} className="banker-fit-cell">
                {resLbl}: {needMatrix[nextProc][j]} ≤ {work[j]} ✓
              </span>
            ))}
            <span className="banker-fit-release">
              + returns ({alloc[nextProc].join('·')})
            </span>
          </div>
        ) : (
          terminal &&
          step < alloc.length &&
          (() => {
            const unfinished = needMatrix
              .map((row, idx) => ({
                idx,
                row,
                deficit: row.reduce(
                  (sum, n, j) => sum + Math.max(0, n - work[j]),
                  0,
                ),
              }))
              .filter((item) => !done.includes(item.idx))
              .sort((a, b) => a.deficit - b.deficit)[0]
            if (!unfinished) return null
            return (
              <div className="banker-fit-bar is-shortage">
                <span>Shortage check (P{unfinished.idx}):</span>
                {['A', 'B', 'C'].map((resLbl, j) => {
                  const needVal = unfinished.row[j]
                  const availVal = work[j]
                  const shortBy = Math.max(0, needVal - availVal)
                  return (
                    <span key={resLbl} className="banker-fit-cell">
                      {resLbl}: {needVal}{' '}
                      {shortBy > 0 ? `> ${availVal} (−${shortBy}) ✕` : `≤ ${availVal} ✓`}
                    </span>
                  )
                })}
              </div>
            )
          })()
        )}

        <details className="allocation-details">
          <summary>Inspect process allocations</summary>
          <table className="glab-table">
            <caption className="glab-sr">
              Process allocation, remaining need, and completion state. Triples
              list resource types A, B and C.
            </caption>
            <thead>
              <tr>
                <th scope="col">Process</th>
                <th scope="col">Allocated</th>
                <th scope="col">Need</th>
                <th scope="col">State</th>
              </tr>
            </thead>
            <tbody>
              {needMatrix.map((row, i) => (
                <tr
                  key={i}
                  data-ready={sequence[step] === i}
                  data-done={done.includes(i) || undefined}
                >
                  <th scope="row">P{i}</th>
                  <td>
                    <div className="banker-cell-edit">
                      {[0, 1, 2].map((rIdx) => (
                        <input
                          key={rIdx}
                          type="number"
                          min={0}
                          max={maximum[i][rIdx]}
                          aria-label={`P${i} allocated ${['A', 'B', 'C'][rIdx]}`}
                          value={alloc[i][rIdx]}
                          onChange={(e) =>
                            updateAlloc(i, rIdx, Number(e.target.value))
                          }
                        />
                      ))}
                    </div>
                  </td>
                  <td>{row.join(' · ')}</td>
                  <td>
                    {done.includes(i)
                      ? 'Finished'
                      : row.every((n, j) => n <= work[j])
                        ? 'Ready'
                        : 'Waiting'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {guardMsg && (
            <p className="banker-guard-msg" role="alert">
              {guardMsg}
            </p>
          )}
        </details>

        <div className="glab-sequence">
          <span>Safe sequence</span>
          <strong className="glab-sequence-pills">
            {done.length
              ? done.map((i, idx) => (
                  <span key={i} className="glab-seq-node">
                    {idx > 0 && (
                      <span className="glab-seq-arrow" aria-hidden="true">
                        {' → '}
                      </span>
                    )}
                    <span className="glab-seq-pill">P{i}</span>
                  </span>
                ))
              : '—'}
          </strong>
        </div>
      </div>

      <div className="glab-controls">
        <p>
          Step through Banker’s safety test: when a process’s remaining need fits
          available chambers, its allocated modules return in gold.
        </p>

        {challengeMode && (
          <div className="lab-challenge-card" aria-live="polite">
            <div className="lab-challenge-top">
              <span className="lab-challenge-kicker">
                CHALLENGE 01 · PREVENT AN UNSAFE ALLOCATION
              </span>
              <span
                className={`lab-challenge-badge ${bankerChallengeSolved ? 'is-solved' : ''}`}
              >
                {bankerChallengeSolved
                  ? 'Solved · 5/5 safe'
                  : sequence.length === alloc.length
                    ? `Step ${step}/5 to verify`
                    : 'Unsafe state'}
              </span>
            </div>
            <p className="lab-challenge-goal">
              Initial pool (2·1·0) leaves all 5 processes unable to guarantee a
              safe sequence (an unsafe state without necessarily being deadlocked
              yet). Adjust A/B/C chambers and complete all 5 safe steps.
            </p>
            <p className="lab-challenge-feedback">
              {bankerChallengeSolved
                ? `Safe sequence verified (${sequence.map((i) => 'P' + i).join(' -> ')}) — every remaining Need fits Work without entering an unsafe state.`
                : sequence.length === alloc.length
                  ? `Safe sequence exists for (${activeAvailable.join('·')}). Complete all steps (${step}/5 executed).`
                  : `Unsafe: no waiting process fits Need <= (${work.join('·')}). Compare P3 Need (0·1·1) or raise B/C resources.`}
            </p>
            <div className="lab-challenge-actions">
              {sequence.length === alloc.length && step < alloc.length && (
                <button
                  type="button"
                  className="lab-challenge-action"
                  onClick={() => setStep(alloc.length)}
                >
                  Run all 5 steps
                </button>
              )}
              <button
                type="button"
                className="lab-challenge-reset"
                onClick={resetBankerChallenge}
              >
                Reset challenge
              </button>
            </div>
          </div>
        )}

        <div
          className="lab-hero-status"
          data-tone={terminal && step < alloc.length ? 'warn' : 'amber'}
          role="status"
        >
          <div className="lab-hero-copy">
            <span>
              Current step · {step}/{alloc.length} · Available · {work.join(' / ')}
            </span>
            <strong>{outcome}</strong>
          </div>
          <span
            className={`lab-status-pill ${terminal && step < alloc.length ? 'is-warn' : 'is-safe'}`}
          >
            {terminal && step < alloc.length ? (
              <ShieldAlert size={13} aria-hidden="true" />
            ) : (
              <ShieldCheck size={13} aria-hidden="true" />
            )}
            {nextProc !== null
              ? 'Safe state'
              : terminal && step === alloc.length
                ? 'Verified safe'
                : 'Unsafe state'}
          </span>
        </div>

        <div className="lab-companion-card">
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <HelpCircle size={13} aria-hidden="true" />
              Why
            </span>
            <span className="lab-kv-val">{currentWhy}</span>
            <span className="lab-kv-badge">
              {nextProc !== null
                ? `(${needMatrix[nextProc].join(',')}) ≤ (${work.join(',')})`
                : terminal && step === alloc.length
                  ? '5 / 5 done'
                  : 'Blocked'}
            </span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <Layers size={13} aria-hidden="true" />
              Effect
            </span>
            <span className="lab-kv-val">{prevStepEffect}</span>
            <span
              className={`lab-kv-badge ${justReleasedProc !== null ? 'is-delta' : ''}`}
            >
              {justReleasedProc !== null
                ? `+${alloc[justReleasedProc].join(' / ')}`
                : 'Initial pool'}
            </span>
          </div>
          <div className="lab-kv-row">
            <span className="lab-kv-key">
              <GitCommitHorizontal size={13} aria-hidden="true" />
              Next
            </span>
            <span className="lab-kv-val">{nextLookahead}</span>
          </div>
        </div>

        <fieldset className="glab-options">
          <legend>Initial availability (A, B, C)</legend>
          <div>
            {capacities.map((values, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={!isCustom && preset === i}
                onClick={() => resetAll(i)}
              >
                {values.join(' · ')}
              </button>
            ))}
          </div>
          <div className="banker-custom-row">
            {['A', 'B', 'C'].map((lbl, rIdx) => (
              <label key={lbl} className="banker-avail-input">
                <span>{lbl}</span>
                <input
                  type="number"
                  min={0}
                  max={9}
                  aria-label={`Edit available ${lbl}`}
                  value={activeAvailable[rIdx]}
                  onChange={(e) => updateAvail(rIdx, Number(e.target.value))}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="glab-step">
          <button
            className="glab-primary"
            type="button"
            disabled={terminal}
            onClick={() => setStep((n) => Math.min(sequence.length, n + 1))}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Run next step
          </button>
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((n) => Math.max(0, n - 1))}
          >
            Previous step
          </button>
          <button
            type="button"
            disabled={step === 0 && !isCustom && alloc === initialAllocation}
            onClick={() => resetAll(preset)}
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Lab({
  active,
  onSelect,
  explorationTag,
}: {
  active: ExperimentId
  onSelect: (id: ExperimentId) => void
  explorationTag?: string
}) {
  const calm = useCalmMode()
  const [challengeMode, setChallengeMode] = useState(false)
  const selected = experiments.findIndex((item) => item.id === active)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prefix = useId()

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = (i + 1) % experiments.length
        break
      case 'ArrowLeft':
        next = (i + experiments.length - 1) % experiments.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = experiments.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    onSelect(experiments[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section
      id="experiments"
      className="glab"
      data-calm={calm ? 'true' : undefined}
      aria-labelledby={prefix + '-heading'}
      tabIndex={-1}
    >
      <span className="anchor-alias" id="lab" tabIndex={-1} />
      <div className="wrap">
        <div className="glab-heading" data-reveal>
          <div>
            <p className="overline">04 // INTERACTIVE LAB</p>
            <h2 className="display-title" id={prefix + '-heading'}>
              Experiments<span>.</span>
            </h2>
          </div>
          <p>
            Four precision interactive instruments: resource safety, k-NN
            decision surfaces, multi-zone cloud failover, and forward neural
            propagation.
          </p>
        </div>

        {explorationTag && (
          <p className="section-intel-banner" aria-label="Active guided exploration">
            <span>Guided exploration active:</span>
            <strong>{explorationTag}</strong>
          </p>
        )}

        <div className="glab-bench">
          <div className="lab-challenge-bar">
            <div
              className="lab-mode-switcher"
              role="group"
              aria-label="Laboratory mode"
            >
              <button
                type="button"
                aria-pressed={!challengeMode}
                onClick={() => setChallengeMode(false)}
              >
                Explore freely
              </button>
              <button
                type="button"
                aria-pressed={challengeMode}
                onClick={() => setChallengeMode(true)}
              >
                Challenge mode (4 tasks)
              </button>
            </div>
            <span className="lab-challenge-hint">
              {challengeMode
                ? 'Computation goals active — switch back to free mode anytime.'
                : 'Optional hands-on verification tasks available per experiment.'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Engineering experiments"
            className="glab-tabs"
          >
            {experiments.map(({ id, label, subtitle, icon: Icon }, i) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`${prefix}-${id}`}
                aria-controls={`${prefix}-panel-${id}`}
                aria-selected={selected === i}
                tabIndex={selected === i ? 0 : -1}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                onClick={() => onSelect(id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className="glab-tab-icon-wrap" aria-hidden="true">
                  <Icon size={16} className="glab-tab-icon" />
                </span>
                <span className="glab-tab-copy">
                  <strong>{label}</strong>
                  <small>{subtitle}</small>
                </span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            className="glab-panel-wrap"
            hidden={selected !== 0}
            id={`${prefix}-panel-banker`}
            aria-labelledby={`${prefix}-banker`}
          >
            <Banker active={selected === 0} challengeMode={challengeMode} />
          </div>
          <div
            role="tabpanel"
            className="glab-panel-wrap"
            hidden={selected !== 1}
            id={`${prefix}-panel-classifier`}
            aria-labelledby={`${prefix}-classifier`}
          >
            <ClassifierInstrument
              active={selected === 1}
              challengeMode={challengeMode}
            />
          </div>
          <div
            role="tabpanel"
            className="glab-panel-wrap"
            hidden={selected !== 2}
            id={`${prefix}-panel-routing`}
            aria-labelledby={`${prefix}-routing`}
          >
            <Routing active={selected === 2} challengeMode={challengeMode} />
          </div>
          <div
            role="tabpanel"
            className="glab-panel-wrap"
            hidden={selected !== 3}
            id={`${prefix}-panel-network`}
            aria-labelledby={`${prefix}-network`}
          >
            <NeuralExperiment challengeMode={challengeMode} />
          </div>
        </div>
      </div>
    </section>
  )
}
