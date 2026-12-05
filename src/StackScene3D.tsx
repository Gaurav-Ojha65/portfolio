import { useEffect, useRef, useState } from 'react'

export type StackLayerInfo = {
  code: string
  tag: string
  title: string
  metrics: readonly string[]
  tools: readonly string[]
}

type StackScene3DProps = {
  layers: readonly StackLayerInfo[]
  active: number
  progress: number
  profileId?: string
  calm?: boolean
  explode?: number | null
  orbitYawDeg?: number
  orbitPitchDeg?: number
  tracing?: boolean
  tracePhase?: number
  onOrbitChange?: (yawDeg: number, pitchDeg: number) => void
  onSelect: (index: number) => void
}

type Vec3 = { x: number; y: number; z: number }
type ProjPt = { x: number; y: number; w: number; depth: number }

type Camera = {
  yaw: number
  pitch: number
  dist: number
  cx: number
  cy: number
  scale: number
}

type PerimeterSample = {
  x: number
  z: number
  nx: number
  nz: number
}

type DataPacket = {
  x: number
  z: number
  yNorm: number
  speed: number
  size: number
  phase: number
  amber: boolean
}

const SLAB_HW = 1.54
const SLAB_HD = 1.06
const SLAB_R = 0.14
const SLAB_H = 0.155
const BEVEL_H = 0.042
const SCREEN_HW = 1.38
const SCREEN_HD = 0.91

