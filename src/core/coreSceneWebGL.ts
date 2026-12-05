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

const SLAB_W = 2.68
const SLAB_D = 1.88
const LAYER_THICKNESS = [0.115, 0.125, 0.125, 0.165] as const

function createEngravingTexture(
  code: string,
  title: string,
  profileTag: string,
): THREE.CanvasTexture {
  const w = 512
  const h = 384
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!

  ctx.fillStyle = '#111820'
  ctx.fillRect(0, 0, w, h)

  // Subtle substrate grid & machined micro-via matrix
  ctx.strokeStyle = 'rgba(216, 152, 86, 0.085)'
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

  // Micro-via pads along datum intersections
  ctx.fillStyle = 'rgba(220, 178, 122, 0.2)'
  for (let x = 64; x < w - 32; x += 64) {
    for (let y = 64; y < h - 32; y += 64) {
      ctx.beginPath()
      ctx.arc(x, y, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Precision perimeter etched hairline & corner fiducial marks
  ctx.strokeStyle = 'rgba(220, 178, 122, 0.34)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(18, 18, w - 36, h - 36)

  ctx.fillStyle = 'rgba(237, 191, 119, 0.78)'
  for (const [fx, fy] of [
    [28, 28],
    [w - 28, 28],
    [28, h - 28],
    [w - 28, h - 28],
  ]) {
    ctx.fillRect(fx - 4, fy - 0.75, 8, 1.5)
    ctx.fillRect(fx - 0.75, fy - 4, 1.5, 8)
  }

  // Restrained hardware silkscreen designation
  ctx.fillStyle = 'rgba(241, 197, 126, 0.9)'
  ctx.font = '700 17px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(`${code} // ${title}`, 34, 48)

  ctx.fillStyle = 'rgba(182, 200, 212, 0.62)'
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

  ctx.fillStyle = '#1b2430'
  ctx.fillRect(0, 0, s, s)

  // Photolithography core execution tiles (2x3 symmetric compute sub-arrays)
  const pad = 18
  const cols = 2
  const rows = 3
  const cellW = (s - pad * 2 - (cols - 1) * 8) / cols
  const cellH = (s - pad * 2 - 22 - (rows - 1) * 7) / rows

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = pad + col * (cellW + 8)
      const y = pad + r * (cellH + 7)
      ctx.fillStyle = '#253242'
      ctx.fillRect(x, y, cellW, cellH)
      ctx.strokeStyle = 'rgba(225, 168, 94, 0.36)'
      ctx.lineWidth = 1
      ctx.strokeRect(x, y, cellW, cellH)

      // Internal tensor ALU trace striations
      ctx.fillStyle = 'rgba(162, 196, 224, 0.12)'
      for (let k = 6; k < cellW - 4; k += 8) {
        ctx.fillRect(x + k, y + 5, 2, cellH - 10)
      }
    }
  }

  ctx.fillStyle = 'rgba(241, 197, 126, 0.88)'
  ctx.font = '700 13px ui-monospace, "Cascadia Mono", Consolas, monospace'
  ctx.fillText(label.toUpperCase(), pad, s - 12)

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
  grad.addColorStop(0, 'rgba(3, 6, 10, 0.85)')
  grad.addColorStop(0.55, 'rgba(4, 8, 14, 0.42)')
  grad.addColorStop(1, 'rgba(4, 8, 14, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x0b1219)

  const panelGeo = new THREE.PlaneGeometry(1, 1)
  const softPanels: {
    pos: [number, number, number]
    rot: [number, number, number]
    scale: [number, number]
    color: number
  }[] = [
    { pos: [2.2, 5.2, 2.0], rot: [Math.PI / 2.2, 0, -0.3], scale: [7.5, 5.2], color: 0xf7eee0 },
    { pos: [-5.4, 2.0, 2.5], rot: [0, Math.PI / 2.5, 0], scale: [5.5, 4.2], color: 0x7ba8cb },
    { pos: [-0.8, 1.9, -5.2], rot: [0.22, 0, 0], scale: [6.8, 2.2], color: 0xdc9e4e },
    { pos: [0, -4.5, 0], rot: [-Math.PI / 2, 0, 0], scale: [10, 10], color: 0x16222e },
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

  const rt = pmrem.fromScene(envScene, 0.04)
  panelGeo.dispose()
  for (const m of mats) m.dispose()
  pmrem.dispose()
  return rt.texture
}

function createRoundedPlateGeometry(w: number, h: number, d: number, r = 0.08): THREE.ExtrudeGeometry {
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
    bevelThickness: 0.012,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 8,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -h / 2, 0)
  return geo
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
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
  renderer.setSize(width, height, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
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
  // Track per-profile dynamically rebuilt resources separately so profile switches never accumulate GPU objects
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
  const envTex = trackTex(buildStudioEnvironment(renderer))
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(32, Math.max(0.5, width / height), 0.1, 30)
  const lookTarget = new THREE.Vector3(0, 0, 0)

  // Three-point hardware studio lighting + warm rim & horizon separation fill
  const hemiLight = new THREE.HemisphereLight(0x9fc2db, 0x0a1117, 0.56)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.35)
  keyLight.position.set(2.9, 5.2, 3.3)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024)
  keyLight.shadow.camera.near = 1.2
  keyLight.shadow.camera.far = 12.5
  keyLight.shadow.camera.left = -2.35
  keyLight.shadow.camera.right = 2.35
  keyLight.shadow.camera.top = 2.35
  keyLight.shadow.camera.bottom = -2.35
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.normalBias = 0.016
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight(0x88b8de, 1.15)
  fillLight.position.set(-3.2, 0.55, 3.8)
  scene.add(fillLight)

  const lowerBounceLight = new THREE.DirectionalLight(0xe5a254, 0.56)
  lowerBounceLight.position.set(2.5, -0.35, 3.2)
  scene.add(lowerBounceLight)

  const rimLight = new THREE.DirectionalLight(0xe5a254, 1.1)
  rimLight.position.set(-0.9, 2.2, -3.9)
  scene.add(rimLight)

  // Precision Semiconductor Core calibrated PBR materials
  const matPcb = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141c24,
      roughness: 0.74,
      metalness: 0.09,
      envMapIntensity: 0.72,
    }),
  )
  const matCeramic = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e252d,
      roughness: 0.54,
      metalness: 0.16,
      envMapIntensity: 0.9,
    }),
  )
  const matTitanium = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x93a3af,
      roughness: 0.27,
      metalness: 0.88,
      envMapIntensity: 1.2,
    }),
  )
  const matDarkAnodized = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x26313c,
      roughness: 0.34,
      metalness: 0.78,
      envMapIntensity: 1.04,
    }),
  )
  const matSilicon = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222d3a,
      roughness: 0.15,
      metalness: 0.45,
      envMapIntensity: 1.55,
    }),
  )
  const matCopper = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd08346,
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.22,
    }),
  )
  const matAmberActive = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c47a,
      emissive: 0xe39434,
      emissiveIntensity: 1.1,
      roughness: 0.24,
      metalness: 0.55,
    }),
  )
  const matTraceIdle = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc27b42,
      emissive: 0x704114,
      emissiveIntensity: 0.08,
      roughness: 0.28,
      metalness: 0.88,
    }),
  )
  const matDimmedDie = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d242b,
      roughness: 0.65,
      metalness: 0.16,
      envMapIntensity: 0.4,
    }),
  )

  const unitBox = trackGeo(new THREE.BoxGeometry(1, 1, 1))
  const unitCyl = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 14))
  const unitSphere = trackGeo(new THREE.SphereGeometry(1, 14, 14))
  const aoTex = trackTex(createSoftShadowTexture())
  const aoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.56,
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

  // Rear precision cantilevered guide rails + central optical spine (clear of Z slide travel, zero intersection!)
  const rearRailAnchors: [number, number][] = [
    [-1.02, -1.04],
    [1.02, -1.04],
  ]
  const rearRails: THREE.Mesh[] = []
  for (const [rx, rz] of rearRailAnchors) {
    const rail = new THREE.Mesh(unitCyl, matTitanium)
    rail.position.set(rx, 0, rz)
    rail.castShadow = true
    coreRoot.add(rail)
    rearRails.push(rail)
  }

  // Central rear interconnect waveguide column & active trace beam
  const spineConduit = new THREE.Mesh(unitBox, matDarkAnodized)
  spineConduit.position.set(0, 0, -1.03)
  spineConduit.castShadow = true
  coreRoot.add(spineConduit)

  const traceBeam = new THREE.Mesh(unitBox, matAmberActive)
  traceBeam.position.set(0, 0, -1.005)
  traceBeam.visible = false
  coreRoot.add(traceBeam)

  // Internal high-speed copper vertical data pins visible between strata when exploding
  const verticalCopperBuses: THREE.Mesh[] = []
  const verticalBusPositions: [number, number][] = [
    [-0.48, 0.14],
    [-0.16, 0.14],
    [0.16, 0.14],
    [0.48, 0.14],
    [-0.32, -0.22],
    [0.32, -0.22],
  ]
  for (const [vx, vz] of verticalBusPositions) {
    const bMesh = new THREE.Mesh(unitCyl, matTraceIdle)
    bMesh.position.set(vx, 0, vz)
    bMesh.scale.set(0.014, 1, 0.014)
    coreRoot.add(bMesh)
    verticalCopperBuses.push(bMesh)
  }

  // Request-trace telemetry pulse capsules along vertical bus lanes and rear spine
  const tracePulses: THREE.Mesh[] = []
  for (let t = 0; t < 4; t++) {
    const pulse = new THREE.Mesh(unitSphere, matAmberActive)
    pulse.scale.setScalar(0.034)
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
  const layerSlideArms: [THREE.Mesh, THREE.Mesh][] = []
  const clickTargets: THREE.Object3D[] = []

  const layerTitles: readonly [string, string][] = [
    ['01', 'SILICON CORE'],
    ['02', 'ENGINE MODULE'],
    ['03', 'MEMORY ARRAY'],
    ['04', 'BEDROCK CHASSIS'],
  ]

  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group()
    const h = LAYER_THICKNESS[i]
    const slabGeo = trackGeo(createRoundedPlateGeometry(SLAB_W, h, SLAB_D, 0.09))
    const slabMesh = new THREE.Mesh(slabGeo, i === 3 ? matDarkAnodized : matPcb)
    slabMesh.castShadow = true
    slabMesh.receiveShadow = true
    slabMesh.userData = { layerIndex: i }
    g.add(slabMesh)
    clickTargets.push(slabMesh)

    // Brushed titanium bezel perimeter collar
    const frontRim = new THREE.Mesh(unitBox, matTitanium)
    frontRim.scale.set(SLAB_W - 0.14, h * 0.72, 0.026)
    frontRim.position.set(0, 0, SLAB_D / 2 + 0.008)
    g.add(frontRim)

    const backRim = new THREE.Mesh(unitBox, matTitanium)
    backRim.scale.set(SLAB_W - 0.14, h * 0.72, 0.026)
    backRim.position.set(0, 0, -SLAB_D / 2 - 0.008)
    g.add(backRim)

    const sideBarL = new THREE.Mesh(unitBox, matDarkAnodized)
    sideBarL.scale.set(0.026, h * 0.88, SLAB_D - 0.14)
    sideBarL.position.set(-SLAB_W / 2 - 0.008, 0, 0)
    g.add(sideBarL)

    const sideBarR = new THREE.Mesh(unitBox, matDarkAnodized)
    sideBarR.scale.set(0.026, h * 0.88, SLAB_D - 0.14)
    sideBarR.position.set(SLAB_W / 2 + 0.008, 0, 0)
    g.add(sideBarR)

    // Cantilevered titanium telescoping slide arms connecting rear board rim cleanly to rear guide rails
    const armL = new THREE.Mesh(unitBox, matTitanium)
    armL.position.set(-1.02, 0, -SLAB_D / 2 - 0.04)
    armL.scale.set(0.036, h * 0.65, 0.09)
    g.add(armL)

    const armR = new THREE.Mesh(unitBox, matTitanium)
    armR.position.set(1.02, 0, -SLAB_D / 2 - 0.04)
    armR.scale.set(0.036, h * 0.65, 0.09)
    g.add(armR)
    layerSlideArms.push([armL, armR])

    // Top silkscreen plate surface
    const plateMat = trackMat(
      new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.1,
        envMapIntensity: 0.75,
      }),
    )
    const platePlane = new THREE.Mesh(aoPlane, plateMat)
    platePlane.rotation.x = -Math.PI / 2
    platePlane.scale.set(SLAB_W - 0.08, SLAB_D - 0.08, 1)
    platePlane.position.y = h / 2 + 0.013
    platePlane.receiveShadow = true
    platePlane.userData = { layerIndex: i }
    g.add(platePlane)
    topEngravingPlanes.push(platePlane)
    clickTargets.push(platePlane)

    // Inter-layer soft AO contact disc
    const subAo = new THREE.Mesh(aoPlane, aoMat)
    subAo.rotation.x = -Math.PI / 2
    subAo.scale.set(SLAB_W * 1.08, SLAB_D * 1.1, 1)
    subAo.position.y = -h / 2 - 0.014
    g.add(subAo)

    // Recessed amber front-rim focus bar
    const statusMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe7a752,
        emissive: 0xe39434,
        emissiveIntensity: 0.0,
        roughness: 0.3,
        metalness: 0.6,
      }),
    )
    const statusStrip = new THREE.Mesh(unitBox, statusMat)
    statusStrip.scale.set(SLAB_W * 0.56, 0.02, 0.026)
    statusStrip.position.set(0, 0.002, SLAB_D / 2 + 0.022)
    g.add(statusStrip)
    layerOutlineMats.push(statusMat)

    const activeMat = trackMat(matTraceIdle.clone())
    layerActivePathMats.push(activeMat)

    const dyn = new THREE.Group()
    dyn.position.y = h / 2 + 0.014
    g.add(dyn)
    dynamicContentGroups.push(dyn)

    coreRoot.add(g)
    layerGroups.push(g)
  }

  let currentBuiltProfile: StackProfileId | null = null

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

  function addCopperTracePath(
    parent: THREE.Group,
    pts: [number, number][],
    y: number,
    widthTrace: number,
    mat: THREE.Material,
  ) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, z1] = pts[k]
      const [x2, z2] = pts[k + 1]
      const len = Math.hypot(x2 - x1, z2 - z1)
      if (len < 0.005) continue
      const bar = new THREE.Mesh(unitBox, mat)
      bar.position.set((x1 + x2) / 2, y, (z1 + z2) / 2)
      bar.scale.set(len, 0.008, widthTrace)
      bar.rotation.y = -Math.atan2(z2 - z1, x2 - x1)
      parent.add(bar)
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
    clickTargets.length = 8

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
      const nextTex = trackTex(createEngravingTexture(code, title, profileId))
      engMat.map = nextTex
      engMat.needsUpdate = true

      const activeBus = layerActivePathMats[i]

      if (i === 0) {
        // ============================================================
        // STRATUM 01: SILICON COMPUTE PACKAGE (THE MODELS)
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

        // Ceramic interposer carrier substrate
        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: 0.04,
          w: isAws ? 1.56 : 1.74,
          h: 0.028,
          d: 1.06,
          mat: matCeramic,
          layerIndex: 0,
        })

        const ao = new THREE.Mesh(aoPlane, aoMat)
        ao.rotation.x = -Math.PI / 2
        ao.scale.set(1.88, 1.2, 1)
        ao.position.set(0, 0.002, 0.04)
        dyn.add(ao)

        if (isAws) {
          addComponentBox(dyn, {
            x: -0.34,
            y: 0.028,
            z: 0.04,
            w: 0.56,
            h: 0.036,
            d: 0.62,
            mat: matDimmedDie,
            layerIndex: 0,
            moduleId: modIds[0],
          })
          addComponentBox(dyn, {
            x: 0.36,
            y: 0.028,
            z: 0.04,
            w: 0.56,
            h: 0.036,
            d: 0.62,
            mat: matDarkAnodized,
            layerIndex: 0,
            moduleId: modIds[1],
          })
          addCopperTracePath(dyn, [[-0.06, 0.04], [0.08, 0.04]], 0.036, 0.028, activeBus)
        } else {
          // Dual chamfered exposed silicon chiplets cleanly resting flush (+0.012 bevel clearance) on carrier
          const dieHeight = 0.042
          const leftW = profileId === 'mortgage' ? 0.66 : 0.6
          const rightW = profileId === 'civic' ? 0.56 : 0.6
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

          const chipY = 0.028 + dieHeight / 2 + 0.012

          const chipGeoL = createRoundedPlateGeometry(leftW, dieHeight, 0.66, 0.04)
          profileDynamicGeos.add(chipGeoL)
          const chipL = new THREE.Mesh(chipGeoL, matSilicon)
          chipL.position.set(-0.39, chipY, 0.04)
          chipL.castShadow = true
          chipL.receiveShadow = true
          chipL.userData = { layerIndex: 0, moduleId: modIds[0] }
          dyn.add(chipL)
          clickTargets.push(chipL)

          const dieTexL = createSiliconDieTexture(leftLabel)
          profileDynamicTexs.add(dieTexL)
          const dieFaceMatL = new THREE.MeshStandardMaterial({
            map: dieTexL,
            roughness: 0.16,
            metalness: 0.42,
            envMapIntensity: 1.5,
          })
          profileDynamicMats.add(dieFaceMatL)
          const dieFaceL = new THREE.Mesh(aoPlane, dieFaceMatL)
          dieFaceL.rotation.x = -Math.PI / 2
          dieFaceL.scale.set(leftW - 0.06, 0.6, 1)
          dieFaceL.position.set(-0.39, 0.028 + dieHeight + 0.025, 0.04)
          dieFaceL.userData = { layerIndex: 0, moduleId: modIds[0] }
          dyn.add(dieFaceL)
          clickTargets.push(dieFaceL)
          moduleHighlightMeshes.set(modIds[0], [chipL, dieFaceL])

          const chipGeoR = createRoundedPlateGeometry(rightW, dieHeight, 0.66, 0.04)
          profileDynamicGeos.add(chipGeoR)
          const chipR = new THREE.Mesh(chipGeoR, matSilicon)
          chipR.position.set(0.39, chipY, 0.04)
          chipR.castShadow = true
          chipR.receiveShadow = true
          chipR.userData = { layerIndex: 0, moduleId: modIds[1] }
          dyn.add(chipR)
          clickTargets.push(chipR)

          const dieTexR = createSiliconDieTexture(rightLabel)
          profileDynamicTexs.add(dieTexR)
          const dieFaceMatR = new THREE.MeshStandardMaterial({
            map: dieTexR,
            roughness: 0.16,
            metalness: 0.42,
            envMapIntensity: 1.5,
          })
          profileDynamicMats.add(dieFaceMatR)
          const dieFaceR = new THREE.Mesh(aoPlane, dieFaceMatR)
          dieFaceR.rotation.x = -Math.PI / 2
          dieFaceR.scale.set(rightW - 0.06, 0.6, 1)
          dieFaceR.position.set(0.39, 0.028 + dieHeight + 0.025, 0.04)
          dieFaceR.userData = { layerIndex: 0, moduleId: modIds[1] }
          dyn.add(dieFaceR)
          clickTargets.push(dieFaceR)
          moduleHighlightMeshes.set(modIds[1], [chipR, dieFaceR])

          // Copper interconnect bridge paths between left and right dies
          for (let b = -2; b <= 2; b++) {
            addCopperTracePath(
              dyn,
              [
                [-0.08, 0.04 + b * 0.08],
                [0.08, 0.04 + b * 0.08],
              ],
              0.034,
              0.015,
              b === 0 ? activeBus : matCopper,
            )
          }
        }

        // Instanced fine copper/gold bond pads around the ceramic interposer perimeter (exact count = 22)
        const padPositions: [number, number][] = []
        for (let k = -5; k <= 5; k++) {
          padPositions.push([k * 0.145, -0.56], [k * 0.145, 0.64])
        }
        const padMesh = new THREE.InstancedMesh(unitBox, matCopper, padPositions.length)
        const dummy = new THREE.Object3D()
        padPositions.forEach(([px, pz], idx) => {
          dummy.position.set(px, 0.012, pz)
          dummy.scale.set(0.052, 0.012, 0.072)
          dummy.updateMatrix()
          padMesh.setMatrixAt(idx, dummy.matrix)
        })
        padMesh.instanceMatrix.needsUpdate = true
        dyn.add(padMesh)

        addCopperTracePath(dyn, [[-0.72, 0.04], [-1.04, 0.04], [-1.04, 0.52]], 0.008, 0.022, activeBus)
        addCopperTracePath(dyn, [[0.72, 0.04], [1.04, 0.04], [1.04, -0.44]], 0.008, 0.022, matCopper)
      } else if (i === 1) {
        // ============================================================
        // STRATUM 02: APPLICATION ENGINE (MACHINED SERVICE MODULES)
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
        const modH = 0.084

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

        const ribInst = new THREE.InstancedMesh(unitBox, matTitanium, 5)
        const dummy = new THREE.Object3D()
        for (let r = 0; r < 5; r++) {
          dummy.position.set(0.58, modH * 0.84, -0.26 + r * 0.15)
          dummy.scale.set(modW - 0.14, 0.02, 0.055)
          dummy.updateMatrix()
          ribInst.setMatrixAt(r, dummy.matrix)
        }
        ribInst.instanceMatrix.needsUpdate = true
        dyn.add(ribInst)

        const ioInst = new THREE.InstancedMesh(unitBox, matCopper, 6)
        for (let k = 0; k < 6; k++) {
          dummy.position.set(-0.85 + k * 0.34, 0.026, 0.72)
          dummy.scale.set(0.14, 0.036, 0.09)
          dummy.updateMatrix()
          ioInst.setMatrixAt(k, dummy.matrix)
        }
        ioInst.instanceMatrix.needsUpdate = true
        dyn.add(ioInst)

        addCopperTracePath(dyn, [[-0.14, -0.08], [0.14, -0.08]], 0.01, 0.032, activeBus)
        addCopperTracePath(dyn, [[-0.14, 0.14], [0.14, 0.14]], 0.01, 0.024, activeBus)
      } else if (i === 2) {
        // ============================================================
        // STRATUM 03: MEMORY & STATE (LAYERED BANKS OR STREAM BUFFER)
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
              h: 0.034,
              d: 0.86,
              mat: b % 2 === 0 ? matCeramic : matTitanium,
              layerIndex: 2,
              moduleId: modIds[b < 2 ? 0 : 1],
            })
          }
          addCopperTracePath(dyn, [[-0.88, 0.56], [0.88, 0.56]], 0.012, 0.03, activeBus)
        } else {
          const bankXs = [-0.74, -0.25, 0.25, 0.74]
          bankXs.forEach((bx, bIdx) => {
            const mod = modIds[bIdx < 2 ? 0 : 1]
            addComponentBox(dyn, {
              x: bx,
              y: 0,
              z: 0.04,
              w: 0.36,
              h: 0.052,
              d: 0.96,
              mat: matDarkAnodized,
              layerIndex: 2,
              moduleId: mod,
            })
            addComponentBox(dyn, {
              x: bx,
              y: 0.052,
              z: 0.04,
              w: 0.3,
              h: 0.032,
              d: 0.84,
              mat: bIdx === 1 ? matSilicon : matCeramic,
              layerIndex: 2,
              moduleId: mod,
            })
          })
          addCopperTracePath(dyn, [[-0.95, 0.6], [0.95, 0.6]], 0.012, 0.032, activeBus)
        }
      } else {
        // ============================================================
        // STRATUM 04: BEDROCK CHASSIS (DUAL-ZONE ROUTING + HEAT SPREADER)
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

        addComponentBox(dyn, {
          x: 0,
          y: 0,
          z: 0.04,
          w: 0.075,
          h: 0.072,
          d: 1.04,
          mat: matTitanium,
          layerIndex: 3,
        })

        addCopperTracePath(dyn, [[-0.98, 0.64], [0.98, 0.64]], 0.014, 0.045, activeBus)
        addCopperTracePath(dyn, [[-0.58, 0.64], [-0.58, 0.46]], 0.014, 0.024, activeBus)
        addCopperTracePath(dyn, [[0.58, 0.64], [0.58, 0.46]], 0.014, 0.024, activeBus)

        const finCount = 12
        const finMesh = new THREE.InstancedMesh(unitBox, matTitanium, finCount)
        const dummy = new THREE.Object3D()
        for (let f = 0; f < finCount; f++) {
          dummy.position.set(-1.02 + f * 0.185, 0.042, -0.68)
          dummy.scale.set(0.055, 0.072, 0.24)
          dummy.updateMatrix()
          finMesh.setMatrixAt(f, dummy.matrix)
        }
        finMesh.instanceMatrix.needsUpdate = true
        dyn.add(finMesh)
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

    const gaps = [0.02, 0.02, 0.02]
    const baseGap = 0.018 + anim.explodeSmooth * 0.48
    for (let g = 0; g < 3; g++) {
      const prox = Math.max(0, 1 - Math.abs(g + 0.5 - anim.activeSmooth))
      gaps[g] = baseGap + (anim.explodeSmooth > 0.08 ? prox * 0.09 : 0)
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

      // Match rear telescoping slide arms seamlessly back to the fixed rear rail Z = -1.04
      const armReach = Math.max(0.08, 0.1 + zPull)
      for (const arm of layerSlideArms[i]) {
        arm.scale.z = armReach
        arm.position.z = -SLAB_D / 2 - armReach * 0.5
      }

      const traceLayer = state.tracing
        ? state.traceOrder[Math.min(3, Math.max(0, state.tracePhase))]?.layerIndex
        : -1
      const isTraced = i === traceLayer
      layerOutlineMats[i].emissiveIntensity = isTraced ? 1.85 : isSelected ? 1.2 : isHover ? 0.45 : 0.0
      layerOutlineMats[i].color.setHex(isSelected || isTraced ? 0xf4c47a : 0x5c4728)

      const activeBus = layerActivePathMats[i]
      if (isTraced) {
        activeBus.emissive.setHex(0xf1a946)
        activeBus.emissiveIntensity = 1.65
      } else if (isSelected) {
        activeBus.emissive.setHex(0xe39434)
        activeBus.emissiveIntensity = 0.72
      } else {
        activeBus.emissive.setHex(0x6e4214)
        activeBus.emissiveIntensity = 0.06
      }
    }

    moduleHighlightMeshes.forEach((meshes, id) => {
      const hi = id === state.selectedModuleId
      for (const mesh of meshes) {
        mesh.position.y =
          mesh.userData.baseY ??
          (mesh.userData.baseY = mesh.position.y)
        if (hi) mesh.position.y = mesh.userData.baseY + 0.024
      }
    })

    // Adjust rear twin rails & optical spine heights without clipping moving slabs
    const topPinY = ys[0] + 0.04
    const botPinY = ys[3] - 0.04
    const spanH = Math.max(0.24, topPinY - botPinY)
    const centerY = (topPinY + botPinY) * 0.5
    for (const rMesh of rearRails) {
      rMesh.position.y = centerY
      rMesh.scale.set(0.024, spanH, 0.024)
    }
    spineConduit.position.y = centerY
    spineConduit.scale.set(0.048, spanH, 0.036)

    const copperVisible = anim.explodeSmooth > 0.05
    for (const vb of verticalCopperBuses) {
      vb.visible = copperVisible
      vb.position.y = centerY
      vb.scale.set(0.014, spanH * 0.96, 0.014)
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
      traceBeam.scale.set(0.028, Math.max(0.08, Math.abs(yTo - yFrom)), 0.024)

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

    const targetCamY = ys[state.activeLayer] * 0.24
    anim.focusCamY += (targetCamY - anim.focusCamY) * ease

    const baseYaw = -0.58 + anim.yawSmooth + (state.calm ? 0 : Math.sin(anim.time * 0.8) * 0.025)
    const basePitch = 0.46 + anim.pitchSmooth
    const camDist = (isMobile ? 5.65 : 4.95) + anim.explodeSmooth * 0.82
    camera.position.set(
      Math.sin(baseYaw) * Math.cos(basePitch) * camDist,
      Math.sin(basePitch) * camDist + anim.focusCamY + 0.16,
      Math.cos(baseYaw) * Math.cos(basePitch) * camDist,
    )
    lookTarget.set(0, anim.focusCamY, 0)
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
      const h = Math.max(260, Math.round(nextH))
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
