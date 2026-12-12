import * as THREE from 'three'
import type { StackProfileId, TraceStep } from './coreProfiles'

export type CoreCalloutCoord = {
  xPct: number
  yPct: number
  layerIndex: number
} | null

export type CoreSceneState = {
  activeLayer: number
  selectedModuleId: string | null
  progress: number
  profileId: StackProfileId
  calm: boolean
  explode: number | null
  orbitYawDeg: number
  orbitPitchDeg: number
  tracing: boolean
  tracePaused?: boolean
  tracePhase: number
  traceOrder: readonly [TraceStep, TraceStep, TraceStep, TraceStep]
}

export type CoreSceneController = {
  update: (next: CoreSceneState) => void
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

// Locked winning finish uniting Study C crisp silver-titanium shoulders with Study B warm gap & rim bounce
const LOCKED_STUDY = {
  pcbHex: 0x13171d,
  pcbBgCss: '#12161c',
  titaniumHex: 0xcad2dc,
  bedrockRimHex: 0xb2bcc8,
  titaniumRoughness: 0.21,
  titaniumMetalness: 0.94,
  titaniumAnisotropy: 0.7,
  ceramicHex: 0x181c23,
  siliconHex: 0x1e2734,
  copperHex: 0xd48448,
  keyColor: 0xfbf7f0,
  keyIntensity: 2.58,
  fillColor: 0x86b8e0,
  fillIntensity: 1.24,
  rimColor: 0xe8993b,
  rimIntensity: 1.08,
  gapBounceIntensity: 1.25,
  backdropOpacity: 0.34,
  envOverhead: 0xf9fbff,
  envFill: 0x88b8e2,
  envRim: 0xe39940,
} as const

const TRAY_W = 2.74
const TRAY_D = 1.94
const DECK_W = 2.4
const DECK_D = 1.6
const LAYER_THICKNESS = [0.132, 0.132, 0.132, 0.174] as const

type MatrixSpec = {
  x: number
  y: number
  z: number
  sx: number
  sy: number
  sz: number
  ry?: number
}

// Deterministic pseudo-random helper for repeatable procedural textures
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function createBrushedMetalMaps(): {
  normalMap: THREE.DataTexture
  roughnessMap: THREE.DataTexture
} {
  const w = 256
  const h = 256
  const norm = new Uint8Array(w * h * 4)
  const rough = new Uint8Array(w * h * 4)

  // Smooth fine micro-anisotropic brushing grain (no coarse zebra striping in ExtrudeGeometry UVs)
  const rowBias = new Float32Array(h)
  for (let y = 0; y < h; y++) {
    rowBias[y] = (hash2d(y, 13.7) - 0.5) * 0.24
  }

  for (let y = 0; y < h; y++) {
    const prevY = (y - 1 + h) % h
    const nextY = (y + 1) % h
    const dy = (rowBias[nextY] - rowBias[prevY]) * 0.22
    for (let x = 0; x < w; x++) {
      const fine = (hash2d(x * 0.15, y) - 0.5) * 0.08
      const dx = fine * 0.18
      const nz = Math.sqrt(Math.max(0.01, 1 - dx * dx - dy * dy))
      const i = (y * w + x) * 4
      norm[i] = Math.round((dx * 0.5 + 0.5) * 255)
      norm[i + 1] = Math.round((dy * 0.5 + 0.5) * 255)
      norm[i + 2] = Math.round((nz * 0.5 + 0.5) * 255)
      norm[i + 3] = 255

      const rVal = Math.max(46, Math.min(92, Math.round((0.23 + rowBias[y] * 0.06 + fine * 0.04) * 255)))
      rough[i] = rVal
      rough[i + 1] = rVal
      rough[i + 2] = rVal
      rough[i + 3] = 255
    }
  }

  const normalMap = new THREE.DataTexture(norm, w, h, THREE.RGBAFormat)
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(0.75, 0.75)
  normalMap.needsUpdate = true

  const roughnessMap = new THREE.DataTexture(rough, w, h, THREE.RGBAFormat)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(0.75, 0.75)
  roughnessMap.needsUpdate = true

  return { normalMap, roughnessMap }
}

function createGraphiteMicroMaps(): {
  normalMap: THREE.DataTexture
  roughnessMap: THREE.DataTexture
} {
  const s = 128
  const norm = new Uint8Array(s * s * 4)
  const rough = new Uint8Array(s * s * 4)
  const heights = new Float32Array(s * s)

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const grain = hash2d(x, y)
      const weave = (Math.sin(x * 0.65) + Math.cos(y * 0.65)) * 0.14
      heights[y * s + x] = grain * 0.65 + weave
    }
  }

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const xm = (x - 1 + s) % s
      const xp = (x + 1) % s
      const ym = (y - 1 + s) % s
      const yp = (y + 1) % s
      const dx = (heights[y * s + xp] - heights[y * s + xm]) * 0.85
      const dy = (heights[yp * s + x] - heights[ym * s + x]) * 0.85
      const nz = Math.sqrt(Math.max(0.01, 1 - dx * dx - dy * dy))
      const i = (y * s + x) * 4
      norm[i] = Math.round((dx * 0.5 + 0.5) * 255)
      norm[i + 1] = Math.round((dy * 0.5 + 0.5) * 255)
      norm[i + 2] = Math.round((nz * 0.5 + 0.5) * 255)
      norm[i + 3] = 255

      const rv = Math.max(155, Math.min(235, Math.round((0.76 + (heights[y * s + x] - 0.3) * 0.16) * 255)))
      rough[i] = rv
      rough[i + 1] = rv
      rough[i + 2] = rv
      rough[i + 3] = 255
    }
  }

  const normalMap = new THREE.DataTexture(norm, s, s, THREE.RGBAFormat)
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(5, 4)
  normalMap.needsUpdate = true

  const roughnessMap = new THREE.DataTexture(rough, s, s, THREE.RGBAFormat)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(5, 4)
  roughnessMap.needsUpdate = true

  return { normalMap, roughnessMap }
}

