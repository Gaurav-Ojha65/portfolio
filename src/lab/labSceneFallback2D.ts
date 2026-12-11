export type LabSceneMode = 'resources' | 'requests'

export type LabColumnState = {
  label: string
  value: number
  returned?: number
  online?: boolean
}

export type LabProcessStation = {
  need: [number, number, number]
  alloc: [number, number, number]
  state: 'Next' | 'Ready' | 'Finished' | 'Blocked' | 'Waiting'
}

export type LabSceneState = {
  mode: LabSceneMode
  yawDeg: number
  calm: boolean
  stepKey: number
  columns: LabColumnState[]
  processes?: LabProcessStation[]
  nextProcIdx?: number | null
  releasedProcIdx?: number | null
  routingRate?: number
  routingCap?: number
  unservedRate?: number
}

export type HudCoord = [number, number]

export type LabHudAnchors = {
  deckPoly: [HudCoord, HudCoord, HudCoord, HudCoord]
  items: { top: HudCoord; bottom: HudCoord; warn: HudCoord }[]
  alb?: HudCoord
}

export type LabSceneController = {
  update: (state: LabSceneState) => void
  resize: (width: number, height: number) => void
  setVisible: (visible: boolean) => void
  dispose: () => void
  getMetrics: () => {
    drawCalls: number
    triangles: number
    geometries: number
    textures: number
  }
}