function buildRoundedPerimeter(
  hw: number,
  hd: number,
  r: number,
  stepsPerCorner = 14
): PerimeterSample[] {
  const pts: PerimeterSample[] = []
  const corners = [
    { cx: hw - r, cz: hd - r, a0: 0, a1: Math.PI * 0.5 },
    { cx: -hw + r, cz: hd - r, a0: Math.PI * 0.5, a1: Math.PI },
    { cx: -hw + r, cz: -hd + r, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: hw - r, cz: -hd + r, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ]
  for (const c of corners) {
    for (let s = 0; s < stepsPerCorner; s++) {
      const a = c.a0 + ((c.a1 - c.a0) * s) / stepsPerCorner
      const nx = Math.cos(a)
      const nz = Math.sin(a)
      pts.push({
        x: c.cx + nx * r,
        z: c.cz + nz * r,
        nx,
        nz,
      })
    }
  }
  return pts
}

const SLAB_PERIMETER = buildRoundedPerimeter(SLAB_HW, SLAB_HD, SLAB_R, 20)

function projectPoint(p: Vec3, cam: Camera): ProjPt {
  const cy = Math.cos(cam.yaw)
  const sy = Math.sin(cam.yaw)
  const cp = Math.cos(cam.pitch)
  const sp = Math.sin(cam.pitch)

  const rx = p.x * cy - p.z * sy
  const rz = p.x * sy + p.z * cy

  const ry = p.y * cp - rz * sp
  const vz = p.y * sp + rz * cp

  const depth = cam.dist - vz
  const factor = cam.scale / Math.max(0.8, depth)
  return {
    x: cam.cx + rx * factor,
    y: cam.cy - ry * factor,
    w: factor,
    depth,
  }
}

function viewNormalZ(nx: number, nz: number, cam: Camera): number {
  const cy = Math.cos(cam.yaw)
  const sy = Math.sin(cam.yaw)
  const cp = Math.cos(cam.pitch)
  const rz = nx * sy + nz * cy
  return rz * cp
}

function createPackets(): DataPacket[] {
  const list: DataPacket[] = []
  const anchors = [
    { x: -0.82, z: -0.44 },
    { x: -0.26, z: -0.58 },
    { x: 0.42, z: -0.34 },
    { x: 0.88, z: -0.18 },
    { x: -0.64, z: 0.36 },
    { x: 0.14, z: 0.46 },
    { x: 0.72, z: 0.42 },
    { x: -0.12, z: -0.04 },
    { x: 0.56, z: 0.08 },
    { x: -0.96, z: 0.06 },
  ]
  for (let i = 0; i < 24; i++) {
    const base = anchors[i % anchors.length]
    const jx = ((i * 37) % 19) * 0.015 - 0.13
    const jz = ((i * 53) % 17) * 0.015 - 0.12
    list.push({
      x: Math.max(-1.18, Math.min(1.18, base.x + jx)),
      z: Math.max(-0.78, Math.min(0.78, base.z + jz)),
      yNorm: ((i * 0.6180339) % 1),
      speed: 0.22 + ((i * 19) % 7) * 0.032,
      size: i % 3 === 0 ? 0.034 : 0.025,
      phase: i % 4,
      amber: i % 5 !== 2,
    })
  }
  return list
}

type PlatePreset = {
  metricsPrimary: { title: string; value: string; cards: { k: string; v: string; fill: number }[]; footer: string }
  routes: { m: string; path: string; code: string; ms: string; hi: boolean }[]
  routesFooter: string
  rings: { cx: number; frac: number; val: string; sub: string }[]
  cols: [string, string, string, string]
  memoryFooter: string
  infraNodes: [string, string, string, string]
  infraFooter: string
}

const platePresets: Record<string, PlatePreset> = {
  overview: {
    metricsPrimary: {
      title: 'ROC AUC  0.9438',
      value: 'CALIBRATION · HOLDOUT SPLIT',
      cards: [
        { k: 'VALIDATION ACC · 0.7453 F1', v: '83.80%', fill: 0.84 },
        { k: 'LANDMARK GRAPH', v: '21 XYZ', fill: 0.91 },
        { k: 'FAIRNESS AUDIT', v: 'SHAP + LIME', fill: 0.78 },
      ],
      footer: 'PYTORCH   ·   XGBOOST   ·   LIGHTGBM   ·   MEDIAPIPE',
    },
    routes: [
      { m: 'POST', path: '/api/grievances', code: '201', ms: '18ms', hi: false },
      { m: 'PUT ', path: '/api/review/version', code: '409', ms: '07ms', hi: true },
      { m: 'POST', path: '/predict/mortgage', code: '200', ms: '14ms', hi: false },
      { m: 'WS  ', path: '/asl/landmark/stream', code: '101', ms: 'LIVE', hi: true },
      { m: 'GET ', path: '/api/colleges/rank', code: '200', ms: '11ms', hi: false },
    ],
    routesFooter: 'SPRING BOOT 3  ·  FASTAPI  ·  BCRYPT  ·  OPTIMISTIC LOCKING',
    rings: [
      { cx: 210, frac: 0.88, val: '12,726', sub: 'VAL SPLITS' },
      { cx: 480, frac: 1.0, val: 'FLYWAY', sub: 'MIGRATIONS' },
      { cx: 750, frac: 0.76, val: '10,000', sub: 'RISK TRIALS' },
    ],
    cols: ['CASES_TX', 'VERSION_SEQ', 'AUDIT_HASH', 'FEATURE_VEC'],
    memoryFooter: 'POSTGRESQL  ·  MYSQL  ·  SQLITE  ·  SUPABASE  ·  PANDAS',
    infraNodes: ['PUBLIC ALB · TLS', 'AZ-1 · APP NODE', 'AZ-2 · APP NODE', 'PRIVATE RDS SUBNET'],
    infraFooter: 'AWS 2-AZ VPC  ·  TERRAFORM IAC  ·  ANSIBLE  ·  DOCKER  ·  NGINX',
  },
  civic: {
    metricsPrimary: {
      title: 'VAL ACC  83.80%',
      value: 'TF-IDF + LOGISTIC REGRESSION',
      cards: [
        { k: 'HELD-OUT MACRO-F1', v: '0.7453', fill: 0.75 },
        { k: 'COMPLAINTS DATASET', v: '12,726', fill: 0.88 },
        { k: 'TAXONOMY OUTPUT', v: '8 CLASSES', fill: 0.82 },
      ],
      footer: 'PYTHON   ·   SCIKIT-LEARN   ·   TF-IDF   ·   FASTAPI',
    },
    routes: [
      { m: 'POST', path: '/api/grievances', code: '201', ms: '22ms', hi: true },
      { m: 'POST', path: '/predict/triage', code: '200', ms: '16ms', hi: false },
      { m: 'PUT ', path: '/api/review/status', code: '409', ms: '07ms', hi: true },
      { m: 'GET ', path: '/api/audit-trail', code: '200', ms: '12ms', hi: false },
      { m: 'POST', path: '/api/auth/login', code: '200', ms: '19ms', hi: false },
    ],
    routesFooter: 'SPRING BOOT  ·  SPRING SECURITY  ·  FASTAPI  ·  HTTP 409 LOCK',
    rings: [
      { cx: 210, frac: 0.88, val: 'POSTGRES', sub: 'RELATIONAL DB' },
      { cx: 480, frac: 1.0, val: 'FLYWAY', sub: 'SCHEMA MIGRATIONS' },
      { cx: 750, frac: 0.92, val: '@VERSION', sub: 'JPA LOCK COUNTER' },
    ],
    cols: ['GRIEVANCES', 'VERSION_NO', 'AUDIT_EVENTS', 'TRIAGE_LABEL'],
    memoryFooter: 'POSTGRESQL  ·  FLYWAY  ·  SPRING DATA JPA  ·  AUDIT LOG',
    infraNodes: ['NGINX REVERSE PROXY', 'SPRING BOOT API', 'FASTAPI NLP WORKER', 'POSTGRESQL VOLUME'],
    infraFooter: 'DOCKER COMPOSE  ·  GITHUB ACTIONS  ·  NGINX  ·  POSTGRESQL',
  },
  mortgage: {
    metricsPrimary: {
      title: 'ROC AUC  0.9438',
      value: 'XGBOOST VS 0.9405 LIGHTGBM',
      cards: [
        { k: 'MODEL ATTRIBUTION', v: 'SHAP', fill: 0.9 },
        { k: 'PARITY AUDIT', v: 'FAIRLEARN', fill: 0.85 },
        { k: 'SHOCK TRIALS', v: '10,000', fill: 0.92 },
      ],
      footer: 'XGBOOST   ·   LIGHTGBM   ·   SHAP   ·   FAIRLEARN',
    },
    routes: [
      { m: 'POST', path: '/api/eligibility', code: '200', ms: '09ms', hi: true },
      { m: 'POST', path: '/predict/mortgage', code: '200', ms: '14ms', hi: true },
      { m: 'POST', path: '/api/ocr/extract', code: '200', ms: '42ms', hi: false },
      { m: 'POST', path: '/api/stress-test', code: '200', ms: '38ms', hi: false },
      { m: 'GET ', path: '/metrics', code: '200', ms: '04ms', hi: false },
    ],
    routesFooter: 'FASTAPI  ·  POLICY ELIGIBILITY GATE  ·  OCR INTAKE  ·  REACT',
    rings: [
      { cx: 210, frac: 0.94, val: '10,000', sub: 'MONTE CARLO' },
      { cx: 480, frac: 0.86, val: 'SQLITE', sub: 'POSTGRES READY' },
      { cx: 750, frac: 1.0, val: 'REPORT', sub: 'COMPARISON JSON' },
    ],
    cols: ['LOAN_APP', 'RISK_SCORE', 'SHAP_VALUES', 'STRESS_PATHS'],
    memoryFooter: 'SQLITE  ·  POSTGRESQL  ·  PANDAS  ·  NUMPY',
    infraNodes: ['VERCEL WEB CLIENT', 'FASTAPI SCORING', 'PROMETHEUS', 'DOCKER RUNTIME'],
    infraFooter: 'VERCEL  ·  DOCKER  ·  PROMETHEUS  ·  GITHUB ACTIONS',
  },
  asl: {
    metricsPrimary: {
      title: '21 XYZ LANDMARKS',
      value: '63 WRIST-CENTERED FEATURES',
      cards: [
        { k: 'CLASSIFICATION', v: 'PYTORCH', fill: 0.9 },
        { k: 'HAND POSE GRAPH', v: 'MEDIAPIPE', fill: 0.88 },
        { k: 'MOTION SIGNS', v: 'J & Z GATE', fill: 0.84 },
      ],
      footer: 'PYTORCH   ·   MEDIAPIPE   ·   OPENCV   ·   NUMPY',
    },
    routes: [
      { m: 'WS  ', path: '/ws/landmarks', code: '101', ms: 'LIVE', hi: true },
      { m: 'POST', path: '/predict/letter', code: '200', ms: '11ms', hi: true },
      { m: 'POST', path: '/predict/motion', code: '200', ms: '15ms', hi: false },
      { m: 'GET ', path: '/api/health', code: '200', ms: '04ms', hi: false },
      { m: 'DOM ', path: 'speechSynthesis', code: 'API', ms: 'CLIENT', hi: false },
    ],
    routesFooter: 'FASTAPI  ·  WEBSOCKETS  ·  REACT  ·  TYPESCRIPT',
    rings: [
      { cx: 210, frac: 0.92, val: '63-DIM', sub: 'FEATURE VECTOR' },
      { cx: 480, frac: 0.84, val: 'WINDOW', sub: 'J/Z TRAJECTORY' },
      { cx: 750, frac: 1.0, val: 'SPEECH', sub: 'CLIENT SYNTHESIS' },
    ],
    cols: ['HAND_FRAME', 'WRIST_NORM', 'TEMPORAL_SEQ', 'TEXT_BUFFER'],
    memoryFooter: 'NUMPY BUFFERS  ·  SLIDING WINDOW  ·  WEB SPEECH API',
    infraNodes: ['VERCEL REACT UI', 'WEBCAM CANVAS', 'FASTAPI STREAM', 'PYTORCH WORKER'],
    infraFooter: 'VERCEL  ·  PYTHON FASTAPI  ·  REACT  ·  CANVAS 2D',
  },
  aws: {
    metricsPrimary: {
      title: 'HEALTHY  2 × 30s',
      value: 'DETERMINISTIC TARGET PROBES',
      cards: [
        { k: 'TARGET SELECTION', v: 'ALB + AZ', fill: 0.92 },
        { k: 'HEALTHY THRESHOLD', v: '2 CHECKS', fill: 0.86 },
        { k: 'INGRESS POLICY', v: 'SG CHAIN', fill: 0.89 },
      ],
      footer: 'ALB HEALTH CHECKS   ·   TARGET GROUPS   ·   ROUTING RULES',
    },
    routes: [
      { m: 'HTTP', path: 'ALB :80 -> EC2 A', code: '200', ms: 'AZ-A', hi: true },
      { m: 'HTTP', path: 'ALB :80 -> EC2 B', code: '200', ms: 'AZ-B', hi: true },
      { m: 'SSH ', path: 'Bastion -> EC2', code: '22', ms: 'ADMIN', hi: false },
      { m: 'SQL ', path: 'EC2 -> RDS :3306', code: 'TCP', ms: 'PRIV', hi: false },
      { m: 'OUT ', path: 'Private -> NAT GW', code: 'NAT', ms: 'EGRESS', hi: false },
    ],
    routesFooter: 'NGINX  ·  ANSIBLE PROVISIONING  ·  LINUX  ·  BASTION JUMP',
    rings: [
      { cx: 210, frac: 1.0, val: 'MYSQL', sub: 'PRIVATE RDS' },
      { cx: 480, frac: 0.9, val: '2-AZ', sub: 'DB SUBNET GROUP' },
      { cx: 750, frac: 0.82, val: 'MULTI-AZ', sub: 'STANDBY READY' },
    ],
    cols: ['VPC_SUBNETS', 'SECURITY_GRP', 'RDS_ENDPOINT', 'TF_STATE'],
    memoryFooter: 'AWS RDS MYSQL  ·  PRIVATE SUBNETS  ·  MULTI-AZ OPTION',
    infraNodes: ['PUBLIC ALB', 'AZ-1 · NGINX', 'AZ-2 · NGINX', 'PRIVATE RDS MYSQL'],
    infraFooter: 'AWS VPC  ·  TERRAFORM IAC  ·  ANSIBLE  ·  NGINX',
  },
}

const textureCache = new Map<string, HTMLCanvasElement[]>()

function renderPlateTextures(profileId = 'overview'): HTMLCanvasElement[] {
  const cached = textureCache.get(profileId)
  if (cached) return cached
  const preset = platePresets[profileId] ?? platePresets.overview
  const W = 960
  const H = 600
  const canvases: HTMLCanvasElement[] = []

  const drawFrameChrome = (
    ctx: CanvasRenderingContext2D,
    code: string,
    label: string,
    accentHex = '#edbf77'
  ) => {
    ctx.clearRect(0, 0, W, H)

    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#17212b')
    bg.addColorStop(0.55, '#111921')
    bg.addColorStop(1, '#0c1218')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Subtle schematic micro-grid
    ctx.strokeStyle = 'rgba(200, 220, 236, 0.04)'
    ctx.lineWidth = 1
    for (let x = 60; x < W; x += 60) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    for (let y = 60; y < H; y += 60) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }

    // L-bracket corner reticles
    ctx.strokeStyle = 'rgba(237, 191, 119, 0.58)'
    ctx.lineWidth = 3
    const m = 24
    const arm = 26
    const corners: [number, number, number, number][] = [
      [m, m, 1, 1],
      [W - m, m, -1, 1],
      [m, H - m, 1, -1],
      [W - m, H - m, -1, -1],
    ]
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath()
      ctx.moveTo(cx, cy + dy * arm)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx + dx * arm, cy)
      ctx.stroke()
    }

    // Layer title strip
    ctx.fillStyle = accentHex
    ctx.font = '700 26px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(`${code} // ${label}`, 58, 76)

    // Right status indicator dots
    ctx.fillStyle = 'rgba(237, 191, 119, 0.72)'
    ctx.beginPath()
    ctx.arc(W - 114, 67, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(204, 219, 228, 0.25)'
    ctx.beginPath()
    ctx.arc(W - 92, 67, 5, 0, Math.PI * 2)
    ctx.arc(W - 70, 67, 5, 0, Math.PI * 2)
    ctx.fill()

    // Thin divider rule
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(58, 102)
    ctx.lineTo(W - 58, 102)
    ctx.stroke()
  }

  // Layer 01: ML Models & Vision (ROC curve + confusion calibration + Landmark nodes)
  {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    drawFrameChrome(ctx, '01', 'MODELS & VISION')

    // Plot area card
    ctx.fillStyle = 'rgba(9, 14, 19, 0.65)'
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.lineWidth = 1.5
    ctx.fillRect(58, 134, 490, 326)
    ctx.strokeRect(58, 134, 490, 326)

    // Axis ticks & chance diagonal
    ctx.setLineDash([7, 7])
    ctx.strokeStyle = 'rgba(204, 219, 228, 0.22)'
    ctx.beginPath()
    ctx.moveTo(92, 424)
    ctx.lineTo(516, 168)
    ctx.stroke()
    ctx.setLineDash([])

    // ROC Curve gradient area + glow stroke
    const pts: [number, number][] = [
      [92, 424],
      [112, 278],
      [152, 214],
      [216, 184],
      [310, 173],
      [418, 169],
      [516, 168],
    ]
    const areaGrad = ctx.createLinearGradient(0, 168, 0, 424)
    areaGrad.addColorStop(0, 'rgba(237, 191, 119, 0.34)')
    areaGrad.addColorStop(1, 'rgba(237, 191, 119, 0.02)')
    ctx.fillStyle = areaGrad
    ctx.beginPath()
    ctx.moveTo(92, 424)
    for (const [px, py] of pts) ctx.lineTo(px, py)
    ctx.lineTo(516, 424)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = '#edbf77'
    ctx.lineWidth = 4.5
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1])
    ctx.stroke()

    for (const [px, py] of pts.slice(1, 5)) {
      ctx.fillStyle = '#0f171e'
      ctx.strokeStyle = '#f8d59a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(px, py, 6.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }

    ctx.fillStyle = '#f4f2ec'
    ctx.font = '700 24px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.metricsPrimary.title, 112, 198)
    ctx.fillStyle = 'rgba(202, 214, 219, 0.7)'
    ctx.font = '600 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.metricsPrimary.value, 112, 404)

    // Right metric readout cards
    const cards = preset.metricsPrimary.cards
    cards.forEach((item, idx) => {
      const y = 134 + idx * 116
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
      ctx.lineWidth = 1.5
      ctx.fillRect(574, y, 328, 94)
      ctx.strokeRect(574, y, 328, 94)

      ctx.fillStyle = '#9aaeb9'
      ctx.font = '600 17px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(item.k, 594, y + 32)
      ctx.fillStyle = '#f4f2ec'
      ctx.font = '700 24px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(item.v, 594, y + 66)

      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
      ctx.fillRect(594, y + 77, 286, 5)
      ctx.fillStyle = '#edbf77'
      ctx.fillRect(594, y + 77, 286 * item.fill, 5)
    })

    // Footer tags
    ctx.fillStyle = 'rgba(237, 191, 119, 0.86)'
    ctx.font = '600 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.metricsPrimary.footer, 58, 520)
    canvases.push(c)
  }

  // Layer 02: Services & Engine (API Contract Table like reference stack-mid)
  {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    drawFrameChrome(ctx, '02', 'ENGINE & CONTRACTS')

    const rows = preset.routes
    rows.forEach((r, idx) => {
      const y = 136 + idx * 74
      ctx.fillStyle = r.hi ? 'rgba(237, 191, 119, 0.12)' : 'rgba(255, 255, 255, 0.03)'
      ctx.strokeStyle = r.hi ? 'rgba(237, 191, 119, 0.58)' : 'rgba(255, 255, 255, 0.09)'
      ctx.lineWidth = 1.5
      ctx.fillRect(58, y, 844, 58)
      ctx.strokeRect(58, y, 844, 58)

      ctx.fillStyle = r.hi ? '#edbf77' : '#d5e0e6'
      ctx.font = '700 22px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(r.m, 82, y + 37)

      ctx.fillStyle = '#f4f2ec'
      ctx.font = '500 23px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(r.path, 194, y + 37)

      ctx.fillStyle = r.hi ? '#edbf77' : '#9eb3bf'
      ctx.font = '700 21px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(r.code, 686, y + 37)
      ctx.fillText(r.ms, 796, y + 37)
    })

    ctx.fillStyle = 'rgba(202, 214, 219, 0.78)'
    ctx.font = '600 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.routesFooter, 58, 536)
    canvases.push(c)
  }

  // Layer 03: Memory & Persistence (Rings + Schema grid)
  {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    drawFrameChrome(ctx, '03', 'MEMORY & SCHEMAS')

    const rings = preset.rings
    for (const rg of rings) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.arc(rg.cx, 206, 56, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = '#edbf77'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.arc(rg.cx, 206, 56, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * rg.frac)
      ctx.stroke()

      ctx.fillStyle = '#f4f2ec'
      ctx.font = '700 22px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(rg.val, rg.cx, 212)
      ctx.fillStyle = '#9aaeb9'
      ctx.font = '600 16px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(rg.sub, rg.cx, 290)
    }
    ctx.textAlign = 'left'

    // Highlighted schema table block
    const cols = preset.cols
    cols.forEach((name, idx) => {
      const x = 66 + idx * 212
      const activeCol = idx === 1
      ctx.fillStyle = activeCol ? 'rgba(237, 191, 119, 0.12)' : 'rgba(255, 255, 255, 0.03)'
      ctx.strokeStyle = activeCol ? '#edbf77' : 'rgba(255, 255, 255, 0.12)'
      ctx.lineWidth = 2
      ctx.fillRect(x, 326, 192, 178)
      ctx.strokeRect(x, 326, 192, 178)

      ctx.fillStyle = activeCol ? '#edbf77' : '#d8e3e8'
      ctx.font = '700 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.fillText(name, x + 16, 360)

      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = activeCol ? 'rgba(237, 191, 119, 0.55)' : 'rgba(200, 215, 225, 0.25)'
        ctx.fillRect(x + 16, 382 + b * 28, 128 - ((b * 19 + idx * 11) % 36), 14)
      }
    })

    ctx.fillStyle = 'rgba(202, 214, 219, 0.78)'
    ctx.font = '600 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.memoryFooter, 58, 542)
    canvases.push(c)
  }

  // Layer 04: Bedrock & Cloud (2-AZ VPC Circuit Topology)
  {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    drawFrameChrome(ctx, '04', 'BEDROCK & CLOUD')

    // Circuit trace connections
    const drawTrace = (pts: [number, number][], amber = false) => {
      ctx.strokeStyle = amber ? 'rgba(237, 191, 119, 0.85)' : 'rgba(180, 200, 215, 0.34)'
      ctx.lineWidth = amber ? 3.5 : 2.5
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1])
      ctx.stroke()
    }

    // Two AZ zones bounding frames
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.setLineDash([8, 6])
    ctx.strokeRect(72, 232, 384, 232)
    ctx.strokeRect(504, 232, 384, 232)
    ctx.setLineDash([])

    drawTrace([
      [480, 178],
      [480, 214],
      [264, 214],
      [264, 266],
    ], true)
    drawTrace([
      [480, 214],
      [696, 214],
      [696, 266],
    ], true)
    drawTrace([
      [264, 326],
      [264, 384],
      [480, 384],
      [480, 412],
    ], false)
    drawTrace([
      [696, 326],
      [696, 384],
      [480, 384],
    ], false)

    const drawNode = (
      x: number,
      y: number,
      w: number,
      h: number,
      title: string,
      hi = false
    ) => {
      ctx.fillStyle = hi ? 'rgba(237, 191, 119, 0.15)' : '#101820'
      ctx.strokeStyle = hi ? '#edbf77' : 'rgba(255, 255, 255, 0.25)'
      ctx.lineWidth = 2.5
      ctx.fillRect(x - w / 2, y - h / 2, w, h)
      ctx.strokeRect(x - w / 2, y - h / 2, w, h)
      ctx.fillStyle = '#f4f2ec'
      ctx.font = '700 20px ui-monospace, "Cascadia Mono", Consolas, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(title, x, y + 7)
      ctx.textAlign = 'left'
    }

    drawNode(480, 152, 250, 52, preset.infraNodes[0], true)
    drawNode(176, 152, 166, 46, 'BASTION / EDGE', false)
    drawTrace([
      [176, 175],
      [176, 294],
      [148, 294],
    ], false)

    drawNode(264, 294, 250, 54, preset.infraNodes[1], false)
    drawNode(696, 294, 250, 54, preset.infraNodes[2], false)
    drawNode(480, 434, 304, 56, preset.infraNodes[3], true)

    ctx.fillStyle = '#9aaeb9'
    ctx.font = '600 17px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText('ZONE A', 92, 260)
    ctx.fillText('ZONE B', 524, 260)

    ctx.fillStyle = 'rgba(202, 214, 219, 0.78)'
    ctx.font = '600 18px ui-monospace, "Cascadia Mono", Consolas, monospace'
    ctx.fillText(preset.infraFooter, 58, 542)
    canvases.push(c)
  }

  textureCache.set(profileId, canvases)
  return canvases
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  u2: number,
  v2: number
) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(sx0, sy0)
  ctx.lineTo(sx1, sy1)
  ctx.lineTo(sx2, sy2)
  ctx.closePath()
  ctx.clip()

  const denom = (u0 - u2) * (v1 - v2) - (u1 - u2) * (v0 - v2)
  if (Math.abs(denom) < 1e-6) {
    ctx.restore()
    return
  }
  const a = ((sx0 - sx2) * (v1 - v2) - (sx1 - sx2) * (v0 - v2)) / denom
  const b = ((sy0 - sy2) * (v1 - v2) - (sy1 - sy2) * (v0 - v2)) / denom
  const c = ((u0 - u2) * (sx1 - sx2) - (u1 - u2) * (sx0 - sx2)) / denom
  const d = ((u0 - u2) * (sy1 - sy2) - (u1 - u2) * (sy0 - sy2)) / denom
  const e = sx2 - a * u2 - c * v2
  const f = sy2 - b * u2 - d * v2

  ctx.transform(a, b, c, d, e, f)
  ctx.drawImage(img, 0, 0)
  ctx.restore()
}