function createEngravingTexture(
  code: string,
  title: string,
  profileTag: string,
  bgHex: string,
): THREE.CanvasTexture {
  const w = 512
  const h = 384
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!

  ctx.fillStyle = bgHex
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = 'rgba(202, 214, 226, 0.055)'
  ctx.lineWidth = 1
  const step = 32
  for (let x = step; x < w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 14)
    ctx.lineTo(x, h - 14)
    ctx.stroke()
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath()
    ctx.moveTo(14, y)
    ctx.lineTo(w - 14, y)
    ctx.stroke()
  }

  // Fine copper micro-via matrix
  ctx.fillStyle = 'rgba(218, 174, 118, 0.24)'
  for (let x = 64; x < w - 32; x += 64) {
    for (let y = 64; y < h - 32; y += 64) {
      ctx.beginPath()
      ctx.arc(x, y, 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.strokeStyle = 'rgba(210, 222, 234, 0.22)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(14, 14, w - 28, h - 28)

  ctx.fillStyle = 'rgba(244, 198, 130, 0.94)'
  ctx.font = '700 14px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(`${code} // ${title}`, 24, 34)

  ctx.fillStyle = 'rgba(188, 206, 220, 0.68)'
  ctx.font = '600 12px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.textAlign = 'right'
  ctx.fillText(profileTag.toUpperCase(), w - 24, 34)
  ctx.textAlign = 'left'

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function createSiliconDieTexture(label: string): THREE.CanvasTexture {
  const s = 256
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!

  ctx.fillStyle = '#171f29'
  ctx.fillRect(0, 0, s, s)

  const pad = 16
  const cols = 2
  const rows = 3
  const cellW = (s - pad * 2 - (cols - 1) * 8) / cols
  const cellH = (s - pad * 2 - 24 - (rows - 1) * 7) / rows

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = pad + col * (cellW + 8)
      const y = pad + r * (cellH + 7)
      ctx.fillStyle = '#222d3b'
      ctx.fillRect(x, y, cellW, cellH)
      ctx.strokeStyle = 'rgba(216, 178, 126, 0.42)'
      ctx.lineWidth = 1
      ctx.strokeRect(x, y, cellW, cellH)

      ctx.fillStyle = 'rgba(174, 202, 226, 0.18)'
      for (let k = 6; k < cellW - 4; k += 6) {
        ctx.fillRect(x + k, y + 4, 2, cellH - 8)
      }
      ctx.fillStyle = 'rgba(241, 188, 114, 0.62)'
      ctx.fillRect(x + 4, y + cellH - 6, cellW - 8, 1.8)
    }
  }

  ctx.fillStyle = 'rgba(238, 232, 222, 0.9)'
  ctx.font = '700 13px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(label.toUpperCase(), pad, s - 11)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function createRadialGlowTexture(
  stops: [number, string][],
  size = 128,
): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  )
  for (const [offset, col] of stops) {
    grad.addColorStop(offset, col)
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function buildStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  spec: typeof LOCKED_STUDY,
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x0b1017)

  const panelGeo = new THREE.PlaneGeometry(1, 1)
  const softPanels: {
    pos: [number, number, number]
    rot: [number, number, number]
    scale: [number, number]
    color: number
  }[] = [
    // Overhead cool-ivory rectangular softbox so top & upper bevels catch bright silver-titanium sheen
    { pos: [1.0, 5.5, 2.5], rot: [Math.PI / 2.25, 0, -0.2], scale: [9.6, 5.0], color: spec.envOverhead },
    // Front-left cool steel softbox illuminating rounded left/front silver shoulders
    { pos: [-3.2, 1.8, 4.5], rot: [0.22, -0.5, 0], scale: [7.8, 3.6], color: spec.envFill },
    // Subtle front-right champagne-neutral kicker (never over-brass the entire rim)
    { pos: [4.2, 0.6, 3.0], rot: [0.06, 0.78, 0], scale: [5.4, 2.6], color: 0xe6ceb2 },
    // Warm amber rear grazing strip rim behind the stack
    { pos: [0.2, 1.9, -5.0], rot: [0.24, 0, 0], scale: [8.0, 3.0], color: spec.envRim },
    // Lower neutral studio bounce card
    { pos: [0.2, -3.4, 3.4], rot: [-Math.PI / 3.1, 0, 0], scale: [7.6, 3.0], color: 0x3b3834 },
  ]

  const mats: THREE.Material[] = []
  for (const p of softPanels) {
    const m = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide })
    mats.push(m)
    const mesh = new THREE.Mesh(panelGeo, m)
    mesh.position.set(...p.pos)
    mesh.rotation.set(...p.rot)
    mesh.scale.set(p.scale[0], p.scale[1], 1)
    envScene.add(mesh)
  }

  const rt = pmrem.fromScene(envScene, 0.032)
  panelGeo.dispose()
  for (const m of mats) m.dispose()
  pmrem.dispose()
  return rt
}

function createRoundedPlateGeometry(
  w: number,
  h: number,
  d: number,
  r = 0.1,
  bevelThickness = 0.017,
  bevelSize = 0.02,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const hw = w / 2 - r
  const hd = d / 2 - r
  shape.moveTo(-hw, -d / 2)
  shape.lineTo(hw, -d / 2)
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd)
  shape.lineTo(w / 2, hd)
  shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2)
  shape.lineTo(-hw, d / 2)
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd)
  shape.lineTo(-w / 2, -hd)
  shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 6,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -h / 2, 0)
  return geo
}