export function createLabFallback2D(
  canvas: HTMLCanvasElement,
  onProjectHud?: (anchors: LabHudAnchors) => void,
): LabSceneController {
  const ctx = canvas.getContext('2d')
  let width = 560
  let height = 340
  let latest: LabSceneState | null = null

  function resize(w: number, h: number) {
    width = Math.max(240, Math.round(w))
    height = Math.max(200, Math.round(h))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    if (latest) draw(latest)
  }

  function drawResources(c: CanvasRenderingContext2D, s: LabSceneState) {
    const yaw = (s.yawDeg * Math.PI) / 180
    const cos = Math.cos(yaw)
    const sin = Math.sin(yaw)
    const cx0 = width * 0.5
    const cy0 = height * 0.72

    const proj = (x: number, y: number, z: number): [number, number] => {
      const depth = x * sin + z * cos
      return [cx0 + x * cos - z * sin, cy0 + depth * 0.34 - y * 0.9]
    }

    // Shared chamfered foundation deck
    const rx = width * 0.38
    const rz = 56
    const p1 = proj(-rx, 0, -rz)
    const p2 = proj(rx, 0, -rz)
    const p3 = proj(rx, 0, rz)
    const p4 = proj(-rx, 0, rz)
    const p3b = proj(rx, -14, rz)
    const p4b = proj(-rx, -14, rz)

    c.beginPath()
    c.moveTo(p1[0], p1[1])
    c.lineTo(p2[0], p2[1])
    c.lineTo(p3[0], p3[1])
    c.lineTo(p4[0], p4[1])
    c.closePath()
    const deckGrad = c.createLinearGradient(0, p1[1], 0, p4[1])
    deckGrad.addColorStop(0, '#1e2b36')
    deckGrad.addColorStop(1, '#111921')
    c.fillStyle = deckGrad
    c.fill()
    c.strokeStyle = 'rgba(237, 191, 119, 0.36)'
    c.lineWidth = 1.2
    c.stroke()

    c.beginPath()
    c.moveTo(p4[0], p4[1])
    c.lineTo(p3[0], p3[1])
    c.lineTo(p3b[0], p3b[1])
    c.lineTo(p4b[0], p4b[1])
    c.closePath()
    c.fillStyle = '#0c131a'
    c.fill()

    const spacing = Math.min(132, width * 0.25)
    const palette: [string, string, string][] = [
      ['#f2c578', '#c8832c', 'rgba(237, 191, 119, 0.26)'],
      ['#85cae4', '#397b9b', 'rgba(124, 197, 224, 0.24)'],
      ['#cfdbe2', '#647d8c', 'rgba(207, 219, 226, 0.22)'],
    ]

    const cols = s.columns
      .map((col, idx) => ({ col, idx, x: (idx - 1) * spacing }))
      .sort((a, b) => a.x * sin - b.x * sin)

    for (const { col, idx, x } of cols) {
      const [bx, by] = proj(x, 0, 0)
      const [topX, topY] = proj(x, 152, 0)
      const chW = Math.max(46, Math.min(72, width * 0.14) * Math.max(0.75, Math.abs(cos)))
      const chH = by - topY

      // Grounding collar shadow
      c.save()
      c.fillStyle = 'rgba(2, 6, 10, 0.6)'
      c.beginPath()
      c.ellipse(bx, by + 6, chW * 0.56, 12, 0, 0, Math.PI * 2)
      c.fill()

      // Chamber glass cylinder
      const glassGrad = c.createLinearGradient(bx - chW / 2, topY, bx + chW / 2, topY)
      glassGrad.addColorStop(0, 'rgba(220, 238, 248, 0.16)')
      glassGrad.addColorStop(0.5, 'rgba(130, 175, 200, 0.04)')
      glassGrad.addColorStop(1, palette[idx % 3][2])
      c.fillStyle = glassGrad
      c.strokeStyle =
        (col.returned ?? 0) > 0
          ? 'rgba(237, 191, 119, 0.72)'
          : 'rgba(196, 220, 234, 0.28)'
      c.lineWidth = 1.2
      c.beginPath()
      c.roundRect(topX - chW / 2, topY, chW, chH, 10)
      c.fill()
      c.stroke()

      // Disc units inside chamber
      const count = Math.min(10, col.value)
      const freshStart = col.value - (col.returned ?? 0)
      for (let i = 0; i < count; i++) {
        const uy = by - 12 - i * 13
        const fresh = i >= freshStart
        const baseColor = fresh ? '#f4be64' : palette[idx % 3][0]
        const sideColor = fresh ? '#9b5c14' : palette[idx % 3][1]
        c.fillStyle = sideColor
        c.beginPath()
        c.ellipse(bx, uy + 4, chW * 0.36, 5.5, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = baseColor
        c.beginPath()
        c.ellipse(bx, uy, chW * 0.36, 5.5, 0, 0, Math.PI * 2)
        c.fill()
      }

      // Titanium bottom flange collar
      c.fillStyle = '#334654'
      c.beginPath()
      c.ellipse(bx, by + 2, chW * 0.48, 8.5, 0, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = 'rgba(237, 191, 119, 0.35)'
      c.stroke()
      c.restore()
    }
  }

  function drawRequests(c: CanvasRenderingContext2D, s: LabSceneState) {
    const yaw = (s.yawDeg * Math.PI) / 180
    const cos = Math.cos(yaw)
    const sin = Math.sin(yaw)
    const cx0 = width * 0.5
    const cy0 = height * 0.56

    const proj = (x: number, y: number, z: number): [number, number] => {
      const depth = x * sin + z * cos
      return [cx0 + x * cos - z * sin, cy0 + depth * 0.42 - y * 0.9]
    }

    // Main graphite infrastructure campus base
    const rx = width * 0.39
    const rz = 96
    const pts = [
      proj(-rx, 0, -rz),
      proj(rx, 0, -rz),
      proj(rx, 0, rz),
      proj(-rx, 0, rz),
    ]
    c.beginPath()
    pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)))
    c.closePath()
    c.fillStyle = '#121b24'
    c.fill()
    c.strokeStyle = 'rgba(180, 210, 228, 0.22)'
    c.lineWidth = 1.2
    c.stroke()

    const alb = proj(0, 12, -52)
    const zA = proj(-width * 0.22, 8, 34)
    const zB = proj(width * 0.22, 8, 34)
    const cap = Math.max(1, s.routingCap ?? 60)
    const colA = s.columns[0]
    const colB = s.columns[1]

    // Routing conduits from ALB to Zone A / Zone B
    const zones = [
      { pos: zA, col: colA },
      { pos: zB, col: colB },
    ]
    zones.forEach(({ pos, col }) => {
      const on = col?.online !== false
      const flow = on && (col?.value ?? 0) > 0
      c.beginPath()
      c.moveTo(alb[0], alb[1])
      c.quadraticCurveTo(alb[0], pos[1], pos[0], pos[1])
      c.setLineDash(on ? [] : [5, 5])
      c.strokeStyle = flow
        ? '#7cc5e0'
        : on
          ? 'rgba(130, 165, 185, 0.38)'
          : 'rgba(240, 134, 112, 0.5)'
      c.lineWidth = flow ? 2.8 : 1.5
      c.stroke()
      c.setLineDash([])
    })

    // ALB Gateway building
    c.save()
    c.fillStyle = (s.unservedRate ?? 0) > 0 ? '#3a2221' : '#263847'
    c.strokeStyle =
      (s.unservedRate ?? 0) > 0
        ? 'rgba(240, 146, 120, 0.8)'
        : 'rgba(237, 191, 119, 0.7)'
    c.lineWidth = 1.4
    c.beginPath()
    c.roundRect(alb[0] - 48, alb[1] - 26, 96, 36, 7)
    c.fill()
    c.stroke()
    c.restore()

    // Miniature AZ server rack clusters (4 racks per AZ)
    zones.forEach(({ pos, col }) => {
      const on = col?.online !== false
      const util = Math.min(1, (col?.value ?? 0) / cap)
      c.fillStyle = on ? '#192937' : '#14191f'
      c.strokeStyle = on
        ? 'rgba(124, 197, 224, 0.55)'
        : 'rgba(240, 134, 112, 0.45)'
      c.beginPath()
      c.roundRect(pos[0] - 62, pos[1] - 24, 124, 62, 8)
      c.fill()
      c.stroke()

      for (let r = 0; r < 4; r++) {
        const rxPos = pos[0] - 44 + r * 24
        const ryPos = pos[1] - 10
        c.fillStyle = '#0d151d'
        c.fillRect(rxPos, ryPos, 16, 32)
        const litBars = on ? Math.max(1, Math.round(util * 4)) : 0
        for (let b = 0; b < 4; b++) {
          c.fillStyle =
            b < litBars
              ? util > 0.85
                ? '#f3b755'
                : '#7cc5e0'
              : 'rgba(120, 145, 165, 0.2)'
          c.fillRect(rxPos + 3, ryPos + 23 - b * 6, 10, 3)
        }
      }
    })
  }

  function draw(s: LabSceneState) {
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)

    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      20,
      width * 0.5,
      height * 0.5,
      width * 0.6,
    )
    bg.addColorStop(0, 'rgba(30, 48, 64, 0.45)')
    bg.addColorStop(1, 'rgba(9, 16, 23, 0)')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    if (s.mode === 'resources') drawResources(ctx, s)
    else drawRequests(ctx, s)

    if (onProjectHud) {
      const yaw = (s.yawDeg * Math.PI) / 180
      const cos = Math.cos(yaw)
      const sin = Math.sin(yaw)
      const p560 = (x: number, y: number, z: number): HudCoord => {
        const depth = x * sin + z * cos
        const y0 = s.mode === 'resources' ? 216 : 194
        return [
          Math.round((280 + x * cos - z * sin) * 10) / 10,
          Math.round((y0 + depth * 0.34 - y) * 10) / 10,
        ]
      }
      onProjectHud({
        deckPoly: [
          p560(-184, 0, -76),
          p560(184, 0, -76),
          p560(184, 0, 76),
          p560(-184, 0, 76),
        ],
        alb: s.mode === 'requests' ? p560(0, 78, -68) : undefined,
        items: s.columns.map((_, i) => {
          const x =
            (i - (s.columns.length - 1) / 2) *
            (s.mode === 'resources' ? 126 : 180)
          return {
            top: p560(x, s.mode === 'resources' ? 178 : 74, s.mode === 'resources' ? -22 : 24),
            bottom: p560(x, -16, s.mode === 'resources' ? 92 : 94),
            warn: p560(x, 68, 22),
          }
        }),
      })
    }
  }

  return {
    update(next) {
      latest = next
      draw(next)
    },
    resize,
    setVisible() {},
    dispose() {
      latest = null
    },
    getMetrics: () => ({ drawCalls: 1, triangles: 0, geometries: 0, textures: 0 }),
  }
}