function drawProjectedTexture(
  ctx: CanvasRenderingContext2D,
  tex: HTMLCanvasElement,
  yTop: number,
  cam: Camera,
  alpha: number
) {
  const cols = 7
  const rows = 5
  const tw = tex.width
  const th = tex.height

  const grid: ProjPt[][] = []
  for (let r = 0; r <= rows; r++) {
    const line: ProjPt[] = []
    const v = r / rows
    const z = -SCREEN_HD + v * SCREEN_HD * 2
    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      const x = -SCREEN_HW + u * SCREEN_HW * 2
      line.push(projectPoint({ x, y: yTop + 0.002, z }, cam))
    }
    grid.push(line)
  }

  ctx.save()
  ctx.globalAlpha = alpha
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p00 = grid[r][c]
      const p10 = grid[r][c + 1]
      const p01 = grid[r + 1][c]
      const p11 = grid[r + 1][c + 1]

      const u0 = (c / cols) * tw
      const u1 = ((c + 1) / cols) * tw
      const v0 = (r / rows) * th
      const v1 = ((r + 1) / rows) * th

      // Slightly expand vertices around triangle center to eliminate hairline seams between adjacent quads
      const expand = (
        ax: number,
        ay: number,
        bx: number,
        by: number,
        cx: number,
        cy: number
      ): [number, number, number, number, number, number] => {
        const mx = (ax + bx + cx) / 3
        const my = (ay + by + cy) / 3
        const push = 0.45
        const pushPt = (px: number, py: number): [number, number] => {
          const dx = px - mx
          const dy = py - my
          const len = Math.hypot(dx, dy) || 1
          return [px + (dx / len) * push, py + (dy / len) * push]
        }
        const [e0x, e0y] = pushPt(ax, ay)
        const [e1x, e1y] = pushPt(bx, by)
        const [e2x, e2y] = pushPt(cx, cy)
        return [e0x, e0y, e1x, e1y, e2x, e2y]
      }

      const [t1x0, t1y0, t1x1, t1y1, t1x2, t1y2] = expand(
        p00.x,
        p00.y,
        p10.x,
        p10.y,
        p11.x,
        p11.y
      )
      drawTexturedTriangle(
        ctx,
        tex,
        t1x0,
        t1y0,
        t1x1,
        t1y1,
        t1x2,
        t1y2,
        u0,
        v0,
        u1,
        v0,
        u1,
        v1
      )

      const [t2x0, t2y0, t2x1, t2y1, t2x2, t2y2] = expand(
        p00.x,
        p00.y,
        p11.x,
        p11.y,
        p01.x,
        p01.y
      )
      drawTexturedTriangle(
        ctx,
        tex,
        t2x0,
        t2y0,
        t2x1,
        t2y1,
        t2x2,
        t2y2,
        u0,
        v0,
        u1,
        v1,
        u0,
        v1
      )
    }
  }
  ctx.restore()
}