function createInstancedBoxes(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  specs: readonly MatrixSpec[],
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, specs.length)
  const dummy = new THREE.Object3D()
  specs.forEach((s, idx) => {
    dummy.position.set(s.x, s.y, s.z)
    dummy.rotation.set(0, s.ry ?? 0, 0)
    dummy.scale.set(s.sx, s.sy, s.sz)
    dummy.updateMatrix()
    mesh.setMatrixAt(idx, dummy.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

function detectSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    if (!ext) return false
    const ren = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
    return /SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(ren)
  } catch {
    return false
  }
}

export function mountComputationalCoreWebGL({
  canvas,
  context,
  width,
  height,
  isMobile,
  initialState,
  onHoverLayer,
  onSelectLayer,
  onSelectModule,
  onOrbitDrag,
  onProjectCallout,
  onFirstFrame,
  onFailure,
}: {
  canvas: HTMLCanvasElement
  context: WebGL2RenderingContext
  width: number
  height: number
  isMobile: boolean
  initialState: CoreSceneState
  onHoverLayer: (index: number | null) => void
  onSelectLayer: (index: number) => void
  onSelectModule: (moduleId: string | null) => void
  onOrbitDrag: (yawDeg: number, pitchDeg: number) => void
  onProjectCallout?: (coord: CoreCalloutCoord) => void
  onFirstFrame: () => void
  onFailure: () => void
}): CoreSceneController {
  const studySpec = LOCKED_STUDY

  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
  })
  const glCtx = renderer.getContext()
  const isSoftwareGpu = detectSoftwareRenderer(glCtx)
  canvas.dataset.gpuMode = isSoftwareGpu ? 'software' : 'hardware'

  const maxDpr = isSoftwareGpu ? 1 : isMobile ? 1.35 : 1.75
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
  renderer.setSize(width, height, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = isSoftwareGpu ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.32
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const disposables = {
    geos: new Set<THREE.BufferGeometry>(),
    mats: new Set<THREE.Material>(),
    texs: new Set<THREE.Texture>(),
  }
  const profileDynamicGeos = new Set<THREE.BufferGeometry>()
  const profileDynamicMats = new Set<THREE.Material>()
  const profileDynamicTexs = new Set<THREE.Texture>()

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geos.add(g)
    return g
  }
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.mats.add(m)
    return m
  }
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.texs.add(t)
    return t
  }

  const scene = new THREE.Scene()
  const environment = buildStudioEnvironment(renderer, studySpec)
  scene.environment = environment.texture

  const camera = new THREE.PerspectiveCamera(30, Math.max(0.5, width / height), 0.1, 30)
  const lookTarget = new THREE.Vector3(0, 0, 0)

  // Procedural brushed metal & graphite normal + roughness textures
  const brushedMaps = createBrushedMetalMaps()
  trackTex(brushedMaps.normalMap)
  trackTex(brushedMaps.roughnessMap)
  const graphiteMaps = createGraphiteMicroMaps()
  trackTex(graphiteMaps.normalMap)
  trackTex(graphiteMaps.roughnessMap)

  // Calibrated Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xaac8df, 0x161f29, 0.7)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight(studySpec.keyColor, studySpec.keyIntensity)
  keyLight.position.set(2.8, 5.2, 3.5)
  keyLight.castShadow = true
  const shadowDim = isMobile || isSoftwareGpu ? 512 : 1024
  keyLight.shadow.mapSize.set(shadowDim, shadowDim)
  keyLight.shadow.camera.near = 1.2
  keyLight.shadow.camera.far = 12.5
  keyLight.shadow.camera.left = -2.4
  keyLight.shadow.camera.right = 2.4
  keyLight.shadow.camera.top = 2.4
  keyLight.shadow.camera.bottom = -2.4
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.normalBias = 0.015
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight(studySpec.fillColor, studySpec.fillIntensity)
  fillLight.position.set(-3.4, 1.1, 3.8)
  scene.add(fillLight)

  const rimLight = new THREE.DirectionalLight(studySpec.rimColor, studySpec.rimIntensity)
  rimLight.position.set(-0.6, 2.3, -4.0)
  scene.add(rimLight)

  // Shadowless lightweight inter-layer warm amber bounce lights (zero shadow cost, illuminates underside bevels!)
  const gapLightUpper = new THREE.PointLight(0xea9838, studySpec.gapBounceIntensity, 2.8, 1.7)
  gapLightUpper.position.set(0.15, 0.15, 0.25)
  scene.add(gapLightUpper)

  const gapLightLower = new THREE.PointLight(0xe69236, studySpec.gapBounceIntensity * 0.9, 2.8, 1.7)
  gapLightLower.position.set(-0.1, -0.35, 0.35)
  scene.add(gapLightLower)

  // Physically Based Material System
  const matPcb = trackMat(
    new THREE.MeshStandardMaterial({
      color: studySpec.pcbHex,
      roughness: 0.78,
      metalness: 0.1,
      normalMap: graphiteMaps.normalMap,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: graphiteMaps.roughnessMap,
      envMapIntensity: 0.78,
    }),
  )
  const matCeramic = trackMat(
    new THREE.MeshStandardMaterial({
      color: studySpec.ceramicHex,
      roughness: 0.56,
      metalness: 0.16,
      normalMap: graphiteMaps.normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      envMapIntensity: 0.9,
    }),
  )
  const matTitanium = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: studySpec.titaniumHex,
      roughness: studySpec.titaniumRoughness,
      metalness: studySpec.titaniumMetalness,
      anisotropy: isSoftwareGpu ? 0 : studySpec.titaniumAnisotropy,
      clearcoat: 0.12,
      clearcoatRoughness: 0.24,
      normalMap: brushedMaps.normalMap,
      normalScale: new THREE.Vector2(0.025, 0.025),
      roughnessMap: brushedMaps.roughnessMap,
      envMapIntensity: 1.55,
    }),
  )
  const matBedrockRim = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: studySpec.bedrockRimHex,
      roughness: studySpec.titaniumRoughness + 0.03,
      metalness: studySpec.titaniumMetalness - 0.02,
      anisotropy: isSoftwareGpu ? 0 : studySpec.titaniumAnisotropy,
      normalMap: brushedMaps.normalMap,
      normalScale: new THREE.Vector2(0.025, 0.025),
      roughnessMap: brushedMaps.roughnessMap,
      envMapIntensity: 1.45,
    }),
  )
  const matDarkAnodized = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222933,
      roughness: 0.34,
      metalness: 0.78,
      envMapIntensity: 1.15,
    }),
  )
  const matSilicon = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: studySpec.siliconHex,
      roughness: 0.13,
      metalness: 0.52,
      clearcoat: 0.72,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.85,
    }),
  )
  const matCopper = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: studySpec.copperHex,
      roughness: 0.22,
      metalness: 0.92,
      anisotropy: isSoftwareGpu ? 0 : 0.45,
      clearcoat: 0.15,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.38,
    }),
  )
  const matAmberActive = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7ca82,
      emissive: 0xe8942e,
      emissiveIntensity: 1.35,
      roughness: 0.22,
      metalness: 0.5,
    }),
  )
  const matTraceIdle = trackMat(
    new THREE.MeshStandardMaterial({
      color: studySpec.copperHex,
      emissive: 0x7c4510,
      emissiveIntensity: 0.22,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.25,
    }),
  )
  const matDimmedDie = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b2129,
      roughness: 0.65,
      metalness: 0.16,
      envMapIntensity: 0.45,
    }),
  )

  const unitBox = trackGeo(new THREE.BoxGeometry(1, 1, 1))
  const unitCyl = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 12))
  const unitSphere = trackGeo(new THREE.SphereGeometry(1, 12, 12))
  const aoPlane = trackGeo(new THREE.PlaneGeometry(1, 1))

  const shadowTex = trackTex(
    createRadialGlowTexture([
      [0, 'rgba(3, 6, 10, 0.86)'],
      [0.52, 'rgba(4, 8, 14, 0.44)'],
      [1, 'rgba(4, 8, 14, 0)'],
    ]),
  )
  const aoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  )

  // Warm amber atmospheric halo & subtle pool glow textures
  const amberPoolTex = trackTex(
    createRadialGlowTexture([
      [0, 'rgba(245, 168, 66, 0.68)'],
      [0.45, 'rgba(222, 134, 42, 0.24)'],
      [1, 'rgba(222, 134, 42, 0)'],
    ]),
  )
  const backdropGlowTex = trackTex(
    createRadialGlowTexture([
      [0, 'rgba(232, 148, 52, 0.42)'],
      [0.36, 'rgba(154, 92, 26, 0.14)'],
      [0.72, 'rgba(84, 48, 12, 0.02)'],
      [1, 'rgba(10, 16, 22, 0)'],
    ]),
  )

  // Compact inner backdrop aura fading well inside canvas bounds (zero rectangular canvas edge!)
  const backdropGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: backdropGlowTex,
      transparent: true,
      opacity: studySpec.backdropOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  const backdropGlow = new THREE.Mesh(aoPlane, backdropGlowMat)
  backdropGlow.position.set(0.18, 0.12, -2.1)
  backdropGlow.scale.set(3.5, 2.5, 1)
  scene.add(backdropGlow)

  // Soft studio grounding shadow fading to full transparency cleanly inside canvas limits
  const floorShadow = new THREE.Mesh(aoPlane, aoMat.clone())
  trackMat(floorShadow.material as THREE.Material)
  floorShadow.rotation.x = -Math.PI / 2
  floorShadow.scale.set(TRAY_W * 1.24, TRAY_D * 1.28, 1)
  scene.add(floorShadow)

  const floorWarmPoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: amberPoolTex,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  const floorWarmPool = new THREE.Mesh(aoPlane, floorWarmPoolMat)
  floorWarmPool.rotation.x = -Math.PI / 2
  floorWarmPool.scale.set(TRAY_W * 1.18, TRAY_D * 1.22, 1)
  scene.add(floorWarmPool)

  const coreRoot = new THREE.Group()
  scene.add(coreRoot)

  // Rear twin brushed guide rails & telescoping slide arms (batched)
  const rearRailAnchors: [number, number][] = [
    [-1.08, -1.08],
    [1.08, -1.08],
  ]
  const rearRailsMesh = new THREE.InstancedMesh(unitCyl, matTitanium, 2)
  rearRailsMesh.castShadow = true
  coreRoot.add(rearRailsMesh)

  const slideArmsMesh = new THREE.InstancedMesh(unitBox, matTitanium, 8)
  coreRoot.add(slideArmsMesh)

  const spineConduit = new THREE.Mesh(unitBox, matDarkAnodized)
  spineConduit.position.set(0, 0, -1.07)
  spineConduit.castShadow = true
  coreRoot.add(spineConduit)

  const traceBeam = new THREE.Mesh(unitBox, matAmberActive)
  traceBeam.position.set(0, 0, -1.044)
  traceBeam.visible = false
  coreRoot.add(traceBeam)

  const verticalBusPositions: [number, number][] = [
    [-0.48, 0.14],
    [-0.16, 0.14],
    [0.16, 0.14],
    [0.48, 0.14],
    [-0.32, -0.22],
    [0.32, -0.22],
  ]
  const verticalPinsMesh = new THREE.InstancedMesh(
    unitCyl,
    matTraceIdle,
    verticalBusPositions.length,
  )
  coreRoot.add(verticalPinsMesh)

  const tracePulses: THREE.Mesh[] = []
  for (let t = 0; t < 4; t++) {
    const pulse = new THREE.Mesh(unitSphere, matAmberActive)
    pulse.scale.setScalar(0.032)
    pulse.visible = false
    coreRoot.add(pulse)
    tracePulses.push(pulse)
  }

  const layerGroups: THREE.Group[] = []
  const layerOutlineMats: THREE.MeshStandardMaterial[] = []
  const layerPoolMats: THREE.MeshBasicMaterial[] = []
  const topEngravingPlanes: THREE.Mesh[] = []
  const dynamicContentGroups: THREE.Group[] = []
  const moduleHighlightMeshes = new Map<string, THREE.Mesh[]>()
  const layerActivePathMats: THREE.MeshStandardMaterial[] = []
  const clickTargets: THREE.Object3D[] = []

  const layerTitles: readonly [string, string][] = [
    ['01', 'SILICON CORE'],
    ['02', 'ENGINE MODULE'],
    ['03', 'MEMORY ARRAY'],
    ['04', 'BEDROCK CHASSIS'],
  ]

  const plateGeoCache = new Map<string, THREE.ExtrudeGeometry>()
  const getCachedPlateGeo = (
    w: number,
    h: number,
    d: number,
    r: number,
    bt: number,
    bs: number,
  ): THREE.ExtrudeGeometry => {
    const key = `${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}`
    let geo = plateGeoCache.get(key)
    if (!geo) {
      geo = trackGeo(createRoundedPlateGeometry(w, h, d, r, bt, bs))
      plateGeoCache.set(key, geo)
    }
    return geo
  }

  const boltSpecs: MatrixSpec[] = [
    [-TRAY_W / 2 + 0.12, 0, -TRAY_D / 2 + 0.12],
    [TRAY_W / 2 - 0.12, 0, -TRAY_D / 2 + 0.12],
    [-TRAY_W / 2 + 0.12, 0, TRAY_D / 2 - 0.12],
    [TRAY_W / 2 - 0.12, 0, TRAY_D / 2 - 0.12],
  ].map(([bx, , bz]) => ({
    x: bx,
    y: 0,
    z: bz,
    sx: 0.044,
    sy: 0.022,
    sz: 0.044,
  }))

  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group()
    const h = LAYER_THICKNESS[i]

    // Thick continuous brushed-titanium unibody chassis tray
    const trayGeo = getCachedPlateGeo(TRAY_W, h * 0.82, TRAY_D, 0.11, 0.017, 0.021)
    const trayMesh = new THREE.Mesh(trayGeo, i === 3 ? matBedrockRim : matTitanium)
    trayMesh.position.y = -h * 0.04
    trayMesh.castShadow = true
    trayMesh.receiveShadow = true
    trayMesh.userData = { layerIndex: i }
    g.add(trayMesh)
    clickTargets.push(trayMesh)

    // 4 machined titanium corner cap bolts sitting on the wide perimeter bevel rim
    const cornerBolts = createInstancedBoxes(
      unitCyl,
      matTitanium,
      boltSpecs.map((s) => ({ ...s, y: h * 0.4 + 0.011 })),
    )
    cornerBolts.castShadow = true
    g.add(cornerBolts)

    // Recessed matte graphite inner well
    const deckGeo = getCachedPlateGeo(DECK_W, h * 0.24, DECK_D, 0.065, 0.006, 0.008)
    const deckMesh = new THREE.Mesh(deckGeo, matPcb)
    deckMesh.position.y = h * 0.34
    deckMesh.castShadow = true
    deckMesh.receiveShadow = true
    deckMesh.userData = { layerIndex: i }
    g.add(deckMesh)
    clickTargets.push(deckMesh)

    // Calibrated silkscreen datum engraving surface on graphite floor
    const plateMat = trackMat(
      new THREE.MeshStandardMaterial({
        roughness: 0.78,
        metalness: 0.08,
        normalMap: graphiteMaps.normalMap,
        normalScale: new THREE.Vector2(0.16, 0.16),
        envMapIntensity: 0.72,
      }),
    )
    const platePlane = new THREE.Mesh(aoPlane, plateMat)
    platePlane.rotation.x = -Math.PI / 2
    platePlane.scale.set(DECK_W - 0.05, DECK_D - 0.05, 1)
    platePlane.position.y = h * 0.46 + 0.007
    platePlane.receiveShadow = true
    platePlane.userData = { layerIndex: i }
    g.add(platePlane)
    topEngravingPlanes.push(platePlane)
    clickTargets.push(platePlane)

    // Soft additive amber deck bounce glow pool
    const deckGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: amberPoolTex,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    const deckGlow = new THREE.Mesh(aoPlane, deckGlowMat)
    deckGlow.rotation.x = -Math.PI / 2
    deckGlow.scale.set(DECK_W * 0.92, DECK_D * 0.92, 1)
    deckGlow.position.y = h * 0.46 + 0.009
    g.add(deckGlow)
    layerPoolMats.push(deckGlowMat)

    // Inter-layer soft AO contact disc
    const subAo = new THREE.Mesh(aoPlane, aoMat)
    subAo.rotation.x = -Math.PI / 2
    subAo.scale.set(TRAY_W * 1.06, TRAY_D * 1.08, 1)
    subAo.position.y = -h * 0.46 - 0.018
    g.add(subAo)

    // Front recessed amber status light slit on thick titanium front wall
    const statusMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4c274,
        emissive: 0xe39434,
        emissiveIntensity: 0.16,
        roughness: 0.25,
        metalness: 0.55,
      }),
    )
    const statusStrip = new THREE.Mesh(unitBox, statusMat)
    statusStrip.scale.set(TRAY_W * 0.4, 0.018, 0.026)
    statusStrip.position.set(0, -h * 0.04, TRAY_D / 2 + 0.011)
    g.add(statusStrip)
    layerOutlineMats.push(statusMat)

    const activeMat = trackMat(matTraceIdle.clone())
    layerActivePathMats.push(activeMat)

    const dyn = new THREE.Group()
    dyn.position.y = h * 0.46 + 0.01
    g.add(dyn)
    dynamicContentGroups.push(dyn)

    coreRoot.add(g)
    layerGroups.push(g)
  }

  let currentBuiltProfile: StackProfileId | null = null
  const staticClickCount = clickTargets.length

  function addComponentBox(
    parent: THREE.Group,
    opts: {
      x: number
      y: number
      z: number
      w: number
      h: number
      d: number
      mat: THREE.Material
      layerIndex: number
      moduleId?: string
      castShadow?: boolean
    },
  ): THREE.Mesh {
    const m = new THREE.Mesh(unitBox, opts.mat)
    m.position.set(opts.x, opts.y + opts.h / 2, opts.z)
    m.scale.set(opts.w, opts.h, opts.d)
    m.castShadow = opts.castShadow ?? true
    m.receiveShadow = true
    m.userData = { layerIndex: opts.layerIndex, moduleId: opts.moduleId }
    parent.add(m)
    clickTargets.push(m)
    if (opts.moduleId) {
      const list = moduleHighlightMeshes.get(opts.moduleId) ?? []
      list.push(m)
      moduleHighlightMeshes.set(opts.moduleId, list)
    }
    return m
  }

  function pushTraceSegments(
    targetList: MatrixSpec[],
    pts: [number, number][],
    y: number,
    widthTrace: number,
  ) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, z1] = pts[k]
      const [x2, z2] = pts[k + 1]
      const len = Math.hypot(x2 - x1, z2 - z1)
      if (len < 0.005) continue
      targetList.push({
        x: (x1 + x2) / 2,
        y,
        z: (z1 + z2) / 2,
        sx: len,
        sy: 0.009,
        sz: widthTrace,
        ry: -Math.atan2(z2 - z1, x2 - x1),
      })
    }
  }

  function clearProfileDynamicResources() {
    for (const g of profileDynamicGeos) g.dispose()
    for (const m of profileDynamicMats) m.dispose()
    for (const t of profileDynamicTexs) t.dispose()
    profileDynamicGeos.clear()
    profileDynamicMats.clear()
    profileDynamicTexs.clear()
  }

  function rebuildHardwareForProfile(profileId: StackProfileId) {
    if (currentBuiltProfile === profileId) return
    currentBuiltProfile = profileId
    renderer.shadowMap.needsUpdate = true
    moduleHighlightMeshes.clear()
    clearProfileDynamicResources()
    clickTargets.length = staticClickCount

    for (let i = 0; i < 4; i++) {
      const dyn = dynamicContentGroups[i]
      while (dyn.children.length > 0) dyn.remove(dyn.children[0])

      const [code, title] = layerTitles[i]
      const engMat = topEngravingPlanes[i].material as THREE.MeshStandardMaterial
      const oldTex = engMat.map
      if (oldTex) {
        disposables.texs.delete(oldTex)
        oldTex.dispose()
      }
      const nextTex = trackTex(
        createEngravingTexture(code, title, profileId, studySpec.pcbBgCss),
      )
      engMat.map = nextTex
      engMat.needsUpdate = true

      const activeBus = layerActivePathMats[i]
      const staticCopperRects: MatrixSpec[] = []
      const activeCopperRects: MatrixSpec[] = []

      if (i === 0) {
        // ============================================================
        // STRATUM 01: SILICON CORE (CHIPLETS + DIFFERENTIAL RDL BUS)
        // ============================================================
        const isAws = profileId === 'aws'
        const modIds =
          profileId === 'civic'
            ? ['die-tfidf', 'die-logreg']
            : profileId === 'mortgage'
              ? ['die-xgb', 'die-shap']
              : profileId === 'asl'
                ? ['die-mp', 'die-torch']
                : profileId === 'aws'
                  ? ['die-probe', 'die-sg']
                  : ['die-nlp', 'die-vision']

        // Brushed titanium trim plinth + dark ceramic substrate inside graphite deck
        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: 0.02,
          w: isAws ? 1.46 : 1.62,
          h: 0.016,
          d: 0.98,
          mat: matDarkAnodized,
          layerIndex: 0,
          castShadow: false,
        })
        addComponentBox(dyn, {
          x: 0,
          y: 0.016,
          z: 0.02,
          w: isAws ? 1.38 : 1.54,
          h: 0.02,
          d: 0.9,
          mat: matCeramic,
          layerIndex: 0,
        })

        if (isAws) {
          addComponentBox(dyn, {
            x: -0.32,
            y: 0.036,
            z: 0.02,
            w: 0.52,
            h: 0.036,
            d: 0.56,
            mat: matDimmedDie,
            layerIndex: 0,
            moduleId: modIds[0],
          })
          addComponentBox(dyn, {
            x: 0.34,
            y: 0.036,
            z: 0.02,
            w: 0.52,
            h: 0.036,
            d: 0.56,
            mat: matDarkAnodized,
            layerIndex: 0,
            moduleId: modIds[1],
          })
          pushTraceSegments(activeCopperRects, [[-0.06, 0.02], [0.08, 0.02]], 0.042, 0.024)
        } else {
          const dieHeight = 0.044
          const leftW = profileId === 'mortgage' ? 0.6 : 0.54
          const rightW = profileId === 'civic' ? 0.52 : 0.54
          const leftLabel =
            profileId === 'civic'
              ? 'TF-IDF // 10K'
              : profileId === 'mortgage'
                ? 'XGBOOST // TUNE'
                : profileId === 'asl'
                  ? 'MEDIAPIPE // 21'
                  : 'NLP // ROUTER'
          const rightLabel =
            profileId === 'civic'
              ? 'LOGREG // 5-CLS'
              : profileId === 'mortgage'
                ? 'SHAP // AUDIT'
                : profileId === 'asl'
                  ? 'PYTORCH // LSTM'
                  : 'VISION // TENSOR'

          const chipY = 0.036 + dieHeight / 2 + 0.011

          for (const [cx, cw, lbl, mId] of [
            [-0.36, leftW, leftLabel, modIds[0]],
            [0.36, rightW, rightLabel, modIds[1]],
          ] as const) {
            const chipGeo = createRoundedPlateGeometry(cw, dieHeight, 0.58, 0.036, 0.01, 0.012)
            profileDynamicGeos.add(chipGeo)
            const chip = new THREE.Mesh(chipGeo, matSilicon)
            chip.position.set(cx, chipY, 0.02)
            chip.castShadow = true
            chip.receiveShadow = true
            chip.userData = { layerIndex: 0, moduleId: mId }
            dyn.add(chip)
            clickTargets.push(chip)

            const dieTex = createSiliconDieTexture(lbl)
            profileDynamicTexs.add(dieTex)
            const dieFaceMat = new THREE.MeshPhysicalMaterial({
              map: dieTex,
              roughness: 0.13,
              metalness: 0.48,
              clearcoat: 0.65,
              clearcoatRoughness: 0.07,
              envMapIntensity: 1.75,
            })
            profileDynamicMats.add(dieFaceMat)
            const dieFace = new THREE.Mesh(aoPlane, dieFaceMat)
            dieFace.rotation.x = -Math.PI / 2
            dieFace.scale.set(cw - 0.05, 0.52, 1)
            dieFace.position.set(cx, 0.036 + dieHeight + 0.023, 0.02)
            dieFace.userData = { layerIndex: 0, moduleId: mId }
            dyn.add(dieFace)
            clickTargets.push(dieFace)
            moduleHighlightMeshes.set(mId, [chip, dieFace])
          }

          for (let b = -2; b <= 2; b++) {
            const target = b === 0 ? activeCopperRects : staticCopperRects
            pushTraceSegments(
              target,
              [
                [-0.08, 0.02 + b * 0.075],
                [0.08, 0.02 + b * 0.075],
              ],
              0.042,
              0.015,
            )
          }
        }

        // Push pins gently inward on Z so top silkscreen header (`01 // SILICON CORE`) stays crisp & uncovered
        const padSpecs: MatrixSpec[] = []
        for (let k = -6; k <= 6; k++) {
          padSpecs.push(
            { x: k * 0.125, y: 0.012, z: -0.47, sx: 0.042, sy: 0.014, sz: 0.064 },
            { x: k * 0.125, y: 0.012, z: 0.56, sx: 0.042, sy: 0.014, sz: 0.064 },
          )
        }
        padSpecs.push(
          { x: -0.86, y: 0.012, z: -0.1, sx: 0.068, sy: 0.014, sz: 0.042 },
          { x: 0.86, y: 0.012, z: 0.14, sx: 0.068, sy: 0.014, sz: 0.042 },
        )
        dyn.add(createInstancedBoxes(unitBox, matCopper, padSpecs))

        // Radiant orthogonal copper busways across recessed deck (matching mockup plate 01)
        pushTraceSegments(
          activeCopperRects,
          [[-0.78, 0.04], [-1.02, 0.04], [-1.02, 0.54], [-0.46, 0.54]],
          0.008,
          0.024,
        )
        pushTraceSegments(
          activeCopperRects,
          [[0.78, 0.02], [1.02, 0.02], [1.02, -0.46]],
          0.008,
          0.024,
        )
        pushTraceSegments(
          staticCopperRects,
          [[-0.86, -0.12], [-1.08, -0.12], [-1.08, -0.56]],
          0.008,
          0.018,
        )
        pushTraceSegments(
          staticCopperRects,
          [[0.32, 0.54], [0.96, 0.54], [0.96, 0.16]],
          0.008,
          0.018,
        )
      } else if (i === 1) {
        // ============================================================
        // STRATUM 02: ENGINE MODULE (CHAMFERED COPPER ROW + SERVICE HOUSINGS)
        // ============================================================
        const modIds =
          profileId === 'civic'
            ? ['mod-spring', 'mod-worker']
            : profileId === 'mortgage'
              ? ['mod-gate', 'mod-ocr']
              : profileId === 'asl'
                ? ['mod-ws', 'mod-jz']
                : profileId === 'aws'
                  ? ['mod-ec2', 'mod-bastion']
                  : ['mod-spring', 'mod-worker']

        const modW = 0.82
        const modD = 0.72
        const modH = 0.088

        // Milled titanium controller enclosure
        addComponentBox(dyn, {
          x: -0.54,
          y: 0,
          z: -0.12,
          w: modW,
          h: modH * 0.72,
          d: modD,
          mat: matDarkAnodized,
          layerIndex: 1,
          moduleId: modIds[0],
        })
        addComponentBox(dyn, {
          x: -0.54,
          y: modH * 0.72,
          z: -0.12,
          w: modW - 0.08,
          h: modH * 0.34,
          d: modD - 0.1,
          mat: matTitanium,
          layerIndex: 1,
          moduleId: modIds[0],
        })

        // Louvered worker module housing
        addComponentBox(dyn, {
          x: 0.54,
          y: 0,
          z: -0.12,
          w: modW,
          h: modH * 0.72,
          d: modD,
          mat: matCeramic,
          layerIndex: 1,
          moduleId: modIds[1],
        })

        const ribSpecs: MatrixSpec[] = []
        for (let r = 0; r < 5; r++) {
          ribSpecs.push({
            x: 0.54,
            y: modH * 0.84,
            z: -0.36 + r * 0.12,
            sx: modW - 0.14,
            sy: 0.022,
            sz: 0.044,
          })
        }
        dyn.add(createInstancedBoxes(unitBox, matTitanium, ribSpecs))

        // Showcase front array of 7 gleaming beveled metallic-copper blocks (matching mockup plate 02)
        const copBlockGeo = createRoundedPlateGeometry(0.16, 0.068, 0.18, 0.025, 0.009, 0.01)
        profileDynamicGeos.add(copBlockGeo)
        const copBankMesh = new THREE.InstancedMesh(copBlockGeo, matCopper, 7)
        copBankMesh.castShadow = true
        copBankMesh.receiveShadow = true
        copBankMesh.userData = { layerIndex: 1, moduleId: modIds[0] }
        const dummy = new THREE.Object3D()
        for (let k = 0; k < 7; k++) {
          dummy.position.set(-0.9 + k * 0.3, 0.04, 0.48)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          copBankMesh.setMatrixAt(k, dummy.matrix)
        }
        copBankMesh.instanceMatrix.needsUpdate = true
        dyn.add(copBankMesh)
        clickTargets.push(copBankMesh)

        pushTraceSegments(activeCopperRects, [[-0.14, -0.14], [0.14, -0.14]], 0.012, 0.032)
        pushTraceSegments(activeCopperRects, [[-0.9, 0.34], [0.9, 0.34]], 0.01, 0.024)
        pushTraceSegments(staticCopperRects, [[-0.54, 0.24], [-0.54, 0.34]], 0.01, 0.02)
      } else if (i === 2) {
        // ============================================================
        // STRATUM 03: MEMORY ARRAY (MULTI-TIER TOWERS / VOLATILE SRAM)
        // ============================================================
        const isEphemeral = profileId === 'asl'
        const modIds =
          profileId === 'civic'
            ? ['bank-pg', 'bank-audit']
            : profileId === 'mortgage'
              ? ['bank-mc', 'bank-sql']
              : profileId === 'asl'
                ? ['bank-ring', 'bank-speech']
                : profileId === 'aws'
                  ? ['bank-rds', 'bank-azdb']
                  : ['bank-db', 'bank-buf']

        if (isEphemeral) {
          for (let b = 0; b < 4; b++) {
            addComponentBox(dyn, {
              x: -0.62 + b * 0.41,
              y: 0,
              z: 0.04,
              w: 0.26,
              h: 0.032,
              d: 0.82,
              mat: b % 2 === 0 ? matCeramic : matTitanium,
              layerIndex: 2,
              moduleId: modIds[b < 2 ? 0 : 1],
            })
          }
          pushTraceSegments(activeCopperRects, [[-0.84, 0.52], [0.84, 0.52]], 0.012, 0.028)
        } else {
          const bankXs = [-0.7, -0.23, 0.23, 0.7]
          const shimSpecs: MatrixSpec[] = []
          bankXs.forEach((bx, bIdx) => {
            const mod = modIds[bIdx < 2 ? 0 : 1]
            addComponentBox(dyn, {
              x: bx,
              y: 0,
              z: 0.02,
              w: 0.34,
              h: 0.046,
              d: 0.9,
              mat: matDarkAnodized,
              layerIndex: 2,
              moduleId: mod,
            })
            shimSpecs.push({
              x: bx,
              y: 0.052,
              z: 0.02,
              sx: 0.32,
              sy: 0.012,
              sz: 0.86,
            })
            addComponentBox(dyn, {
              x: bx,
              y: 0.058,
              z: 0.02,
              w: 0.28,
              h: 0.034,
              d: 0.8,
              mat: bIdx === 1 ? matSilicon : matCeramic,
              layerIndex: 2,
              moduleId: mod,
            })
          })
          dyn.add(createInstancedBoxes(unitBox, matTitanium, shimSpecs))

          pushTraceSegments(activeCopperRects, [[-0.92, 0.56], [0.92, 0.56]], 0.012, 0.03)
          for (const bx of bankXs) {
            pushTraceSegments(staticCopperRects, [[bx, 0.56], [bx, 0.47]], 0.012, 0.018)
          }
        }
      } else {
        // ============================================================
        // STRATUM 04: BEDROCK CHASSIS (DUAL ZONES + T-INGRESS TRACE)
        // ============================================================
        const modIds =
          profileId === 'civic'
            ? ['chassis-nginx', 'chassis-compose']
            : profileId === 'mortgage'
              ? ['chassis-vercel', 'chassis-obs']
              : profileId === 'asl'
                ? ['chassis-ui', 'chassis-api']
                : profileId === 'aws'
                  ? ['chassis-za', 'chassis-zb']
                  : ['chassis-dmz', 'chassis-zones']

        addComponentBox(dyn, {
          x: -0.56,
          y: 0,
          z: -0.02,
          w: 0.86,
          h: 0.058,
          d: 0.78,
          mat: matCeramic,
          layerIndex: 3,
          moduleId: modIds[0],
        })
        addComponentBox(dyn, {
          x: 0.56,
          y: 0,
          z: -0.02,
          w: 0.86,
          h: 0.058,
          d: 0.78,
          mat: matCeramic,
          layerIndex: 3,
          moduleId: modIds[1],
        })

        // Central security barrier rail
        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: -0.06,
          w: 0.076,
          h: 0.074,
          d: 0.88,
          mat: matTitanium,
          layerIndex: 3,
        })

        // Front glowing T-junction network ingress path (matching mockup plate 04!)
        pushTraceSegments(activeCopperRects, [[-0.94, 0.56], [0.94, 0.56]], 0.012, 0.034)
        pushTraceSegments(activeCopperRects, [[0, 0.56], [0, 0.36]], 0.012, 0.032)
        pushTraceSegments(activeCopperRects, [[-0.56, 0.56], [-0.56, 0.37]], 0.012, 0.022)
        pushTraceSegments(activeCopperRects, [[0.56, 0.56], [0.56, 0.37]], 0.012, 0.022)

        const finSpecs: MatrixSpec[] = []
        const finCount = 14
        for (let f = 0; f < finCount; f++) {
          finSpecs.push({
            x: -0.96 + f * 0.148,
            y: 0.044,
            z: -0.62,
            sx: 0.044,
            sy: 0.076,
            sz: 0.22,
          })
        }
        dyn.add(createInstancedBoxes(unitBox, matTitanium, finSpecs))
      }

      if (staticCopperRects.length > 0) {
        dyn.add(createInstancedBoxes(unitBox, matCopper, staticCopperRects))
      }
      if (activeCopperRects.length > 0) {
        dyn.add(createInstancedBoxes(unitBox, activeBus, activeCopperRects))
      }
    }
  }

  let state: CoreSceneState = { ...initialState }
  let isVisible = true
  let disposed = false
  let rafId = 0
  let lastTs = performance.now()
  let dragging = false
  let dragMoved = false
  let lastX = 0
  let lastY = 0
  let hoveredIdx: number | null = null
  let lastCalls = -1
  let lastTris = -1

  const anim = {
    activeSmooth: initialState.activeLayer,
    explodeSmooth:
      initialState.explode !== null
        ? initialState.explode
        : 0.34 + initialState.progress * 0.38,
    yawSmooth: (initialState.orbitYawDeg * Math.PI) / 180,
    pitchSmooth: (initialState.orbitPitchDeg * Math.PI) / 180,
    focusCamY: 0,
    time: 0,
  }

  const raycaster = new THREE.Raycaster()
  const pointerNdc = new THREE.Vector2()
  const tmpDummy = new THREE.Object3D()
  const projVec = new THREE.Vector3()

  const pickHit = (clientX: number, clientY: number): { layerIndex: number | null; moduleId: string | null } => {
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return { layerIndex: null, moduleId: null }
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointerNdc, camera)
    const hits = raycaster.intersectObjects(clickTargets, false)
    if (hits.length === 0) return { layerIndex: null, moduleId: null }
    const data = hits[0].object.userData as { layerIndex?: number; moduleId?: string }
    return {
      layerIndex: typeof data.layerIndex === 'number' ? data.layerIndex : null,
      moduleId: data.moduleId ?? null,
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    dragging = true
    dragMoved = false
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (dragging) {
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      if (Math.hypot(dx, dy) > 2.5) dragMoved = true
      lastX = e.clientX
      lastY = e.clientY
      const nextYaw = Math.max(-42, Math.min(42, state.orbitYawDeg + dx * 0.28))
      const nextPitch = Math.max(-18, Math.min(20, state.orbitPitchDeg + dy * 0.22))
      state.orbitYawDeg = nextYaw
      state.orbitPitchDeg = nextPitch
      onOrbitDrag(Math.round(nextYaw), Math.round(nextPitch))
      scheduleDraw()
      return
    }
    const { layerIndex } = pickHit(e.clientX, e.clientY)
    if (layerIndex !== hoveredIdx) {
      hoveredIdx = layerIndex
      onHoverLayer(layerIndex)
      scheduleDraw()
    }
  }

  const onPointerUp = (e: PointerEvent) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId)
    }
    if (dragging && !dragMoved) {
      const { layerIndex, moduleId } = pickHit(e.clientX, e.clientY)
      if (layerIndex !== null) onSelectLayer(layerIndex)
      if (moduleId) onSelectModule(moduleId)
    }
    dragging = false
  }

  const onPointerLeave = () => {
    if (!dragging && hoveredIdx !== null) {
      hoveredIdx = null
      onHoverLayer(null)
      scheduleDraw()
    }
  }

  const onLostEvent = (e: Event) => {
    e.preventDefault()
    onFailure()
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.addEventListener('webglcontextlost', onLostEvent)

  let verified = false
  const renderTick = (ts: number) => {
    try {
      drawFrame(ts)
    } catch {
      onFailure()
    }
  }

  function drawFrame(ts: number) {
    rafId = 0
    if (disposed) return
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) * 0.001))
    lastTs = ts

    rebuildHardwareForProfile(state.profileId)

    const targetExplode =
      state.explode !== null ? state.explode : 0.34 + state.progress * 0.38
    const targetYaw = (state.orbitYawDeg * Math.PI) / 180
    const targetPitch = (state.orbitPitchDeg * Math.PI) / 180
    const ease = state.calm ? 1 : 1 - Math.exp(-8.5 * dt)

    anim.explodeSmooth += (targetExplode - anim.explodeSmooth) * ease
    anim.activeSmooth += (state.activeLayer - anim.activeSmooth) * ease
    anim.yawSmooth += (targetYaw - anim.yawSmooth) * ease
    anim.pitchSmooth += (targetPitch - anim.pitchSmooth) * ease

    if (!state.calm && state.tracing && !state.tracePaused) {
      anim.time += dt
    } else if (!state.calm && !state.tracePaused) {
      anim.time += dt * 0.4
    }

    const gaps = [0.042, 0.042, 0.042]
    const baseGap = 0.042 + anim.explodeSmooth * 0.44
    for (let g = 0; g < 3; g++) {
      const prox = Math.max(0, 1 - Math.abs(g + 0.5 - anim.activeSmooth))
      gaps[g] = baseGap + (anim.explodeSmooth > 0.08 ? prox * 0.07 : 0)
    }

    const ys = [0, 0, 0, 0]
    for (let k = 1; k < 4; k++) {
      const halfPrev = LAYER_THICKNESS[k - 1] * 0.5
      const halfCurr = LAYER_THICKNESS[k] * 0.5
      ys[k] = ys[k - 1] - (halfPrev + halfCurr + gaps[k - 1])
    }
    const midY = (ys[0] + ys[3]) * 0.5
    for (let k = 0; k < 4; k++) ys[k] -= midY

    // Reposition inter-layer bounce lights cleanly into middle gaps
    gapLightUpper.position.y = (ys[0] + ys[1]) * 0.5
    gapLightLower.position.y = (ys[2] + ys[3]) * 0.5

    for (let i = 0; i < 4; i++) {
      const grp = layerGroups[i]
      const isSelected = i === state.activeLayer
      const isHover = hoveredIdx === i
      const zPull = isSelected ? 0.14 : isHover ? 0.05 : 0
      grp.position.set(0, ys[i], zPull)

      const armReach = Math.max(0.08, 0.11 + zPull)
      const h = LAYER_THICKNESS[i]
      rearRailAnchors.forEach(([rx], rIdx) => {
        tmpDummy.position.set(
          rx,
          ys[i] - h * 0.04,
          zPull - TRAY_D / 2 - armReach * 0.5,
        )
        tmpDummy.rotation.set(0, 0, 0)
        tmpDummy.scale.set(0.036, h * 0.52, armReach)
        tmpDummy.updateMatrix()
        slideArmsMesh.setMatrixAt(i * 2 + rIdx, tmpDummy.matrix)
      })

      const traceLayer = state.tracing
        ? state.traceOrder[Math.min(3, Math.max(0, state.tracePhase))]?.layerIndex
        : -1
      const isTraced = i === traceLayer
      layerOutlineMats[i].emissiveIntensity = isTraced
        ? 1.95
        : isSelected
          ? 1.25
          : isHover
            ? 0.55
            : 0.14
      layerOutlineMats[i].color.setHex(isSelected || isTraced ? 0xf6c77a : 0x725228)

      layerPoolMats[i].opacity = isTraced ? 0.34 : isSelected ? 0.24 : 0.1

      const activeBus = layerActivePathMats[i]
      if (isTraced) {
        activeBus.emissive.setHex(0xf3ad44)
        activeBus.emissiveIntensity = 1.9
      } else if (isSelected) {
        activeBus.emissive.setHex(0xe39434)
        activeBus.emissiveIntensity = 0.85
      } else {
        activeBus.emissive.setHex(0x7c4510)
        activeBus.emissiveIntensity = 0.22
      }
    }
    slideArmsMesh.instanceMatrix.needsUpdate = true

    moduleHighlightMeshes.forEach((meshes, id) => {
      const hi = id === state.selectedModuleId
      for (const mesh of meshes) {
        mesh.position.y =
          mesh.userData.baseY ??
          (mesh.userData.baseY = mesh.position.y)
        if (hi) mesh.position.y = mesh.userData.baseY + 0.026
      }
    })

    const topPinY = ys[0] + 0.03
    const botPinY = ys[3] - 0.03
    const spanH = Math.max(0.24, topPinY - botPinY)
    const centerY = (topPinY + botPinY) * 0.5

    rearRailAnchors.forEach(([rx, rz], idx) => {
      tmpDummy.position.set(rx, centerY, rz)
      tmpDummy.rotation.set(0, 0, 0)
      tmpDummy.scale.set(0.022, spanH, 0.022)
      tmpDummy.updateMatrix()
      rearRailsMesh.setMatrixAt(idx, tmpDummy.matrix)
    })
    rearRailsMesh.instanceMatrix.needsUpdate = true

    spineConduit.position.y = centerY
    spineConduit.scale.set(0.048, spanH, 0.036)

    const copperVisible = anim.explodeSmooth > 0.04
    verticalPinsMesh.visible = copperVisible
    if (copperVisible) {
      verticalBusPositions.forEach(([vx, vz], idx) => {
        tmpDummy.position.set(vx, centerY, vz)
        tmpDummy.rotation.set(0, 0, 0)
        tmpDummy.scale.set(0.013, spanH * 0.96, 0.013)
        tmpDummy.updateMatrix()
        verticalPinsMesh.setMatrixAt(idx, tmpDummy.matrix)
      })
      verticalPinsMesh.instanceMatrix.needsUpdate = true
    }

    const baseFloorY = ys[3] - LAYER_THICKNESS[3] * 0.5 - 0.14
    floorShadow.position.y = baseFloorY
    floorWarmPool.position.y = baseFloorY + 0.002

    if (state.tracing) {
      const curIdx = Math.min(3, Math.max(0, state.tracePhase))
      const curStep = state.traceOrder[curIdx]
      const nextStep = state.traceOrder[(curIdx + 1) % 4]
      const yFrom = ys[curStep.layerIndex] + 0.03
      const yTo = ys[nextStep.layerIndex] + 0.03

      traceBeam.visible = true
      traceBeam.position.y = (yFrom + yTo) * 0.5
      traceBeam.scale.set(0.026, Math.max(0.08, Math.abs(yTo - yFrom)), 0.022)

      const tProg = state.tracePaused ? 0.5 : (anim.time * 1.15) % 1
      for (let b = 0; b < tracePulses.length; b++) {
        const pulse = tracePulses[b]
        pulse.visible = true
        const phaseB = (tProg + b * 0.25) % 1
        const laneX = b === 0 ? 0 : verticalBusPositions[b % verticalBusPositions.length][0]
        const laneZ = b === 0 ? -1.03 : verticalBusPositions[b % verticalBusPositions.length][1]
        pulse.position.set(laneX, yFrom + (yTo - yFrom) * phaseB, laneZ)
      }
    } else {
      traceBeam.visible = false
      for (const pulse of tracePulses) pulse.visible = false
    }

    const targetCamY = ys[state.activeLayer] * 0.035 - (isMobile ? 0.095 : 0.195)
    anim.focusCamY += (targetCamY - anim.focusCamY) * ease

    // Three-quarter cinematic hero framing aligned to mockup angle (-0.61 rad yaw, 0.44 rad pitch)
    const baseYaw = -0.61 + anim.yawSmooth + (state.calm ? 0 : Math.sin(anim.time * 0.75) * 0.014)
    const basePitch = 0.44 + anim.pitchSmooth
    // Leave room for the nearest corner at high pitch and on narrow screens.
    const camDist = Math.max(
      4.98 + anim.explodeSmooth * 1.52 + Math.max(0, anim.pitchSmooth) * 1.8,
      6.95 / camera.aspect,
    )
    camera.position.set(
      Math.sin(baseYaw) * Math.cos(basePitch) * camDist,
      Math.sin(basePitch) * camDist + anim.focusCamY + 0.08,
      Math.cos(baseYaw) * Math.cos(basePitch) * camDist,
    )
    lookTarget.set(0, anim.focusCamY - (isMobile ? 0.08 : 0.04), 0)
    camera.lookAt(lookTarget)

    renderer.render(scene, camera)
    if (!verified) {
      // Draw counts alone can include failed shaders. Sample the center
      // column once, before the compositor clears the drawing buffer.
      const gl = glCtx
      const column = new Uint8Array(gl.drawingBufferHeight * 4)
      gl.readPixels(Math.floor(gl.drawingBufferWidth / 2), 0, 1,
        gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, column)
      if (gl.isContextLost() || !renderer.info.render.triangles ||
          !column.some((v, i) => i % 4 === 3 && v > 128 && column[i - 3] > 10)) {
        onFailure()
        return
      }
      verified = true
      onFirstFrame()
    }

    if (onProjectCallout) {
      const selMeshes = state.selectedModuleId ? moduleHighlightMeshes.get(state.selectedModuleId) : null
      if (selMeshes && selMeshes.length > 0 && !isMobile) {
        selMeshes[0].updateWorldMatrix(true, false)
        projVec.setFromMatrixPosition(selMeshes[0].matrixWorld).project(camera)
        const xPct = Math.max(12, Math.min(82, (projVec.x * 0.5 + 0.5) * 100))
        const yPct = Math.max(14, Math.min(82, (-projVec.y * 0.5 + 0.5) * 100))
        onProjectCallout({ xPct, yPct, layerIndex: state.activeLayer })
      } else {
        onProjectCallout(null)
      }
    }

    const calls = renderer.info.render.calls
    const tris = renderer.info.render.triangles
    if (calls !== lastCalls || tris !== lastTris) {
      lastCalls = calls
      lastTris = tris
      canvas.dataset.drawCalls = String(calls)
      canvas.dataset.triangles = String(tris)
    }
    canvas.dataset.geometries = String(renderer.info.memory.geometries)
    canvas.dataset.textures = String(renderer.info.memory.textures)

    const geometryMoved =
      Math.abs(anim.explodeSmooth - targetExplode) > 0.002 ||
      Math.abs(anim.activeSmooth - state.activeLayer) > 0.002 ||
      Math.abs(anim.yawSmooth - targetYaw) > 0.002 ||
      Math.abs(anim.pitchSmooth - targetPitch) > 0.002 ||
      Math.abs(anim.focusCamY - targetCamY) > 0.002 ||
      dragging

    if (geometryMoved) {
      renderer.shadowMap.needsUpdate = true
    }

    const stillMoving =
      geometryMoved ||
      (!state.calm && state.tracing && !state.tracePaused)

    if (isVisible && !disposed && stillMoving) {
      rafId = requestAnimationFrame(renderTick)
    }
  }

  function scheduleDraw() {
    if (!rafId && !disposed && isVisible) {
      rafId = requestAnimationFrame(renderTick)
    }
  }

  rebuildHardwareForProfile(initialState.profileId)
  rafId = requestAnimationFrame(renderTick)

  return {
    update(next: CoreSceneState) {
      const changed =
        next.profileId !== state.profileId ||
        next.activeLayer !== state.activeLayer ||
        next.selectedModuleId !== state.selectedModuleId ||
        next.explode !== state.explode ||
        next.progress !== state.progress ||
        next.orbitYawDeg !== state.orbitYawDeg ||
        next.orbitPitchDeg !== state.orbitPitchDeg ||
        next.tracing !== state.tracing ||
        next.tracePaused !== state.tracePaused ||
        next.tracePhase !== state.tracePhase ||
        next.calm !== state.calm
      state = { ...next }
      if (changed) scheduleDraw()
    },
    resize(nextW: number, nextH: number) {
      const w = Math.max(240, Math.round(nextW))
      const h = Math.max(240, Math.round(nextH))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      scheduleDraw()
    },
    setVisible(vis: boolean) {
      isVisible = vis
      if (vis) {
        lastTs = performance.now()
        scheduleDraw()
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    },
    getMetrics() {
      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      }
    },
    dispose() {
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('webglcontextlost', onLostEvent)
      clearProfileDynamicResources()
      for (const g of disposables.geos) g.dispose()
      for (const m of disposables.mats) m.dispose()
      for (const t of disposables.texs) t.dispose()
      environment.dispose()
      renderer.dispose()
    },
  }
}
