import * as THREE from 'three'
import type { StackProfileId, TraceStep } from './coreProfiles'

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

const CORE_FINISH = {
  pcbHex: 0x151b23,
  pcbBgCss: '#131820',
  titaniumHex: 0xc6d2dd,
  titaniumRoughness: 0.22,
  titaniumMetalness: 0.92,
  bedrockRimHex: 0x8a99a6,
  ceramicHex: 0x1c222b,
  darkAnodizedHex: 0x252e38,
  siliconHex: 0x243140,
  copperHex: 0xc07a49,
  keyColor: 0xfcf6ed,
  keyIntensity: 2.58,
  fillColor: 0x86bae2,
  fillIntensity: 1.28,
  rimColor: 0xe39b43,
  rimIntensity: 0.92,
  bounceColor: 0x6f7f8f,
  bounceIntensity: 0.48,
  envOverhead: 0xfbf7f0,
  envFill: 0x84b5dc,
  envRim: 0xdf9944,
} as const

const SLAB_W = 2.66
const SLAB_D = 1.86
const LAYER_THICKNESS = [0.118, 0.128, 0.128, 0.168] as const

type MatrixSpec = {
  x: number
  y: number
  z: number
  sx: number
  sy: number
  sz: number
  ry?: number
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

  // Neutral matte graphite micro-datum grid (eliminates brown cast)
  ctx.strokeStyle = 'rgba(196, 212, 226, 0.065)'
  ctx.lineWidth = 1
  const step = 32
  for (let x = step; x < w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 18)
    ctx.lineTo(x, h - 18)
    ctx.stroke()
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath()
    ctx.moveTo(18, y)
    ctx.lineTo(w - 18, y)
    ctx.stroke()
  }

  // Micro-via pads along datum intersections in cool satin metal
  ctx.fillStyle = 'rgba(202, 216, 228, 0.22)'
  for (let x = 64; x < w - 32; x += 64) {
    for (let y = 64; y < h - 32; y += 64) {
      ctx.beginPath()
      ctx.arc(x, y, 1.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Crisp perimeter alignment hairline & brushed-silver corner reticles
  ctx.strokeStyle = 'rgba(204, 218, 232, 0.24)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(18, 18, w - 36, h - 36)

  ctx.fillStyle = 'rgba(220, 230, 240, 0.72)'
  for (const [fx, fy] of [
    [28, 28],
    [w - 28, 28],
    [28, h - 28],
    [w - 28, h - 28],
  ]) {
    ctx.fillRect(fx - 4, fy - 0.75, 8, 1.5)
    ctx.fillRect(fx - 0.75, fy - 4, 1.5, 8)
  }

  ctx.fillStyle = 'rgba(241, 197, 126, 0.92)'
  ctx.font = '700 17px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(`${code} // ${title}`, 34, 48)

  ctx.fillStyle = 'rgba(186, 204, 218, 0.68)'
  ctx.font = '600 13px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.textAlign = 'right'
  ctx.fillText(profileTag.toUpperCase(), w - 34, 48)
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

  ctx.fillStyle = '#19212c'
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
      ctx.fillStyle = '#24303e'
      ctx.fillRect(x, y, cellW, cellH)
      ctx.strokeStyle = 'rgba(196, 214, 232, 0.34)'
      ctx.lineWidth = 1
      ctx.strokeRect(x, y, cellW, cellH)

      ctx.fillStyle = 'rgba(168, 198, 224, 0.16)'
      for (let k = 6; k < cellW - 4; k += 7) {
        ctx.fillRect(x + k, y + 5, 2, cellH - 10)
      }
      // Micro-bump silver dot array inside compute sub-array
      ctx.fillStyle = 'rgba(230, 196, 138, 0.42)'
      ctx.fillRect(x + 4, y + cellH - 6, cellW - 8, 1.5)
    }
  }

  ctx.fillStyle = 'rgba(232, 238, 244, 0.88)'
  ctx.font = '700 13px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(label.toUpperCase(), pad, s - 11)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const s = 128
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(s / 2, s / 2, 6, s / 2, s / 2, s / 2)
  grad.addColorStop(0, 'rgba(3, 6, 10, 0.82)')
  grad.addColorStop(0.55, 'rgba(4, 8, 14, 0.38)')
  grad.addColorStop(1, 'rgba(4, 8, 14, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function buildStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  spec: typeof CORE_FINISH,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x0c1219)

  const panelGeo = new THREE.PlaneGeometry(1, 1)
  const softPanels: {
    pos: [number, number, number]
    rot: [number, number, number]
    scale: [number, number]
    color: number
  }[] = [
    // Overhead broad studio softbox for crisp bevel specular streaks
    { pos: [2.0, 5.1, 2.3], rot: [Math.PI / 2.25, 0, -0.28], scale: [8.2, 5.6], color: spec.envOverhead },
    // Cool left fill softbox card for clean dark-graphite separation
    { pos: [-5.2, 2.2, 2.8], rot: [0, Math.PI / 2.5, 0], scale: [6.2, 4.4], color: spec.envFill },
    // Focused rear silhouette grazing strip
    { pos: [-0.8, 2.1, -5.2], rot: [0.22, 0, 0], scale: [7.0, 2.4], color: spec.envRim },
    // Subtle front-lower metallic bevel kicker card
    { pos: [2.2, -3.2, 3.8], rot: [-Math.PI / 3.2, 0, 0], scale: [6.8, 3.0], color: 0x2c3b4c },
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

  const rt = pmrem.fromScene(envScene, 0.035)
  panelGeo.dispose()
  for (const m of mats) m.dispose()
  pmrem.dispose()
  return rt.texture
}

function createRoundedPlateGeometry(
  w: number,
  h: number,
  d: number,
  r = 0.085,
  bevelThickness = 0.011,
  bevelSize = 0.013,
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
  width,
  height,
  isMobile,
  initialState,
  onHoverLayer,
  onSelectLayer,
  onSelectModule,
  onOrbitDrag,
  onContextLost,
}: {
  canvas: HTMLCanvasElement
  width: number
  height: number
  isMobile: boolean
  initialState: CoreSceneState
  onHoverLayer: (index: number | null) => void
  onSelectLayer: (index: number) => void
  onSelectModule: (moduleId: string | null) => void
  onOrbitDrag: (yawDeg: number, pitchDeg: number) => void
  onContextLost: () => void
}): CoreSceneController {
  const finishSpec = CORE_FINISH

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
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
  renderer.toneMappingExposure = 1.08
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
  const envTex = trackTex(buildStudioEnvironment(renderer, finishSpec))
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(30, Math.max(0.5, width / height), 0.1, 30)
  const lookTarget = new THREE.Vector3(0, 0, 0)

  // Calibrated industrial studio lighting rig with subtle interior shadow bounce
  const hemiLight = new THREE.HemisphereLight(0xaac8df, 0x161f29, 0.72)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight(finishSpec.keyColor, finishSpec.keyIntensity)
  keyLight.position.set(2.9, 5.2, 3.4)
  keyLight.castShadow = true
  const shadowDim = isMobile || isSoftwareGpu ? 512 : 1024
  keyLight.shadow.mapSize.set(shadowDim, shadowDim)
  keyLight.shadow.camera.near = 1.2
  keyLight.shadow.camera.far = 12.5
  keyLight.shadow.camera.left = -2.35
  keyLight.shadow.camera.right = 2.35
  keyLight.shadow.camera.top = 2.35
  keyLight.shadow.camera.bottom = -2.35
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.normalBias = 0.015
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight(finishSpec.fillColor, finishSpec.fillIntensity)
  fillLight.position.set(-3.3, 0.75, 3.9)
  scene.add(fillLight)

  const lowerBounceLight = new THREE.DirectionalLight(
    finishSpec.bounceColor,
    finishSpec.bounceIntensity,
  )
  lowerBounceLight.position.set(2.4, -0.45, 3.2)
  scene.add(lowerBounceLight)

  const rimLight = new THREE.DirectionalLight(finishSpec.rimColor, finishSpec.rimIntensity)
  rimLight.position.set(-0.9, 2.2, -3.9)
  scene.add(rimLight)

  // Calibrated PBR Material Palette
  const matPcb = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.pcbHex,
      roughness: 0.72,
      metalness: 0.1,
      envMapIntensity: 0.75,
    }),
  )
  const matCeramic = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.ceramicHex,
      roughness: 0.52,
      metalness: 0.16,
      envMapIntensity: 0.92,
    }),
  )
  const matTitanium = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.titaniumHex,
      roughness: finishSpec.titaniumRoughness,
      metalness: finishSpec.titaniumMetalness,
      envMapIntensity: 1.38,
    }),
  )
  const matBedrockRim = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.bedrockRimHex,
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 1.28,
    }),
  )
  const matDarkAnodized = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.darkAnodizedHex,
      roughness: 0.34,
      metalness: 0.78,
      envMapIntensity: 1.12,
    }),
  )
  const matSilicon = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.siliconHex,
      roughness: 0.11,
      metalness: 0.56,
      envMapIntensity: 1.75,
    }),
  )
  const matCopper = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.copperHex,
      roughness: 0.25,
      metalness: 0.9,
      envMapIntensity: 1.24,
    }),
  )
  const matAmberActive = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c47a,
      emissive: 0xe39434,
      emissiveIntensity: 1.15,
      roughness: 0.22,
      metalness: 0.52,
    }),
  )
  const matTraceIdle = trackMat(
    new THREE.MeshStandardMaterial({
      color: finishSpec.copperHex,
      emissive: 0x623a12,
      emissiveIntensity: 0.06,
      roughness: 0.28,
      metalness: 0.88,
    }),
  )
  const matDimmedDie = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1c222a,
      roughness: 0.65,
      metalness: 0.16,
      envMapIntensity: 0.42,
    }),
  )

  const unitBox = trackGeo(new THREE.BoxGeometry(1, 1, 1))
  const unitCyl = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 12))
  const unitSphere = trackGeo(new THREE.SphereGeometry(1, 12, 12))
  const aoTex = trackTex(createSoftShadowTexture())
  const aoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    }),
  )
  const aoPlane = trackGeo(new THREE.PlaneGeometry(1, 1))

  const floorShadow = new THREE.Mesh(aoPlane, aoMat.clone())
  trackMat(floorShadow.material as THREE.Material)
  floorShadow.rotation.x = -Math.PI / 2
  floorShadow.scale.set(SLAB_W * 1.38, SLAB_D * 1.48, 1)
  scene.add(floorShadow)

  const coreRoot = new THREE.Group()
  scene.add(coreRoot)

  // Batched twin rear guide rails (1 instanced draw call instead of 2)
  const rearRailAnchors: [number, number][] = [
    [-1.02, -1.04],
    [1.02, -1.04],
  ]
  const rearRailsMesh = new THREE.InstancedMesh(unitCyl, matTitanium, 2)
  rearRailsMesh.castShadow = true
  coreRoot.add(rearRailsMesh)

  // Batched cantilevered slide arms (1 instanced draw call across all 8 arms)
  const slideArmsMesh = new THREE.InstancedMesh(unitBox, matTitanium, 8)
  coreRoot.add(slideArmsMesh)

  // Central rear optical spine & waveguide trace beam
  const spineConduit = new THREE.Mesh(unitBox, matDarkAnodized)
  spineConduit.position.set(0, 0, -1.03)
  spineConduit.castShadow = true
  coreRoot.add(spineConduit)

  const traceBeam = new THREE.Mesh(unitBox, matAmberActive)
  traceBeam.position.set(0, 0, -1.004)
  traceBeam.visible = false
  coreRoot.add(traceBeam)

  // Batched internal vertical copper pins (1 instanced draw call instead of 6)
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

  // Request-trace telemetry pulse capsules (batched? small 4-node pool stays cheap)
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

  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group()
    const h = LAYER_THICKNESS[i]

    // Continuous 360-degree brushed titanium machined carrier rim (shared across identical thicknesses)
    const rimGeo = getCachedPlateGeo(SLAB_W + 0.036, h * 0.54, SLAB_D + 0.036, 0.098, 0.011, 0.013)
    const rimMesh = new THREE.Mesh(rimGeo, i === 3 ? matBedrockRim : matTitanium)
    rimMesh.position.y = -h * 0.14
    rimMesh.castShadow = true
    rimMesh.receiveShadow = true
    rimMesh.userData = { layerIndex: i }
    g.add(rimMesh)
    clickTargets.push(rimMesh)

    // Upper matte graphite core deck recessed inside metallic perimeter lip
    const deckGeo = getCachedPlateGeo(SLAB_W - 0.056, h * 0.42, SLAB_D - 0.056, 0.078, 0.009, 0.01)
    const deckMesh = new THREE.Mesh(deckGeo, matPcb)
    deckMesh.position.y = h * 0.18
    deckMesh.castShadow = true
    deckMesh.receiveShadow = true
    deckMesh.userData = { layerIndex: i }
    g.add(deckMesh)
    clickTargets.push(deckMesh)

    // Top calibrated silkscreen datum surface flush above graphite deck
    const plateMat = trackMat(
      new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.08,
        envMapIntensity: 0.72,
      }),
    )
    const platePlane = new THREE.Mesh(aoPlane, plateMat)
    platePlane.rotation.x = -Math.PI / 2
    platePlane.scale.set(SLAB_W - 0.1, SLAB_D - 0.1, 1)
    platePlane.position.y = h * 0.39 + 0.011
    platePlane.receiveShadow = true
    platePlane.userData = { layerIndex: i }
    g.add(platePlane)
    topEngravingPlanes.push(platePlane)
    clickTargets.push(platePlane)

    // Inter-layer soft AO disc
    const subAo = new THREE.Mesh(aoPlane, aoMat)
    subAo.rotation.x = -Math.PI / 2
    subAo.scale.set(SLAB_W * 1.06, SLAB_D * 1.08, 1)
    subAo.position.y = -h * 0.42 - 0.015
    g.add(subAo)

    // Restrained precision amber focus slot integrated on front metallic rim
    const statusMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6aa58,
        emissive: 0xe39434,
        emissiveIntensity: 0.0,
        roughness: 0.28,
        metalness: 0.56,
      }),
    )
    const statusStrip = new THREE.Mesh(unitBox, statusMat)
    statusStrip.scale.set(SLAB_W * 0.44, 0.015, 0.022)
    statusStrip.position.set(0, -h * 0.14, (SLAB_D + 0.036) / 2 + 0.008)
    g.add(statusStrip)
    layerOutlineMats.push(statusMat)

    const activeMat = trackMat(matTraceIdle.clone())
    layerActivePathMats.push(activeMat)

    const dyn = new THREE.Group()
    dyn.position.y = h * 0.39 + 0.012
    g.add(dyn)
    dynamicContentGroups.push(dyn)

    coreRoot.add(g)
    layerGroups.push(g)
  }

  let currentBuiltProfile: StackProfileId | null = null
  const staticClickCount = clickTargets.length // 12 static hit surfaces (3 * 4 layers)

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
        sy: 0.008,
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
        createEngravingTexture(code, title, profileId, finishSpec.pcbBgCss),
      )
      engMat.map = nextTex
      engMat.needsUpdate = true

      const activeBus = layerActivePathMats[i]
      const staticCopperRects: MatrixSpec[] = []
      const activeCopperRects: MatrixSpec[] = []

      if (i === 0) {
        // ============================================================
        // STRATUM 01: SILICON CORE (COMPUTE PACKAGE + COPPER RDL)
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

        // Brushed titanium trim collar around dark ceramic interposer
        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: 0.04,
          w: isAws ? 1.62 : 1.78,
          h: 0.014,
          d: 1.1,
          mat: matDarkAnodized,
          layerIndex: 0,
          castShadow: false,
        })
        addComponentBox(dyn, {
          x: 0,
          y: 0.014,
          z: 0.04,
          w: isAws ? 1.54 : 1.7,
          h: 0.018,
          d: 1.02,
          mat: matCeramic,
          layerIndex: 0,
        })

        if (isAws) {
          addComponentBox(dyn, {
            x: -0.34,
            y: 0.032,
            z: 0.04,
            w: 0.56,
            h: 0.034,
            d: 0.62,
            mat: matDimmedDie,
            layerIndex: 0,
            moduleId: modIds[0],
          })
          addComponentBox(dyn, {
            x: 0.36,
            y: 0.032,
            z: 0.04,
            w: 0.56,
            h: 0.034,
            d: 0.62,
            mat: matDarkAnodized,
            layerIndex: 0,
            moduleId: modIds[1],
          })
          pushTraceSegments(activeCopperRects, [[-0.06, 0.04], [0.08, 0.04]], 0.038, 0.024)
        } else {
          const dieHeight = 0.042
          const leftW = profileId === 'mortgage' ? 0.64 : 0.58
          const rightW = profileId === 'civic' ? 0.55 : 0.58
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

          const chipY = 0.032 + dieHeight / 2 + 0.011

          for (const [cx, cw, lbl, mId] of [
            [-0.39, leftW, leftLabel, modIds[0]],
            [0.39, rightW, rightLabel, modIds[1]],
          ] as const) {
            const chipGeo = createRoundedPlateGeometry(cw, dieHeight, 0.66, 0.038, 0.01, 0.012)
            profileDynamicGeos.add(chipGeo)
            const chip = new THREE.Mesh(chipGeo, matSilicon)
            chip.position.set(cx, chipY, 0.04)
            chip.castShadow = true
            chip.receiveShadow = true
            chip.userData = { layerIndex: 0, moduleId: mId }
            dyn.add(chip)
            clickTargets.push(chip)

            const dieTex = createSiliconDieTexture(lbl)
            profileDynamicTexs.add(dieTex)
            const dieFaceMat = new THREE.MeshStandardMaterial({
              map: dieTex,
              roughness: 0.14,
              metalness: 0.48,
              envMapIntensity: 1.65,
            })
            profileDynamicMats.add(dieFaceMat)
            const dieFace = new THREE.Mesh(aoPlane, dieFaceMat)
            dieFace.rotation.x = -Math.PI / 2
            dieFace.scale.set(cw - 0.05, 0.6, 1)
            dieFace.position.set(cx, 0.032 + dieHeight + 0.023, 0.04)
            dieFace.userData = { layerIndex: 0, moduleId: mId }
            dyn.add(dieFace)
            clickTargets.push(dieFace)
            moduleHighlightMeshes.set(mId, [chip, dieFace])
          }

          // Fine copper interconnect die-to-die micro-bridge
          for (let b = -2; b <= 2; b++) {
            const target = b === 0 ? activeCopperRects : staticCopperRects
            pushTraceSegments(
              target,
              [
                [-0.08, 0.04 + b * 0.08],
                [0.08, 0.04 + b * 0.08],
              ],
              0.038,
              0.013,
            )
          }
        }

        // Batched perimeter copper bond pads (28 fine-pitch pins = 1 instanced draw call)
        const padSpecs: MatrixSpec[] = []
        for (let k = -6; k <= 6; k++) {
          padSpecs.push(
            { x: k * 0.135, y: 0.012, z: -0.58, sx: 0.044, sy: 0.012, sz: 0.068 },
            { x: k * 0.135, y: 0.012, z: 0.66, sx: 0.044, sy: 0.012, sz: 0.068 },
          )
        }
        padSpecs.push(
          { x: -0.94, y: 0.012, z: -0.14, sx: 0.068, sy: 0.012, sz: 0.044 },
          { x: 0.94, y: 0.012, z: 0.22, sx: 0.068, sy: 0.012, sz: 0.044 },
        )
        dyn.add(createInstancedBoxes(unitBox, matCopper, padSpecs))

        pushTraceSegments(
          activeCopperRects,
          [[-0.74, 0.04], [-1.04, 0.04], [-1.04, 0.52]],
          0.009,
          0.02,
        )
        pushTraceSegments(
          staticCopperRects,
          [[0.74, 0.04], [1.04, 0.04], [1.04, -0.44]],
          0.009,
          0.02,
        )
      } else if (i === 1) {
        // ============================================================
        // STRATUM 02: ENGINE MODULE (MILLED SERVICE HOUSINGS + IPC)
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

        const modW = 0.86
        const modD = 0.94
        const modH = 0.086

        addComponentBox(dyn, {
          x: -0.58,
          y: 0,
          z: 0.04,
          w: modW,
          h: modH * 0.72,
          d: modD,
          mat: matDarkAnodized,
          layerIndex: 1,
          moduleId: modIds[0],
        })
        addComponentBox(dyn, {
          x: -0.58,
          y: modH * 0.72,
          z: 0.04,
          w: modW - 0.08,
          h: modH * 0.34,
          d: modD - 0.1,
          mat: matTitanium,
          layerIndex: 1,
          moduleId: modIds[0],
        })

        // Corner precision fasteners + central datum bar on left milled controller (1 instanced call)
        const screwSpecs: MatrixSpec[] = [
          [-0.93, -0.35],
          [-0.23, -0.35],
          [-0.93, 0.43],
          [-0.23, 0.43],
        ].map(([sx, sz]) => ({ x: sx, y: modH * 1.07, z: sz, sx: 0.022, sy: 0.01, sz: 0.022 }))
        screwSpecs.push({ x: -0.58, y: modH * 1.07, z: 0.04, sx: 0.42, sy: 0.01, sz: 0.026 })
        dyn.add(createInstancedBoxes(unitBox, matDarkAnodized, screwSpecs))

        addComponentBox(dyn, {
          x: 0.58,
          y: 0,
          z: 0.04,
          w: modW,
          h: modH * 0.72,
          d: modD,
          mat: matCeramic,
          layerIndex: 1,
          moduleId: modIds[1],
        })

        const ribSpecs: MatrixSpec[] = []
        for (let r = 0; r < 6; r++) {
          ribSpecs.push({
            x: 0.58,
            y: modH * 0.84,
            z: -0.29 + r * 0.13,
            sx: modW - 0.14,
            sy: 0.022,
            sz: 0.048,
          })
        }
        dyn.add(createInstancedBoxes(unitBox, matTitanium, ribSpecs))

        // Front copper I/O header contacts (8 fine-pitch fingers)
        const ioSpecs: MatrixSpec[] = []
        for (let k = 0; k < 8; k++) {
          ioSpecs.push({
            x: -0.88 + k * 0.25,
            y: 0.024,
            z: 0.72,
            sx: 0.11,
            sy: 0.032,
            sz: 0.082,
          })
        }
        dyn.add(createInstancedBoxes(unitBox, matCopper, ioSpecs))

        pushTraceSegments(activeCopperRects, [[-0.14, -0.06], [0.14, -0.06]], 0.012, 0.03)
        pushTraceSegments(activeCopperRects, [[-0.14, 0.14], [0.14, 0.14]], 0.012, 0.024)
        pushTraceSegments(staticCopperRects, [[-0.86, 0.58], [0.86, 0.58]], 0.01, 0.02)
      } else if (i === 2) {
        // ============================================================
        // STRATUM 03: MEMORY ARRAY (MULTI-TIER STACKS / VOLATILE SRAM)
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
              x: -0.66 + b * 0.44,
              y: 0,
              z: 0.06,
              w: 0.28,
              h: 0.032,
              d: 0.86,
              mat: b % 2 === 0 ? matCeramic : matTitanium,
              layerIndex: 2,
              moduleId: modIds[b < 2 ? 0 : 1],
            })
          }
          pushTraceSegments(activeCopperRects, [[-0.88, 0.56], [0.88, 0.56]], 0.012, 0.028)
        } else {
          // 3-tier stepped memory towers (graphite base + silver inter-die shim + silicon top cap)
          const bankXs = [-0.74, -0.25, 0.25, 0.74]
          const shimSpecs: MatrixSpec[] = []
          bankXs.forEach((bx, bIdx) => {
            const mod = modIds[bIdx < 2 ? 0 : 1]
            addComponentBox(dyn, {
              x: bx,
              y: 0,
              z: 0.04,
              w: 0.36,
              h: 0.044,
              d: 0.96,
              mat: matDarkAnodized,
              layerIndex: 2,
              moduleId: mod,
            })
            shimSpecs.push({
              x: bx,
              y: 0.049,
              z: 0.04,
              sx: 0.34,
              sy: 0.011,
              sz: 0.92,
            })
            addComponentBox(dyn, {
              x: bx,
              y: 0.055,
              z: 0.04,
              w: 0.3,
              h: 0.032,
              d: 0.84,
              mat: bIdx === 1 ? matSilicon : matCeramic,
              layerIndex: 2,
              moduleId: mod,
            })
          })
          dyn.add(createInstancedBoxes(unitBox, matTitanium, shimSpecs))

          pushTraceSegments(activeCopperRects, [[-0.95, 0.6], [0.95, 0.6]], 0.012, 0.028)
          for (const bx of bankXs) {
            pushTraceSegments(staticCopperRects, [[bx, 0.6], [bx, 0.52]], 0.012, 0.018)
          }
        }
      } else {
        // ============================================================
        // STRATUM 04: BEDROCK CHASSIS (ISOLATED ZONES + COOLING FINS)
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
          x: -0.58,
          y: 0,
          z: 0.04,
          w: 0.94,
          h: 0.056,
          d: 0.84,
          mat: matCeramic,
          layerIndex: 3,
          moduleId: modIds[0],
        })
        addComponentBox(dyn, {
          x: 0.58,
          y: 0,
          z: 0.04,
          w: 0.94,
          h: 0.056,
          d: 0.84,
          mat: matCeramic,
          layerIndex: 3,
          moduleId: modIds[1],
        })

        // Central security-group structural divide rail
        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: 0.04,
          w: 0.078,
          h: 0.072,
          d: 1.04,
          mat: matTitanium,
          layerIndex: 3,
        })

        // Structural corner mounting hex collars
        const standoffSpecs: MatrixSpec[] = [
          [-1.12, -0.74],
          [1.12, -0.74],
          [-1.12, 0.74],
          [1.12, 0.74],
        ].map(([sx, sz]) => ({ x: sx, y: 0.016, z: sz, sx: 0.048, sy: 0.03, sz: 0.048 }))
        dyn.add(createInstancedBoxes(unitCyl, matTitanium, standoffSpecs))

        pushTraceSegments(activeCopperRects, [[-0.98, 0.64], [0.98, 0.64]], 0.014, 0.036)
        pushTraceSegments(activeCopperRects, [[-0.58, 0.64], [-0.58, 0.46]], 0.014, 0.022)
        pushTraceSegments(activeCopperRects, [[0.58, 0.64], [0.58, 0.46]], 0.014, 0.022)

        const finSpecs: MatrixSpec[] = []
        const finCount = 14
        for (let f = 0; f < finCount; f++) {
          finSpecs.push({
            x: -1.04 + f * 0.16,
            y: 0.042,
            z: -0.68,
            sx: 0.046,
            sy: 0.072,
            sz: 0.24,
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
    onContextLost()
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.addEventListener('webglcontextlost', onLostEvent)

  const renderTick = (ts: number) => {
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

    // Crisp 4.0cm assembled seam gap up to clean unclipped 100% exploded view
    const gaps = [0.04, 0.04, 0.04]
    const baseGap = 0.04 + anim.explodeSmooth * 0.44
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

    for (let i = 0; i < 4; i++) {
      const grp = layerGroups[i]
      const isSelected = i === state.activeLayer
      const isHover = hoveredIdx === i
      const zPull = isSelected ? 0.14 : isHover ? 0.05 : 0
      grp.position.set(0, ys[i], zPull)

      // Update batched rear telescoping cantilever sleeves seamlessly to rear guide rails
      const armReach = Math.max(0.08, 0.11 + zPull)
      const h = LAYER_THICKNESS[i]
      rearRailAnchors.forEach(([rx], rIdx) => {
        tmpDummy.position.set(
          rx,
          ys[i] - h * 0.14,
          zPull - SLAB_D / 2 - armReach * 0.5,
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
      layerOutlineMats[i].emissiveIntensity = isTraced ? 1.8 : isSelected ? 1.1 : isHover ? 0.45 : 0.0
      layerOutlineMats[i].color.setHex(isSelected || isTraced ? 0xf4c47a : 0x5c4728)

      const activeBus = layerActivePathMats[i]
      if (isTraced) {
        activeBus.emissive.setHex(0xf1a946)
        activeBus.emissiveIntensity = 1.65
      } else if (isSelected) {
        activeBus.emissive.setHex(0xe39434)
        activeBus.emissiveIntensity = 0.72
      } else {
        activeBus.emissive.setHex(0x623a12)
        activeBus.emissiveIntensity = 0.06
      }
    }
    slideArmsMesh.instanceMatrix.needsUpdate = true

    moduleHighlightMeshes.forEach((meshes, id) => {
      const hi = id === state.selectedModuleId
      for (const mesh of meshes) {
        mesh.position.y =
          mesh.userData.baseY ??
          (mesh.userData.baseY = mesh.position.y)
        if (hi) mesh.position.y = mesh.userData.baseY + 0.024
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

    floorShadow.position.y = ys[3] - LAYER_THICKNESS[3] / 2 - 0.14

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
        const laneZ = b === 0 ? -0.99 : verticalBusPositions[b % verticalBusPositions.length][1]
        pulse.position.set(laneX, yFrom + (yTo - yFrom) * phaseB, laneZ)
      }
    } else {
      traceBeam.visible = false
      for (const pulse of tracePulses) pulse.visible = false
    }

    const targetCamY = ys[state.activeLayer] * 0.22
    anim.focusCamY += (targetCamY - anim.focusCamY) * ease

    const baseYaw = -0.58 + anim.yawSmooth + (state.calm ? 0 : Math.sin(anim.time * 0.8) * 0.02)
    const basePitch = 0.45 + anim.pitchSmooth
    // Closer framing with automatic 100% exploded & mobile bottom-caption clearance
    const camDist = (isMobile ? 4.88 : 4.78) + anim.explodeSmooth * 1.18
    camera.position.set(
      Math.sin(baseYaw) * Math.cos(basePitch) * camDist,
      Math.sin(basePitch) * camDist + anim.focusCamY + 0.1,
      Math.cos(baseYaw) * Math.cos(basePitch) * camDist,
    )
    lookTarget.set(0, anim.focusCamY - (isMobile ? 0.08 : 0.03), 0)
    camera.lookAt(lookTarget)

    renderer.render(scene, camera)

    const calls = renderer.info.render.calls
    const tris = renderer.info.render.triangles
    if (calls !== lastCalls || tris !== lastTris) {
      lastCalls = calls
      lastTris = tris
      canvas.dataset.drawCalls = String(calls)
      canvas.dataset.triangles = String(tris)
    }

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
      renderer.dispose()
    },
  }
}