function pointInPolygon(x: number, y: number, poly: { x: number; y: number }[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x
    const yi = poly[i].y
    const xj = poly[j].x
    const yj = poly[j].y
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-6) + xi
    if (intersect) inside = !inside
  }
  return inside
}

export default function StackScene3D({
  layers,
  active,
  progress,
  profileId = 'overview',
  calm = false,
  explode = null,
  orbitYawDeg = 0,
  orbitPitchDeg = 0,
  tracing = false,
  tracePhase = 0,
  onOrbitChange,
  onSelect,
}: StackScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hitPolysRef = useRef<{ index: number; poly: { x: number; y: number }[] }[]>([])

  const activeRef = useRef(active)
  const progressRef = useRef(progress)
  const profileIdRef = useRef(profileId)
  const calmRef = useRef(calm)
  const explodeRef = useRef(explode)
  const orbitYawRef = useRef((orbitYawDeg * Math.PI) / 180)
  const orbitPitchRef = useRef((orbitPitchDeg * Math.PI) / 180)
  const tracingRef = useRef(tracing)
  const tracePhaseRef = useRef(tracePhase)
  activeRef.current = active
  progressRef.current = progress
  profileIdRef.current = profileId
  calmRef.current = calm
  explodeRef.current = explode
  orbitYawRef.current = (orbitYawDeg * Math.PI) / 180
  orbitPitchRef.current = (orbitPitchDeg * Math.PI) / 180
  tracingRef.current = tracing
  tracePhaseRef.current = tracePhase
  const triggerRedrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    triggerRedrawRef.current()
  }, [active, progress, profileId, calm, explode, orbitYawDeg, orbitPitchDeg, tracing, tracePhase])

  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const onOrbitRef = useRef(onOrbitChange)
  onOrbitRef.current = onOrbitChange

  const [hovered, setHovered] = useState<number | null>(null)
  const hoveredRef = useRef<number | null>(null)
  hoveredRef.current = hovered

  const animRef = useRef({
    activeSmooth: active,
    progressSmooth: progress,
    explodeSmooth: explode ?? progress,
    hoverSmooth: [0, 0, 0, 0],
    yawBias: 0,
    pitchBias: 0,
    yawHover: 0,
    pitchHover: 0,
    time: 0,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const getTextures = () => renderPlateTextures(profileIdRef.current)
    const packets = createPackets()
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = 0
    let height = 0
    let dpr = 1
    let visible = false
    let raf = 0
    let lastTs = performance.now()

    const resize = () => {
      const rect = host.getBoundingClientRect()
      width = Math.max(260, Math.round(rect.width))
      height = Math.max(300, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    const computeLayerY = (index: number, activeS: number, sepS: number): number[] => {
      const clampedSep = Math.max(0, Math.min(1, sepS))
      const baseGap = 0.44 + clampedSep * 0.56
      const gaps = [baseGap, baseGap, baseGap]
      for (let g = 0; g < 3; g++) {
        // Expand gaps immediately surrounding the focused active layer
        const proximity = Math.max(0, 1 - Math.abs(g + 0.5 - activeS) * 0.92)
        gaps[g] += proximity * 0.2
      }
      const ys = [0, 0, 0, 0]
      ys[1] = ys[0] - gaps[0]
      ys[2] = ys[1] - gaps[1]
      ys[3] = ys[2] - gaps[2]
      const mid = (ys[0] + ys[3]) * 0.5
      for (let k = 0; k < 4; k++) ys[k] -= mid
      return index >= 0 ? ys : ys
    }

    const drawPacket = (p: DataPacket, yWorld: number, cam: Camera, opacity: number) => {
      if (opacity <= 0.02) return
      const s = p.size
      const top = projectPoint({ x: p.x, y: yWorld + s, z: p.z }, cam)
      const side = projectPoint({ x: p.x + s, y: yWorld, z: p.z }, cam)
      const pxS = Math.max(3.5, Math.abs(side.x - top.x) * 1.45)

      ctx.save()
      ctx.globalAlpha = opacity

      // Soft warm ambient halo
      const halo = ctx.createRadialGradient(top.x, top.y, 0.5, top.x, top.y, pxS * 2.6)
      halo.addColorStop(0, p.amber ? 'rgba(245, 174, 82, 0.55)' : 'rgba(130, 195, 236, 0.4)')
      halo.addColorStop(1, 'rgba(245, 174, 82, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(top.x, top.y, pxS * 2.6, 0, Math.PI * 2)
      ctx.fill()

      // Crisp 3D data block with hot specular center
      ctx.fillStyle = p.amber ? '#f5b056' : '#89c4e8'
      ctx.beginPath()
      ctx.roundRect(top.x - pxS * 0.55, top.y - pxS * 0.55, pxS * 1.1, pxS * 1.1, 1.4)
      ctx.fill()

      ctx.fillStyle = p.amber ? '#ffe6ba' : '#dff1fc'
      ctx.fillRect(top.x - pxS * 0.25, top.y - pxS * 0.25, pxS * 0.5, pxS * 0.5)

      ctx.restore()
    }

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) * 0.001))
      lastTs = ts

      const st = animRef.current
      const reduced = reducedQuery.matches || calmRef.current

      const ease = reduced ? 1 : 1 - Math.exp(-8.5 * dt)
      st.activeSmooth += (activeRef.current - st.activeSmooth) * ease
      st.progressSmooth += (progressRef.current - st.progressSmooth) * ease
      const targetExplode =
        explodeRef.current !== null ? explodeRef.current : 0.34 + st.progressSmooth * 0.38
      st.explodeSmooth += (targetExplode - st.explodeSmooth) * ease

      const targetYaw = orbitYawRef.current + st.yawHover
      const targetPitch = orbitPitchRef.current + st.pitchHover
      st.yawBias += (targetYaw - st.yawBias) * (reduced ? 1 : 1 - Math.exp(-9 * dt))
      st.pitchBias += (targetPitch - st.pitchBias) * (reduced ? 1 : 1 - Math.exp(-9 * dt))
      for (let i = 0; i < 4; i++) {
        const targetH = hoveredRef.current === i ? 1 : 0
        st.hoverSmooth[i] += (targetH - st.hoverSmooth[i]) * (reduced ? 1 : 1 - Math.exp(-10 * dt))
      }

      if (!reduced) {
        st.time += dt
      }

      const subtleBreath = reduced ? 0 : Math.sin(st.time * 0.7) * 0.02
      const cam: Camera = {
        yaw: -0.49 + st.progressSmooth * 0.07 + st.yawBias + subtleBreath,
        pitch: 0.43 + st.pitchBias,
        dist: 6.25,
        cx: width * 0.5,
        cy: height * 0.51,
        scale: Math.min(width * 1.24, height * 1.4),
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.clearRect(0, 0, width, height)

      const ys = computeLayerY(0, st.activeSmooth, st.explodeSmooth)
      const topY = ys[0] + 0.16
      const botY = ys[3] - SLAB_H - 0.16

      // Radial studio backlight glow centered behind stack
      const bgGlow = ctx.createRadialGradient(
        width * 0.52,
        height * 0.48,
        width * 0.04,
        width * 0.52,
        height * 0.48,
        width * 0.52
      )
      bgGlow.addColorStop(0, 'rgba(237, 191, 119, 0.085)')
      bgGlow.addColorStop(0.5, 'rgba(34, 52, 68, 0.12)')
      bgGlow.addColorStop(1, 'rgba(12, 20, 28, 0)')
      ctx.fillStyle = bgGlow
      ctx.fillRect(0, 0, width, height)

      // Outer 3D Wireframe Bounding Rack Cage (Back Guide Rails)
      const cageW = SLAB_HW + 0.14
      const cageD = SLAB_HD + 0.14
      const cageCorners = [
        { x: -cageW, z: -cageD },
        { x: cageW, z: -cageD },
        { x: cageW, z: cageD },
        { x: -cageW, z: cageD },
      ]

      // Draw faint vertical telemetry conduits connecting plate anchors + live trace bus
      const conduitPts = [
        { x: -0.92, z: -0.5 },
        { x: 0.92, z: -0.5 },
        { x: -0.92, z: 0.5 },
        { x: 0.92, z: 0.5 },
      ]
      ctx.save()
      ctx.strokeStyle = tracingRef.current
        ? 'rgba(237, 191, 119, 0.32)'
        : 'rgba(237, 191, 119, 0.11)'
      ctx.lineWidth = tracingRef.current ? 1.5 : 1
      ctx.setLineDash([4, 6])
      for (const cp of conduitPts) {
        const pT = projectPoint({ x: cp.x, y: ys[0], z: cp.z }, cam)
        const pB = projectPoint({ x: cp.x, y: ys[3], z: cp.z }, cam)
        ctx.beginPath()
        ctx.moveTo(pT.x, pT.y)
        ctx.lineTo(pB.x, pB.y)
        ctx.stroke()
      }
      ctx.restore()

      if (tracingRef.current) {
        const hopIndex = Math.max(0, Math.min(3, Math.floor(tracePhaseRef.current)))
        const pulseY = ys[hopIndex] + 0.04
        for (const cp of conduitPts) {
          drawPacket(
            {
              x: cp.x,
              z: cp.z,
              yNorm: 0.5,
              speed: 0.5,
              size: 0.046,
              phase: 0,
              amber: true,
            },
            pulseY,
            cam,
            0.96,
          )
        }
      }

      // Draw subtle outer vertical rack corner guides
      ctx.save()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
      ctx.lineWidth = 1
      for (const cc of cageCorners) {
        const pT = projectPoint({ x: cc.x, y: topY, z: cc.z }, cam)
        const pB = projectPoint({ x: cc.x, y: botY, z: cc.z }, cam)
        ctx.beginPath()
        ctx.moveTo(pT.x, pT.y)
        ctx.lineTo(pB.x, pB.y)
        ctx.stroke()
      }
      ctx.restore()

      // Update hit polygons back-to-front then reverse for front-to-back hit testing
      const newHits: { index: number; poly: { x: number; y: number }[] }[] = []

      // Render layers strictly bottom-to-top (3 -> 2 -> 1 -> 0) with true interleaved particle occlusion
      for (let idx = layers.length - 1; idx >= 0; idx--) {
        const yTop = ys[idx] + st.hoverSmooth[idx] * 0.035
        const yBot = yTop - SLAB_H
        const focusStrength = Math.max(0, 1 - Math.abs(idx - st.activeSmooth) * 1.15)
        const isActive = idx === activeRef.current

        // Draw rising data packets strictly inside the air gap directly below slab idx (between idx and idx+1)
        if (idx < layers.length - 1) {
          const gapLow = ys[idx + 1] + 0.04
          const gapHigh = yBot - 0.04
          if (gapHigh > gapLow) {
            for (const pkt of packets) {
              if (pkt.phase !== idx) continue
              const u = (pkt.yNorm + (reduced ? 0.28 : st.time * pkt.speed)) % 1
              const worldY = gapLow + u * (gapHigh - gapLow)
              const fadeEdge = Math.min(u / 0.16, (1 - u) / 0.16, 1)
              drawPacket(pkt, worldY, cam, fadeEdge * 0.94)
            }
          }
        }

        // Faint horizontal wireframe slice on rack cage at every level
        ctx.save()
        ctx.strokeStyle =
          focusStrength > 0.35
            ? `rgba(237, 191, 119, ${0.18 + focusStrength * 0.25})`
            : 'rgba(255, 255, 255, 0.08)'
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let c = 0; c < cageCorners.length; c++) {
          const p = projectPoint({ x: cageCorners[c].x, y: yTop, z: cageCorners[c].z }, cam)
          if (c === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        ctx.closePath()
        ctx.stroke()
        ctx.restore()

        // Project top & bottom perimeters
        const topPts: ProjPt[] = []
        const botPts: ProjPt[] = []
        const bevPts: ProjPt[] = []
        for (const s of SLAB_PERIMETER) {
          topPts.push(projectPoint({ x: s.x, y: yTop, z: s.z }, cam))
          bevPts.push(projectPoint({ x: s.x, y: yTop - BEVEL_H, z: s.z }, cam))
          botPts.push(projectPoint({ x: s.x, y: yBot, z: s.z }, cam))
        }

        // Cast underside shadow beneath bottom of this slab
        const shadowCenter = projectPoint({ x: 0.06, y: yBot - 0.14, z: 0.06 }, cam)
        const shadowR = projectPoint({ x: SLAB_HW * 1.16, y: yBot - 0.14, z: 0 }, cam)
        const rx = Math.abs(shadowR.x - shadowCenter.x)
        const ry = rx * 0.44
        if (rx > 8) {
          ctx.save()
          ctx.translate(shadowCenter.x, shadowCenter.y)
          ctx.scale(1, ry / rx)
          const shGrad = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx)
          shGrad.addColorStop(
            0,
            isActive ? 'rgba(4, 7, 11, 0.72)' : 'rgba(4, 7, 11, 0.56)'
          )
          shGrad.addColorStop(
            0.7,
            isActive ? 'rgba(237, 191, 119, 0.08)' : 'rgba(4, 7, 11, 0.18)'
          )
          shGrad.addColorStop(1, 'rgba(4, 7, 11, 0)')
          ctx.fillStyle = shGrad
          ctx.beginPath()
          ctx.arc(0, 0, rx, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        // Draw extruded solid 3D bezel & chassis skirt for front-facing segments
        const lightX = -0.66
        const lightZ = 0.75
        for (let k = 0; k < SLAB_PERIMETER.length; k++) {
          const next = (k + 1) % SLAB_PERIMETER.length
          const s0 = SLAB_PERIMETER[k]
          const s1 = SLAB_PERIMETER[next]
          const midNx = (s0.nx + s1.nx) * 0.5
          const midNz = (s0.nz + s1.nz) * 0.5
          if (viewNormalZ(midNx, midNz, cam) <= -0.14) continue

          // Directional lighting + Fresnel metallic sheen along beveled corner radii
          const ndotl = Math.max(0, midNx * lightX + midNz * lightZ)
          const rimCatch = Math.pow(Math.max(0, 1 - Math.abs(midNx * 0.38 + midNz * 0.92)), 2.2)

          const baseLit = 14 + ndotl * 46 + rimCatch * 24 + focusStrength * 14
          const rSkirt = Math.round(baseLit + (isActive ? ndotl * 14 : 0))
          const gSkirt = Math.round(baseLit * 1.07 + (isActive ? ndotl * 8 : 0))
          const bSkirt = Math.round(baseLit * 1.18)

          // Lower solid skirt (with same-color micro-stroke to eliminate Canvas sub-pixel seams)
          const skirtCol = `rgb(${Math.min(255, rSkirt)}, ${Math.min(255, gSkirt)}, ${Math.min(255, bSkirt)})`
          ctx.fillStyle = skirtCol
          ctx.strokeStyle = skirtCol
          ctx.lineWidth = 0.85
          ctx.beginPath()
          ctx.moveTo(bevPts[k].x, bevPts[k].y)
          ctx.lineTo(bevPts[next].x, bevPts[next].y)
          ctx.lineTo(botPts[next].x, botPts[next].y)
          ctx.lineTo(botPts[k].x, botPts[k].y)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()

          // Upper machined specular bevel rim (bright brushed highlight wrapping corners)
          const bevBoost = 28 + ndotl * 92 + focusStrength * 26
          const br = Math.round(
            Math.min(255, bevBoost + (focusStrength > 0.4 ? focusStrength * 52 * ndotl : 0))
          )
          const bg = Math.round(
            Math.min(255, bevBoost * 1.06 + (focusStrength > 0.4 ? focusStrength * 28 * ndotl : 0))
          )
          const bb = Math.round(Math.min(255, bevBoost * 1.18))
          const bevCol = `rgb(${br}, ${bg}, ${bb})`
          ctx.fillStyle = bevCol
          ctx.strokeStyle = bevCol
          ctx.lineWidth = 0.85
          ctx.beginPath()
          ctx.moveTo(topPts[k].x, topPts[k].y)
          ctx.lineTo(topPts[next].x, topPts[next].y)
          ctx.lineTo(bevPts[next].x, bevPts[next].y)
          ctx.lineTo(bevPts[k].x, bevPts[k].y)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
        }

        // Top deck metallic chassis fill
        ctx.save()
        ctx.beginPath()
        for (let k = 0; k < topPts.length; k++) {
          if (k === 0) ctx.moveTo(topPts[k].x, topPts[k].y)
          else ctx.lineTo(topPts[k].x, topPts[k].y)
        }
        ctx.closePath()

        const deckTL = projectPoint({ x: -SLAB_HW, y: yTop, z: SLAB_HD }, cam)
        const deckBR = projectPoint({ x: SLAB_HW, y: yTop, z: -SLAB_HD }, cam)
        const deckGrad = ctx.createLinearGradient(deckTL.x, deckTL.y, deckBR.x, deckBR.y)
        deckGrad.addColorStop(0, focusStrength > 0.3 ? '#25313e' : '#1b242e')
        deckGrad.addColorStop(0.5, '#131b23')
        deckGrad.addColorStop(1, '#0b1016')
        ctx.fillStyle = deckGrad
        ctx.fill()

        // Specular catchlight around top rim
        const rimGrad = ctx.createLinearGradient(deckTL.x, deckTL.y, deckBR.x, deckBR.y)
        rimGrad.addColorStop(
          0,
          isActive ? 'rgba(237, 191, 119, 0.72)' : 'rgba(218, 232, 245, 0.34)'
        )
        rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)')
        rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)')
        ctx.strokeStyle = rimGrad
        ctx.lineWidth = isActive ? 1.8 : 1.15
        ctx.stroke()
        ctx.restore()

        // Inner recessed glass screen area
        const scrQuad = [
          projectPoint({ x: -SCREEN_HW, y: yTop + 0.002, z: -SCREEN_HD }, cam),
          projectPoint({ x: SCREEN_HW, y: yTop + 0.002, z: -SCREEN_HD }, cam),
          projectPoint({ x: SCREEN_HW, y: yTop + 0.002, z: SCREEN_HD }, cam),
          projectPoint({ x: -SCREEN_HW, y: yTop + 0.002, z: SCREEN_HD }, cam),
        ]

        // Project crisp 960x600 telemetry canvas texture onto perspective surface
        drawProjectedTexture(
          ctx,
          getTextures()[idx],
          yTop,
          cam,
          isActive ? 0.98 : 0.62 + focusStrength * 0.25 + st.hoverSmooth[idx] * 0.18
        )

        // Subtle glass specular sweep over embedded display
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(scrQuad[0].x, scrQuad[0].y)
        ctx.lineTo(scrQuad[1].x, scrQuad[1].y)
        ctx.lineTo(scrQuad[2].x, scrQuad[2].y)
        ctx.lineTo(scrQuad[3].x, scrQuad[3].y)
        ctx.closePath()
        const glassSheen = ctx.createLinearGradient(
          scrQuad[3].x,
          scrQuad[3].y,
          scrQuad[1].x,
          scrQuad[1].y
        )
        glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0.075)')
        glassSheen.addColorStop(0.38, 'rgba(255, 255, 255, 0.015)')
        glassSheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)')
        glassSheen.addColorStop(1, 'rgba(255, 255, 255, 0.04)')
        ctx.fillStyle = glassSheen
        ctx.fill()

        ctx.strokeStyle = isActive
          ? 'rgba(237, 191, 119, 0.42)'
          : 'rgba(255, 255, 255, 0.12)'
        ctx.lineWidth = 1.1
        ctx.stroke()
        ctx.restore()

        // Active extruded amber CAD wireframe bounding prism around focused layer
        if (focusStrength > 0.12) {
          const padX = SLAB_HW + 0.075
          const padZ = SLAB_HD + 0.075
          const fyT = yTop + 0.032
          const fyB = yBot - 0.028
          const topWire = [
            projectPoint({ x: -padX, y: fyT, z: -padZ }, cam),
            projectPoint({ x: padX, y: fyT, z: -padZ }, cam),
            projectPoint({ x: padX, y: fyT, z: padZ }, cam),
            projectPoint({ x: -padX, y: fyT, z: padZ }, cam),
          ]
          const botWire = [
            projectPoint({ x: -padX, y: fyB, z: -padZ }, cam),
            projectPoint({ x: padX, y: fyB, z: -padZ }, cam),
            projectPoint({ x: padX, y: fyB, z: padZ }, cam),
            projectPoint({ x: -padX, y: fyB, z: padZ }, cam),
          ]

          ctx.save()
          ctx.strokeStyle = `rgba(237, 191, 119, ${0.86 * focusStrength})`
          ctx.shadowColor = 'rgba(237, 191, 119, 0.5)'
          ctx.shadowBlur = 10 * focusStrength
          ctx.lineWidth = 1.45

          const strokeLoop = (pts: ProjPt[]) => {
            ctx.beginPath()
            for (let m = 0; m < pts.length; m++) {
              if (m === 0) ctx.moveTo(pts[m].x, pts[m].y)
              else ctx.lineTo(pts[m].x, pts[m].y)
            }
            ctx.closePath()
            ctx.stroke()
          }
          strokeLoop(topWire)
          strokeLoop(botWire)
          for (let m = 0; m < 4; m++) {
            ctx.beginPath()
            ctx.moveTo(topWire[m].x, topWire[m].y)
            ctx.lineTo(botWire[m].x, botWire[m].y)
            ctx.stroke()
          }
          ctx.restore()
        }

        // Record front-to-back hit polygon for click/hover picking
        newHits.push({
          index: idx,
          poly: topPts.map((pt) => ({ x: pt.x, y: pt.y })),
        })
      }

      // Upper glowing packets floating immediately above layer 01
      const crownLow = ys[0] + 0.04
      const crownHigh = topY + 0.14
      for (const pkt of packets) {
        if (pkt.phase !== 3) continue
        const u = (pkt.yNorm + (reduced ? 0.35 : st.time * pkt.speed)) % 1
        const worldY = crownLow + u * (crownHigh - crownLow)
        const fadeEdge = Math.min(u / 0.18, (1 - u) / 0.25, 1)
        drawPacket(pkt, worldY, cam, fadeEdge * 0.9)
      }

      // Reverse hit polygons so top-most visible layer gets priority
      hitPolysRef.current = newHits.reverse()
      ctx.restore()

      if (visible && !(reducedQuery.matches || calmRef.current)) {
        raf = window.requestAnimationFrame(renderFrame)
      }
    }

    triggerRedrawRef.current = () => {
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(renderFrame)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting)
        if (visible) {
          window.cancelAnimationFrame(raf)
          lastTs = performance.now()
          raf = window.requestAnimationFrame(renderFrame)
        }
      },
      { threshold: 0.01, rootMargin: '400px 0px' }
    )

    const ro = new ResizeObserver(() => {
      resize()
      if (visible) {
        window.cancelAnimationFrame(raf)
        raf = window.requestAnimationFrame(renderFrame)
      }
    })

    resize()
    observer.observe(host)
    ro.observe(host)
    // Draw a crisp initial frame after mount for full-page screenshots even when scrolled at top;
    // continuous particle/orbit rAF loop remains gated on `visible` via IntersectionObserver.
    raf = window.requestAnimationFrame(renderFrame)

    return () => {
      observer.disconnect()
      ro.disconnect()
      window.cancelAnimationFrame(raf)
    }
  }, [layers])

  const pickHitIndex = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    for (const hit of hitPolysRef.current) {
      if (pointInPolygon(x, y, hit.poly)) return hit.index
    }
    return null
  }

  return (
    <div ref={hostRef} className="stack-canvas-host" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className={`stack-canvas ${hovered !== null ? 'is-hover' : ''}`}
        onPointerDown={(e) => {
          const st = animRef.current
          st.dragging = true
          st.dragMoved = false
          st.lastX = e.clientX
          st.lastY = e.clientY
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const st = animRef.current
          if (st.dragging) {
            const dx = e.clientX - st.lastX
            const dy = e.clientY - st.lastY
            if (Math.abs(dx) + Math.abs(dy) > 3) st.dragMoved = true
            st.lastX = e.clientX
            st.lastY = e.clientY
            const nextYawDeg = Math.max(
              -36,
              Math.min(36, (orbitYawRef.current * 180) / Math.PI + dx * 0.34),
            )
            const nextPitchDeg = Math.max(
              -14,
              Math.min(16, (orbitPitchRef.current * 180) / Math.PI + dy * 0.28),
            )
            orbitYawRef.current = (nextYawDeg * Math.PI) / 180
            orbitPitchRef.current = (nextPitchDeg * Math.PI) / 180
            onOrbitRef.current?.(
              Math.round(nextYawDeg),
              Math.round(nextPitchDeg),
            )
            return
          }
          const canvas = canvasRef.current
          if (canvas) {
            const rect = canvas.getBoundingClientRect()
            const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
            const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
            st.yawHover = nx * 0.08
            st.pitchHover = ny * 0.05
          }
          const hit = pickHitIndex(e.clientX, e.clientY)
          if (hit !== hoveredRef.current) setHovered(hit)
        }}
        onPointerUp={(e) => {
          const st = animRef.current
          const wasDrag = st.dragMoved
          st.dragging = false
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId)
          }
          if (!wasDrag) {
            const hit = pickHitIndex(e.clientX, e.clientY)
            if (hit !== null) onSelectRef.current(hit)
          }
        }}
        onPointerLeave={() => {
          const st = animRef.current
          st.dragging = false
          st.yawHover = 0
          st.pitchHover = 0
          setHovered(null)
        }}
      />
      <div className="stack-scene-caption">
        <span>Drag to orbit · Click any board</span>
      </div>
    </div>
  )
}
