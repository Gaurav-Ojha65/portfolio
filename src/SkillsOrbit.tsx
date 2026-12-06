import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import type { SystemId } from './data/architecture'
import { projects } from './data/projects'
import {
  dnaRelationColors,
  getEdgesForSkill,
  type DnaRelationship,
} from './intelligence/knowledgeGraph'
import { useCalmMode } from './Navigation'

export type SkillItem = {
  name: string
  category: string
  groupIndex: number
}

type ProjectedNode = SkillItem & {
  px: number
  py: number
  z: number
  scale: number
  accent: string
}

const goldenAngle = Math.PI * (3 - Math.sqrt(5))
const categoryPalette = [
  '#edbf77',
  '#7cc5e0',
  '#9be0b5',
  '#d2b4f8',
  '#f09e7d',
  '#b4c7d0',
]

const categoryConcepts: Record<string, readonly string[]> = {
  Languages: ['Strongly typed APIs', 'Algorithmic Complexity', 'Systems Logic'],
  'Machine learning': ['TF-IDF Classification', 'Gradient Boosting', 'SHAP & Vision'],
  'Backend & databases': ['Optimistic Concurrency', 'Flyway Migrations', 'Auth & RBAC'],
  Frontend: ['Explorable UI', 'State & SVG Diagrams', 'Responsive Systems'],
  'Cloud & infrastructure': ['Dual-AZ VPC', 'Terraform IaC', 'Ansible Provisioning'],
  'Computer science': ['Banker Safety Checks', 'Wait-For Graphs', 'Network Topologies'],
}

