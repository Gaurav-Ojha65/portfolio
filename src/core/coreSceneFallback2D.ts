import type { StackProfileId, TraceStep } from './coreProfiles'

export type FallbackState = {
  activeLayer: number
  explode: number | null
  progress: number
  profileId: StackProfileId
  orbitYawDeg: number
  orbitPitchDeg: number
  tracing: boolean
  tracePhase: number
  traceOrder: readonly [TraceStep, TraceStep, TraceStep, TraceStep]
}

export function mountComputationalCoreFallback2D({
  canvas,
  initialState,
  onSelectLayer,
  onOrbitDrag,
}: {
  canvas: HTMLCanvasElement
  initialState: FallbackState
  onSelectLayer: (idx: number) => void
  onOrbitDrag: (yawDeg: number, pitchDeg: number) => void
}) {
  const ctx = canvas.getContext('2d')
  let state = { ...initialState }
  let width = 480
  let height = 380
  let dpr = Math.min(window.devicePixelRatio || 1, 2)
  let dragging = false
  let dragMoved = false
  let lastX = 0
  let lastY = 0
  let hitPolys: { idx: number; pts: [number, number][] }[] = []

  function project(x: number, y: number, z: number, yaw: number, pitch: number): [number, number] {
    const cy = Math.cos(yaw)
    const sy = Math.sin(yaw)
    const cp = Math.cos(pitch)
    const sp = Math.sin(pitch)
    const rx = x * cy - z * sy
    const rz = x * sy + z * cy
    const ry = y * cp - rz * sp
    const factor = Math.min(width / 3.45, height / (2.85 + Math.max(0, pitch - 0.46) * 1.8))
    return [width * 0.5 + rx * factor, height * 0.49 - ry * factor]
  }

  function draw() {
    if (!ctx) return
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const exp = state.explode !== null ? state.explode : 0.34 + state.progress * 0.38
    const yaw = -0.58 + (state.orbitYawDeg * Math.PI) / 180
    const pitch = 0.46 + (state.orbitPitchDeg * Math.PI) / 180
    const gap = 0.19 + exp * 0.32
    const ys = [1.5 * gap, 0.5 * gap, -0.5 * gap, -1.5 * gap]
    const hw = 1.32
    const hd = 0.92
    const hSlab = 0.095
    hitPolys = []

    const tracedLayer = state.tracing
      ? state.traceOrder[Math.min(3, Math.max(0, state.tracePhase))]?.layerIndex
      : -1

    const metal = ctx.createLinearGradient(width * 0.14, 0, width * 0.86, 0)
    for (const [stop, color] of [
      [0, '#604332'], [0.22, '#ffda99'], [0.3, '#483c35'],
      [0.59, '#908375'], [0.86, '#ffdfb4'], [1, '#493526'],
    ] as const) metal.addColorStop(stop, color)

    for (let i = 3; i >= 0; i--) {
      const yTop = ys[i]
      const yBot = yTop - hSlab
      const isAct = i === state.activeLayer
      const isTraced = i === tracedLayer
      const topCorners: [number, number][] = [
        project(-hw, yTop, -hd, yaw, pitch),
        project(hw, yTop, -hd, yaw, pitch),
        project(hw, yTop, hd, yaw, pitch),
        project(-hw, yTop, hd, yaw, pitch),
      ]
      const botCorners: [number, number][] = [
        project(-hw, yBot, -hd, yaw, pitch),
        project(hw, yBot, -hd, yaw, pitch),
        project(hw, yBot, hd, yaw, pitch),
        project(-hw, yBot, hd, yaw, pitch),
      ]

      // Front chamfered rim
      ctx.fillStyle = metal
      ctx.beginPath()
      ctx.moveTo(topCorners[3][0], topCorners[3][1])
      ctx.lineTo(topCorners[2][0], topCorners[2][1])
      ctx.lineTo(botCorners[2][0], botCorners[2][1])
      ctx.lineTo(botCorners[3][0], botCorners[3][1])
      ctx.closePath()
      ctx.fill()

      // Visible side rim
      ctx.fillStyle = metal
      ctx.beginPath()
      const [front, rear] = yaw < 0 ? [3, 0] : [2, 1]
      ctx.moveTo(...topCorners[front])
      ctx.lineTo(...topCorners[rear])
      ctx.lineTo(...botCorners[rear])
      ctx.lineTo(...botCorners[front])
      ctx.closePath()
      ctx.fill()

      // Top matte graphite surface
      ctx.fillStyle = isAct ? '#19242f' : '#121921'
      ctx.strokeStyle = isTraced
        ? '#f3ba66'
        : isAct
          ? 'rgba(237, 191, 119, 0.85)'
          : 'rgba(202, 214, 219, 0.25)'
      ctx.lineWidth = isAct || isTraced ? 2 : 1
      ctx.beginPath()
      ctx.moveTo(topCorners[0][0], topCorners[0][1])
      ctx.lineTo(topCorners[1][0], topCorners[1][1])
      ctx.lineTo(topCorners[2][0], topCorners[2][1])
      ctx.lineTo(topCorners[3][0], topCorners[3][1])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Draw the contacts and chip packages in the board's local plane.
      const [a, b, , d] = topCorners
      ctx.save()
      ctx.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], ...a)
      ctx.fillStyle = '#342821'
      ctx.fillRect(0.03, 0.04, 0.94, 0.92)
      ctx.fillStyle = '#171618'
      ctx.fillRect(0.04, 0.055, 0.92, 0.89)
      const copper = ctx.createLinearGradient(0, 0, 1, 0.2)
      copper.addColorStop(0, '#a8541e')
      copper.addColorStop(0.36, '#ffb460')
      copper.addColorStop(0.78, '#653217')
      copper.addColorStop(1, '#dc8740')
      ctx.fillStyle = copper
      for (const side of [0.12, 0.78]) {
        for (let j = 0; j < 14; j++) ctx.fillRect(0.12 + j * 0.056, side, 0.028, 0.09)
      }
      ctx.fillStyle = '#080b10'
      ctx.fillRect(0.11, 0.21, 0.78, 0.57)
      for (const x of [0.17, 0.54]) {
        ctx.fillStyle = copper
        ctx.fillRect(x, 0.27, 0.29, 0.42)
        ctx.fillStyle = '#1e1a19'
        for (let j = 0; j < 4; j++) {
          for (let k = 0; k < 3; k++) {
            ctx.fillRect(x + 0.005 + j * 0.071, 0.28 + k * 0.135, 0.068, 0.13)
          }
        }
      }
      ctx.fillStyle = isAct || isTraced ? '#ffd28b' : '#c56924'
      ctx.fillRect(0.21, 0.9, 0.58, 0.015)
      ctx.restore()
      hitPolys.unshift({ idx: i, pts: topCorners })
    }
    ctx.restore()
  }

  function inPoly(x: number, y: number, pts: [number, number][]) {
    let inside = false
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i]
      const [xj, yj] = pts[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-6) + xi) {
        inside = !inside
      }
    }
    return inside
  }

  const onDown = (e: PointerEvent) => {
    dragging = true
    dragMoved = false
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    if (Math.hypot(dx, dy) > 2.5) dragMoved = true
    lastX = e.clientX
    lastY = e.clientY
    onOrbitDrag(
      Math.round(Math.max(-42, Math.min(42, state.orbitYawDeg + dx * 0.28))),
      Math.round(Math.max(-18, Math.min(20, state.orbitPitchDeg + dy * 0.22))),
    )
  }
  const onUp = (e: PointerEvent) => {
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    if (dragging && !dragMoved) {
      const r = canvas.getBoundingClientRect()
      const hit = hitPolys.find((p) => inPoly(e.clientX - r.left, e.clientY - r.top, p.pts))
      if (hit) onSelectLayer(hit.idx)
    }
    dragging = false
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  draw()

  return {
    update(next: FallbackState) {
      state = { ...next }
      draw()
    },
    resize(w: number, h: number) {
      width = Math.max(240, Math.round(w))
      height = Math.max(260, Math.round(h))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      draw()
    },
    dispose() {
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
    },
  }
}