function projectNodes(
  skills: readonly SkillItem[],
  width: number,
  height: number,
  yawDeg: number,
  pitchDeg: number,
  active: string,
  relatedSet: Set<string>,
): ProjectedNode[] {
  const yawRad = (yawDeg * Math.PI) / 180
  const pitchRad = (pitchDeg * Math.PI) / 180
  const cy = Math.cos(yawRad)
  const sy = Math.sin(yawRad)
  const cx = Math.cos(pitchRad)
  const sx = Math.sin(pitchRad)
  const radius = Math.min(width, height) * 0.41
  const centerX = width / 2
  const centerY = height / 2

  const raw = skills
    .map((item, i) => {
      const y = 1 - (i / Math.max(1, skills.length - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const x0 = Math.cos(theta) * r * radius
      const y0 = y * radius * 0.85
      const z0 = Math.sin(theta) * r * radius

      const x1 = x0 * cy + z0 * sy
      const z1 = -x0 * sy + z0 * cy
      const y2 = y0 * cx - z1 * sx
      const z2 = y0 * sx + z1 * cx

      const scale = 440 / (440 - z2)
      return {
        ...item,
        px: centerX + x1 * scale,
        py: centerY + y2 * scale,
        z: z2,
        scale,
        accent: categoryPalette[item.groupIndex % categoryPalette.length],
      }
    })
    .sort((a, b) => a.z - b.z)

  const front = raw.filter(
    (n) => n.z > -12 || n.name === active || relatedSet.has(n.name),
  )
  const estWidth = (name: string) => Math.min(168, name.length * 7.8 + 34)
  for (let pass = 0; pass < 16; pass++) {
    for (let i = 0; i < front.length; i++) {
      for (let j = i + 1; j < front.length; j++) {
        const a = front[i]
        const b = front[j]
        const minDx = (estWidth(a.name) + estWidth(b.name)) * 0.56
        const minDy = 36
        const dx = b.px - a.px
        const dy = b.py - a.py
        if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
          const pushY = (minDy - Math.abs(dy)) * 0.48
          const signY = dy >= 0 ? 1 : -1
          a.py -= signY * pushY
          b.py += signY * pushY
          if (Math.abs(dx) < minDx * 0.85) {
            const pushX = (minDx * 0.85 - Math.abs(dx)) * 0.3
            const signX = dx >= 0 ? 1 : -1
            a.px -= signX * pushX
            b.px += signX * pushX
          }
          a.px = Math.max(54, Math.min(width - 54, a.px))
          b.px = Math.max(54, Math.min(width - 54, b.px))
          a.py = Math.max(28, Math.min(height - 28, a.py))
          b.py = Math.max(28, Math.min(height - 28, b.py))
        }
      }
    }
  }
  return raw
}

function getCooccurringSkills(
  target: string,
  skills: readonly SkillItem[],
): readonly string[] {
  const hostProjects = projects.filter((p) => p.skills.includes(target))
  const scores = new Map<string, number>()
  const validSet = new Set(skills.map((s) => s.name))
  for (const proj of hostProjects) {
    for (const sk of proj.skills) {
      if (sk === target || !validSet.has(sk)) continue
      scores.set(sk, (scores.get(sk) ?? 0) + 1)
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([name]) => name)
}

export default function SkillsOrbit({
  skills,
  active,
  onFocusSkill,
  onSelectSkill,
  onOpenStudy,
  onOpenSystem,
  onResetFilters,
}: {
  skills: readonly SkillItem[]
  active: string
  onFocusSkill: (skill: string) => void
  onSelectSkill: (skill: string) => void
  onOpenStudy?: (slug: string, opener?: HTMLElement | null) => void
  onOpenSystem?: (id: SystemId) => void
  onResetFilters?: () => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{
    x: number
    y: number
    yaw: number
    pitch: number
    moved: boolean
  } | null>(null)
  const paused = useRef(false)
  const latestNodes = useRef<ProjectedNode[]>([])
  const [angles, setAngles] = useState({ yaw: 34, pitch: -22 })
  const [hovered, setHovered] = useState<string | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const calm = useCalmMode()

  const edges = useMemo(() => getEdgesForSkill(active), [active])
  const related = useMemo(() => {
    const validSet = new Set(skills.map((s) => s.name))
    const neighbors = new Set<string>()
    for (const edge of edges) {
      const neighbor = edge.source === active ? edge.target : edge.source
      if (validSet.has(neighbor)) neighbors.add(neighbor)
    }
    for (const co of getCooccurringSkills(active, skills)) {
      if (neighbors.size >= 5) break
      neighbors.add(co)
    }
    return [...neighbors]
  }, [active, edges, skills])

  const inspectedEdge: DnaRelationship | undefined = useMemo(() => {
    return edges.find((e) => e.id === selectedEdgeId) ?? edges[0]
  }, [edges, selectedEdgeId])

  useEffect(() => {
    setSelectedEdgeId(null)
  }, [active])

  useEffect(() => {
    const el = stageRef.current
    if (!el || calm) return
    let visible = false
    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      frame = 0
      const dt = Math.min(48, now - last)
      last = now
      if (visible && !paused.current && !drag.current) {
        setAngles((prev) => ({
          ...prev,
          yaw: (prev.yaw + dt * 0.015) % 360,
        }))
        schedule()
      }
    }

    const schedule = () => {
      if (!frame && visible) {
        frame = requestAnimationFrame(tick)
      }
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting
      if (visible) {
        last = performance.now()
        schedule()
      }
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [calm])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = canvas.clientWidth || 400
    const height = canvas.clientHeight || 340
    if (
      canvas.width !== Math.round(width * dpr) ||
      canvas.height !== Math.round(height * dpr)
    ) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const cx = width / 2
    const cy = height / 2
    const r = Math.min(width, height) * 0.42
    const pitchSin = Math.abs(Math.sin((angles.pitch * Math.PI) / 180))

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()

    ctx.setLineDash([4, 5])
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    for (const lat of [-0.6, 0, 0.6]) {
      const rx = Math.sqrt(1 - lat * lat) * r * 0.92
      const ry = Math.max(14, pitchSin * r * 0.38)
      ctx.beginPath()
      ctx.ellipse(cx, cy + lat * r * 0.38, rx, ry, 0, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.fillStyle = 'rgba(237, 191, 119, 0.1)'
    ctx.strokeStyle = 'rgba(237, 191, 119, 0.5)'
    ctx.beginPath()
    ctx.arc(cx, cy, 24, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#edbf77'
    ctx.beginPath()
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2)
    ctx.fill()

    const relatedSet = new Set(related)
    const nodes = projectNodes(
      skills,
      width,
      height,
      angles.yaw,
      angles.pitch,
      active,
      relatedSet,
    )
    latestNodes.current = nodes

    const selected = nodes.find((n) => n.name === active)
    if (selected) {
      ctx.save()
      ctx.strokeStyle = 'rgba(237, 191, 119, 0.72)'
      ctx.lineWidth = 1.4
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(selected.px, selected.py)
      ctx.stroke()
      ctx.setLineDash([])

      // Draw typed relationship edges selectively for focused technology
      const drawnTargets = new Set<string>()
      for (const edge of edges) {
        const neighborName = edge.source === active ? edge.target : edge.source
        if (drawnTargets.has(neighborName)) continue
        const relNode = nodes.find((n) => n.name === neighborName)
        if (!relNode) continue
        drawnTargets.add(neighborName)
        const isInspected = inspectedEdge?.id === edge.id
        ctx.strokeStyle = isInspected
          ? '#ffffff'
          : dnaRelationColors[edge.kind]
        ctx.lineWidth = isInspected ? 2.1 : 1.35
        ctx.beginPath()
        ctx.moveTo(selected.px, selected.py)
        ctx.lineTo(relNode.px, relNode.py)
        ctx.stroke()
      }

      // Draw subtle fallback links for remaining co-occurring nodes without typed edges
      ctx.strokeStyle = 'rgba(124, 197, 224, 0.38)'
      ctx.lineWidth = 1.1
      for (const relName of related) {
        if (drawnTargets.has(relName)) continue
        const relNode = nodes.find((n) => n.name === relName)
        if (!relNode) continue
        ctx.beginPath()
        ctx.moveTo(selected.px, selected.py)
        ctx.lineTo(relNode.px, relNode.py)
        ctx.stroke()
      }
      ctx.restore()
    }

    ctx.textBaseline = 'middle'
    for (const node of nodes) {
      const isSelected = node.name === active
      const isRelated = related.includes(node.name)
      const isHover = node.name === hovered
      const showPill = isSelected || isRelated || isHover || node.z > -8

      if (!showPill) {
        const backAlpha = Math.max(0.24, Math.min(0.65, (node.z + 180) / 180))
        ctx.save()
        ctx.globalAlpha = backAlpha
        ctx.fillStyle = node.accent
        ctx.beginPath()
        ctx.arc(node.px, node.py, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()
        continue
      }

      const depthAlpha = Math.max(0.68, Math.min(1, (node.z + 115) / 210))
      const fontSize = Math.round(isSelected ? 12.5 : 10.5 + node.scale * 1.3)
      ctx.font = `${isSelected ? 660 : 540} ${fontSize}px Geist, system-ui, sans-serif`
      const textWidth = ctx.measureText(node.name).width
      const pillW = textWidth + 24
      const pillH = isSelected ? 27 : 23
      const rx = node.px - pillW / 2
      const ry = node.py - pillH / 2
      const rad = pillH / 2

      ctx.save()
      ctx.globalAlpha = isSelected || isRelated || isHover ? 1 : depthAlpha
      ctx.beginPath()
      ctx.roundRect(rx, ry, pillW, pillH, rad)
      ctx.fillStyle = isSelected
        ? '#edbf77'
        : isHover || isRelated
          ? 'rgba(30, 46, 59, 0.96)'
          : 'rgba(13, 21, 28, 0.92)'
      ctx.fill()
      ctx.strokeStyle = isSelected
        ? '#edbf77'
        : isRelated
          ? 'rgba(124, 197, 224, 0.72)'
          : isHover
            ? 'rgba(237, 191, 119, 0.7)'
            : 'rgba(255, 255, 255, 0.2)'
      ctx.lineWidth = isRelated ? 1.4 : 1
      ctx.stroke()

      ctx.fillStyle = isSelected ? '#0e161d' : node.accent
      ctx.beginPath()
      ctx.arc(rx + 10, node.py, 3, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = isSelected ? '#0e161d' : '#e4ecee'
      ctx.fillText(node.name, rx + 17, node.py + 0.5)
      ctx.restore()
    }
  }, [skills, active, hovered, angles, related, edges, inspectedEdge])

  function findHit(clientX: number, clientY: number) {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    for (let i = latestNodes.current.length - 1; i >= 0; i--) {
      const node = latestNodes.current[i]
      if (Math.hypot(x - node.px, y - node.py) < 28) return node.name
    }
    return null
  }

  function startDrag(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: angles.yaw,
      pitch: angles.pitch,
      moved: false,
    }
  }

  function moveDrag(e: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) {
      setHovered(findHit(e.clientX, e.clientY))
      return
    }
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    if (Math.hypot(dx, dy) > 4) drag.current.moved = true
    setAngles({
      yaw: drag.current.yaw + dx * 0.42,
      pitch: Math.max(-55, Math.min(55, drag.current.pitch - dy * 0.35)),
    })
  }

  function endDrag(e: PointerEvent<HTMLCanvasElement>) {
    if (drag.current && !drag.current.moved) {
      const hit = findHit(e.clientX, e.clientY)
      if (hit) onFocusSkill(hit)
    }
    drag.current = null
  }

  const activeItem = skills.find((s) => s.name === active) ?? skills[0]
  const activeProjects = projects.filter((p) => p.skills.includes(active))
  const concepts = categoryConcepts[activeItem?.category ?? 'Languages'] ?? []
  const yawReadout = Math.round(((angles.yaw % 360) + 360) % 360)
  const pitchReadout = Math.round(angles.pitch)

  const handleReset = () => {
    setAngles({ yaw: 34, pitch: -22 })
    setSelectedEdgeId(null)
    onResetFilters?.()
  }

  return (
    <div
      className="orbit-rack"
      ref={stageRef}
      onPointerEnter={() => {
        paused.current = true
      }}
      onPointerLeave={() => {
        paused.current = false
        setHovered(null)
        drag.current = null
      }}
    >
      <div className="orbit-hud">
        <span>Engineering DNA · {skills.length} nodes · {edges.length} verified edges</span>
        <span>
          {yawReadout}° / {pitchReadout}°
        </span>
      </div>

      <div className="orbit-viewport">
        <canvas
          ref={canvasRef}
          className="orbit-canvas"
          role="img"
          aria-label={`Interactive Engineering DNA knowledge graph of ${skills.length} verified technologies. Currently focused on ${active} with ${edges.length} verified edges.`}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={() => {
            drag.current = null
          }}
        />
      </div>

      <div className="orbit-slider-row">
        <label>
          <span>Orbit yaw</span>
          <input
            aria-label="Orbit yaw"
            type="range"
            min="0"
            max="359"
            value={yawReadout}
            onChange={(e) =>
              setAngles((prev) => ({ ...prev, yaw: Number(e.target.value) }))
            }
          />
        </label>
        <button
          type="button"
          className="orbit-reset-btn"
          onClick={handleReset}
        >
          <RotateCcw size={12} aria-hidden="true" /> Reset graph
        </button>
      </div>

      <div className="orbit-foot">
        <div className="orbit-active-meta">
          <span className="orbit-active-kicker">{activeItem?.category}</span>
          <strong>{active}</strong>
          <small>{concepts.join(' · ')}</small>
        </div>
        <button
          type="button"
          className="orbit-filter-btn"
          onClick={() => onSelectSkill(active)}
        >
          Filter projects ({activeProjects.length})
        </button>
      </div>

      <div className="orbit-knowledge-drawer">
        {related.length > 0 && (
          <div className="orbit-rel-row">
            <span className="orbit-drawer-lbl">Paired with:</span>
            {related.map((rel) => (
              <button
                key={rel}
                type="button"
                className="orbit-rel-pill"
                onClick={() => onFocusSkill(rel)}
              >
                {rel}
              </button>
            ))}
          </div>
        )}

        {edges.length > 0 && (
          <div className="orbit-edges-list">
            <span className="orbit-drawer-lbl">Inspect edges:</span>
            <div className="orbit-edge-pills" role="group" aria-label={`Relationships for ${active}`}>
              {edges.map((edge) => {
                const other = edge.source === active ? edge.target : edge.source
                const isActiveEdge = inspectedEdge?.id === edge.id
                return (
                  <button
                    key={edge.id}
                    type="button"
                    className="orbit-edge-pill"
                    aria-pressed={isActiveEdge}
                    onClick={() => setSelectedEdgeId(edge.id)}
                  >
                    <span>{other}</span>
                    <small>{edge.kind.replace('_', ' ')}</small>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {inspectedEdge && (
          <div className="orbit-edge-inspector" aria-live="polite">
            <div className="orbit-edge-head">
              <strong>
                {inspectedEdge.source} → {inspectedEdge.target}
              </strong>
              <span className="orbit-edge-concept">{inspectedEdge.concept}</span>
            </div>
            <p>{inspectedEdge.explanation}</p>
            <div className="orbit-edge-links">
              <a
                href={inspectedEdge.evidenceHref}
                target="_blank"
                rel="noreferrer"
                className="orbit-edge-src"
              >
                {inspectedEdge.evidenceLabel} <ArrowUpRight size={12} aria-hidden="true" />
              </a>
              {inspectedEdge.systemId && onOpenSystem && (
                <button
                  type="button"
                  className="orbit-arch-btn"
                  onClick={() => onOpenSystem(inspectedEdge.systemId!)}
                >
                  Open {inspectedEdge.projectTitle} architecture ↓
                </button>
              )}
            </div>
          </div>
        )}

        <div className="orbit-evidence-row">
          <span className="orbit-drawer-lbl">Applied in:</span>
          {activeProjects.map((proj) => (
            <a
              key={proj.id}
              href={'/projects/' + proj.slug}
              className="orbit-proj-link"
              onClick={(e) => {
                if (onOpenStudy) {
                  e.preventDefault()
                  onOpenStudy(proj.slug, e.currentTarget)
                }
              }}
            >
              {proj.title} <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
