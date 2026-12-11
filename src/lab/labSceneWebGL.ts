import * as THREE from 'three'
import type {
  HudCoord,
  LabHudAnchors,
  LabSceneController,
  LabSceneState,
} from './labSceneFallback2D'

const TAU = Math.PI * 2
const DEG = Math.PI / 180

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function createRoundedBoxShape(w: number, d: number, r: number): THREE.Shape {
  const s = new THREE.Shape()
  const hw = w / 2
  const hd = d / 2
  const radius = Math.min(r, hw * 0.45, hd * 0.45)
  s.moveTo(-hw + radius, -hd)
  s.lineTo(hw - radius, -hd)
  s.quadraticCurveTo(hw, -hd, hw, -hd + radius)
  s.lineTo(hw, hd - radius)
  s.quadraticCurveTo(hw, hd, hw - radius, hd)
  s.lineTo(-hw + radius, hd)
  s.quadraticCurveTo(-hw, hd, -hw, hd - radius)
  s.lineTo(-hw, -hd + radius)
  s.quadraticCurveTo(-hw, -hd, -hw + radius, -hd)
  return s
}

function createStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0b1218)

  const addPanel = (
    color: number,
    intensity: number,
    pos: [number, number, number],
    size: [number, number],
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      }),
    )
    mesh.position.set(pos[0], pos[1], pos[2])
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
  }

  addPanel(0xf7fbff, 2.2, [0, 7, 2], [9, 6])
  addPanel(0x88bde2, 1.5, [-7, 2.8, 3], [7, 5])
  addPanel(0xeb9e45, 1.45, [6.5, 2.5, -4], [7, 5])
  addPanel(0x1f2e3b, 0.9, [0, -5, 0], [10, 10])

  const rt = pmrem.fromScene(scene, 0.04)
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
  })
  pmrem.dispose()
  return rt
}

function createBrushedMaps() {
  const w = 128
  const h = 128
  const norm = new Uint8Array(w * h * 4)
  const rough = new Uint8Array(w * h * 4)

  for (let y = 0; y < h; y++) {
    const band = (hash2d(y, 9.1) - 0.5) * 0.22
    for (let x = 0; x < w; x++) {
      const fine = (hash2d(x * 0.45, y) - 0.5) * 0.08
      const val = Math.max(0, Math.min(255, Math.round(128 + (band + fine) * 14)))
      const idx = (y * w + x) * 4
      norm[idx] = 128
      norm[idx + 1] = val
      norm[idx + 2] = 255
      norm[idx + 3] = 255

      const rv = Math.max(38, Math.min(185, Math.round(78 + (band + fine) * 95)))
      rough[idx] = rv
      rough[idx + 1] = rv
      rough[idx + 2] = rv
      rough[idx + 3] = 255
    }
  }

  const normalMap = new THREE.DataTexture(norm, w, h)
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(3, 3)
  normalMap.needsUpdate = true

  const roughnessMap = new THREE.DataTexture(rough, w, h)
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(3, 3)
  roughnessMap.needsUpdate = true

  return { normalMap, roughnessMap }
}

function createDeckGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#121922'
  ctx.fillRect(0, 0, 512, 512)

  ctx.strokeStyle = 'rgba(176, 206, 224, 0.09)'
  ctx.lineWidth = 1
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 512)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(512, i)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(237, 191, 119, 0.16)'
  ctx.lineWidth = 2
  ctx.strokeRect(10, 10, 492, 492)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createFloorShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 122)
  g.addColorStop(0, 'rgba(2, 5, 9, 0.84)')
  g.addColorStop(0.58, 'rgba(3, 7, 12, 0.42)')
  g.addColorStop(1, 'rgba(4, 8, 14, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  return tex
}

export function createLabSceneWebGL(
  canvas: HTMLCanvasElement,
  initialMode: 'resources' | 'requests',
  onProjectHud?: (anchors: LabHudAnchors) => void,
): LabSceneController {
  const isSwiftShader = (() => {
    try {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      const dbg = gl?.getExtension('WEBGL_debug_renderer_info')
      const str = dbg
        ? String(gl?.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : ''
      return /SwiftShader|llvmpipe|Software/i.test(str)
    } catch {
      return false
    }
  })()

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSwiftShader,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = !isSwiftShader
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 45)
  const environment = createStudioEnv(renderer)
  scene.environment = environment.texture

  const { normalMap, roughnessMap } = createBrushedMaps()
  const deckTex = createDeckGridTexture()
  const floorShadowTex = createFloorShadowTexture()

  // Studio three-point lighting + subtle localized rim
  const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.5)
  keyLight.position.set(-3.2, 5.8, 4.2)
  if (!isSwiftShader) {
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 16
    const sc = 3.6
    keyLight.shadow.camera.left = -sc
    keyLight.shadow.camera.right = sc
    keyLight.shadow.camera.top = sc
    keyLight.shadow.camera.bottom = -sc
  }
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight(0x88bfe6, 1.25)
  fillLight.position.set(4.5, 3.2, 3.8)
  scene.add(fillLight)

  const rimLight = new THREE.DirectionalLight(0xeb9b3c, 0.85)
  rimLight.position.set(0.6, 3.8, -4.4)
  scene.add(rimLight)

  const hemiLight = new THREE.HemisphereLight(0xcbe2f4, 0x16202a, 0.58)
  scene.add(hemiLight)

  // Track disposables cleanly
  const disposables: { dispose: () => void }[] = [
    environment,
    normalMap,
    roughnessMap,
    deckTex,
    floorShadowTex,
  ]
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g)
    return g
  }
  const regMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m)
    return m
  }

  // Shared materials matching Computational Core industrial aesthetic
  const titaniumMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb6c1cc,
      metalness: 0.88,
      roughness: 0.28,
      anisotropy: 0.55,
      clearcoat: 0.1,
      normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap,
    }),
  )
  const darkMetalMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x26323d,
      metalness: 0.78,
      roughness: 0.36,
      normalMap,
      normalScale: new THREE.Vector2(0.12, 0.12),
    }),
  )
  const graphiteDeckMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: deckTex,
      roughness: 0.68,
      metalness: 0.2,
    }),
  )
  const ceramicMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x171f27,
      roughness: 0.48,
      metalness: 0.16,
    }),
  )
  const copperMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd98744,
      metalness: 0.88,
      roughness: 0.26,
      clearcoat: 0.1,
    }),
  )
  const glassMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      roughness: 0.1,
      metalness: 0.04,
      transparent: true,
      opacity: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      reflectivity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )

  const worldRoot = new THREE.Group()
  scene.add(worldRoot)

  // Soft contact shadow plane beneath apparatus
  const shadowFloor = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(6.8, 4.8)),
    regMat(
      new THREE.MeshBasicMaterial({
        map: floorShadowTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    ),
  )
  shadowFloor.rotation.x = -Math.PI / 2
  shadowFloor.position.y = -0.34
  worldRoot.add(shadowFloor)

  // ---------------------------------------------------------------------------
  // MODE 1: EXPERIMENT 01 — RESOURCE ORCHESTRATION MACHINE (Banker's Algorithm)
  // ---------------------------------------------------------------------------
  const resGroup = new THREE.Group()
  resGroup.visible = initialMode === 'resources'
  worldRoot.add(resGroup)

  const chamberX = [-1.24, 0, 1.24] as const
  const chamberColors = [0xf2b95b, 0x76c5e3, 0xcbd9e2] as const
  const unitCellGeo = regGeo(new THREE.CylinderGeometry(0.31, 0.33, 0.11, 28))
  const unitBandGeo = regGeo(new THREE.CylinderGeometry(0.336, 0.336, 0.026, 28))
  const slotMax = 10

  const unitMats = chamberColors.map((hex) =>
    regMat(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        metalness: 0.72,
        roughness: 0.26,
        clearcoat: 0.24,
        emissive: hex,
        emissiveIntensity: 0.14,
      }),
    ),
  )
  const freedUnitMat = regMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd278,
      metalness: 0.65,
      roughness: 0.2,
      clearcoat: 0.4,
      emissive: 0xf4a836,
      emissiveIntensity: 0.62,
    }),
  )
  const unitBandMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: 0xd99232,
      emissiveIntensity: 0.32,
      metalness: 0.6,
      roughness: 0.35,
    }),
  )
  const collarRingMats = chamberColors.map((hex) =>
    regMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.38,
        roughness: 0.3,
        metalness: 0.5,
      }),
    ),
  )
  const chamberGlowLights = chamberColors.map((hex, i) => {
    const l = new THREE.PointLight(hex, 0.65, 2.2, 1.8)
    l.position.set(chamberX[i], 0.65, 0.15)
    resGroup.add(l)
    return l
  })

  // Main brushed-titanium machine plinth
  const plinthShape = createRoundedBoxShape(4.08, 2.28, 0.18)
  const plinthGeo = regGeo(
    new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.036,
      bevelSegments: 3,
      curveSegments: 6,
    }),
  )
  plinthGeo.rotateX(Math.PI / 2)
  const plinthMesh = new THREE.Mesh(plinthGeo, titaniumMat)
  plinthMesh.position.y = -0.02
  plinthMesh.receiveShadow = true
  plinthMesh.castShadow = true
  resGroup.add(plinthMesh)

  // Recessed matte graphite work deck inside titanium bezel
  const innerDeck = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(3.74, 0.03, 1.94)),
    graphiteDeckMat,
  )
  innerDeck.position.set(0, 0.005, 0)
  innerDeck.receiveShadow = true
  resGroup.add(innerDeck)

  // Corner titanium fasteners on machine plinth
  const boltGeo = regGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 12))
  const boltMesh = new THREE.InstancedMesh(boltGeo, darkMetalMat, 8)
  const boltPos: [number, number][] = [
    [-1.88, -0.96],
    [1.88, -0.96],
    [-1.88, 0.96],
    [1.88, 0.96],
    [-0.64, -0.96],
    [0.64, -0.96],
    [-0.64, 0.96],
    [0.64, 0.96],
  ]
  const tmpM4 = new THREE.Matrix4()
  boltPos.forEach(([bx, bz], idx) => {
    tmpM4.makeTranslation(bx, 0.032, bz)
    boltMesh.setMatrixAt(idx, tmpM4)
  })
  boltMesh.instanceMatrix.needsUpdate = true
  resGroup.add(boltMesh)

  // Three Precision Containment Chambers + Slot Pools
  const pedestalCollarGeo = regGeo(new THREE.CylinderGeometry(0.5, 0.56, 0.14, 32))
  const ringLedGeo = regGeo(new THREE.TorusGeometry(0.495, 0.018, 12, 36))
  const glassCylinderGeo = regGeo(
    new THREE.CylinderGeometry(0.44, 0.44, 1.62, 32, 1, true),
  )
  const capRingGeo = regGeo(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 32))
  const ventKnobGeo = regGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.06, 20))

  type UnitSlot = {
    mesh: THREE.Group
    bayIdx: number
    slotIdx: number
  }
  const unitSlots: UnitSlot[][] = [[], [], []]
  const glassCasingMats: THREE.MeshPhysicalMaterial[] = []

  for (let b = 0; b < 3; b++) {
    const cx = chamberX[b]
    const cz = -0.26

    const collar = new THREE.Mesh(pedestalCollarGeo, titaniumMat)
    collar.position.set(cx, 0.08, cz)
    collar.castShadow = true
    collar.receiveShadow = true
    resGroup.add(collar)

    const collarLed = new THREE.Mesh(ringLedGeo, collarRingMats[b])
    collarLed.rotation.x = Math.PI / 2
    collarLed.position.set(cx, 0.15, cz)
    resGroup.add(collarLed)

    const cap = new THREE.Mesh(capRingGeo, darkMetalMat)
    cap.position.set(cx, 1.82, cz)
    cap.castShadow = true
    resGroup.add(cap)

    const vent = new THREE.Mesh(ventKnobGeo, titaniumMat)
    vent.position.set(cx, 1.88, cz)
    resGroup.add(vent)

    // Stack of up to 10 machined compute disc units inside chamber
    for (let s = 0; s < slotMax; s++) {
      const g = new THREE.Group()
      const core = new THREE.Mesh(unitCellGeo, unitMats[b])
      core.castShadow = true
      core.receiveShadow = true
      const band = new THREE.Mesh(unitBandGeo, unitBandMat)
      g.add(core, band)
      g.position.set(cx, 0.22 + s * 0.148, cz)
      g.visible = false
      resGroup.add(g)
      unitSlots[b].push({ mesh: g, bayIdx: b, slotIdx: s })
    }

    const chamberGlassMat = glassMat.clone()
    disposables.push(chamberGlassMat)
    glassCasingMats.push(chamberGlassMat)
    const glass = new THREE.Mesh(glassCylinderGeo, chamberGlassMat)
    glass.position.set(cx, 0.98, cz)
    glass.renderOrder = 3
    resGroup.add(glass)
  }

  // Front Process Controller Stations P0..P4 + Illuminated Manifold Grooves
  const procX = [-1.44, -0.72, 0, 0.72, 1.44] as const
  const stationGeo = regGeo(new THREE.BoxGeometry(0.56, 0.11, 0.44))
  const stationLedGeo = regGeo(new THREE.BoxGeometry(0.46, 0.028, 0.07))
  const conduitGeo = regGeo(new THREE.BoxGeometry(0.036, 0.016, 0.62))

  const stationLeds: THREE.MeshStandardMaterial[] = []
  const manifoldMats: THREE.MeshStandardMaterial[] = []

  for (let p = 0; p < 5; p++) {
    const px = procX[p]
    const station = new THREE.Mesh(stationGeo, ceramicMat)
    station.position.set(px, 0.065, 0.74)
    station.castShadow = true
    station.receiveShadow = true
    resGroup.add(station)

    const smat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x263540,
        emissive: 0x0d141b,
        emissiveIntensity: 0.4,
        roughness: 0.3,
      }),
    )
    stationLeds.push(smat)
    const sled = new THREE.Mesh(stationLedGeo, smat)
    sled.position.set(px, 0.124, 0.88)
    resGroup.add(sled)

    const cmat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b4e5e,
        emissive: 0x16222c,
        emissiveIntensity: 0.25,
        metalness: 0.65,
        roughness: 0.35,
      }),
    )
    manifoldMats.push(cmat)
    const conduit = new THREE.Mesh(conduitGeo, cmat)
    conduit.position.set(px, 0.02, 0.24)
    resGroup.add(conduit)
  }

  // Horizontal feeder bus bar joining chambers to controller manifolds
  const busRail = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(3.04, 0.022, 0.055)),
    copperMat,
  )
  busRail.position.set(0, 0.024, 0.24)
  resGroup.add(busRail)

  // ---------------------------------------------------------------------------
  // MODE 2: EXPERIMENT 03 — MINIATURE CLOUD DATA CENTRE (Multi-Zone Routing)
  // ---------------------------------------------------------------------------
  const cloudGroup = new THREE.Group()
  cloudGroup.visible = initialMode === 'requests'
  worldRoot.add(cloudGroup)

  const campusShape = createRoundedBoxShape(4.42, 2.74, 0.18)
  const campusGeo = regGeo(
    new THREE.ExtrudeGeometry(campusShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.034,
      bevelSize: 0.034,
      bevelSegments: 3,
      curveSegments: 6,
    }),
  )
  campusGeo.rotateX(Math.PI / 2)
  const campusBase = new THREE.Mesh(campusGeo, titaniumMat)
  campusBase.position.y = -0.04
  campusBase.receiveShadow = true
  campusBase.castShadow = true
  cloudGroup.add(campusBase)

  const campusDeck = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(4.12, 0.03, 2.44)),
    graphiteDeckMat,
  )
  campusDeck.position.y = -0.015
  campusDeck.receiveShadow = true
  cloudGroup.add(campusDeck)

  // Central ALB Ingress Router Pavilion (rear-center at z = -0.74)
  const albPos = new THREE.Vector3(0, 0.0, -0.74)
  const albGroup = new THREE.Group()
  albGroup.position.copy(albPos)
  cloudGroup.add(albGroup)

  const albPlinth = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.18, 0.09, 0.66)),
    darkMetalMat,
  )
  albPlinth.position.y = 0.045
  albPlinth.castShadow = true
  albGroup.add(albPlinth)

  const albCore = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.96, 0.28, 0.48)),
    ceramicMat,
  )
  albCore.position.y = 0.23
  albCore.castShadow = true
  albGroup.add(albCore)

  const albCrown = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(1.04, 0.055, 0.54)),
    titaniumMat,
  )
  albCrown.position.y = 0.395
  albGroup.add(albCrown)

  // ALB Fin louvers
  for (let f = -3; f <= 3; f++) {
    const fin = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(0.032, 0.04, 0.44)),
      titaniumMat,
    )
    fin.position.set(f * 0.125, 0.44, 0)
    albGroup.add(fin)
  }

  const albBeaconMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x7cc5e0,
      emissive: 0x7cc5e0,
      emissiveIntensity: 0.9,
      roughness: 0.22,
    }),
  )
  const albBeacon = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.84, 0.032, 0.06)),
    albBeaconMat,
  )
  albBeacon.position.set(0, 0.27, 0.245)
  albGroup.add(albBeacon)

  // Incoming public fiber trunk into rear of ALB
  const ingressLine = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.11, 0.025, 0.36)),
    copperMat,
  )
  ingressLine.position.set(0, 0.015, -1.08)
  cloudGroup.add(ingressLine)

  // ALB Shed/Overflow warning halo
  const shedRingMat = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xf08c6e,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    }),
  )
  const shedRing = new THREE.Mesh(
    regGeo(new THREE.RingGeometry(0.58, 0.68, 36)),
    shedRingMat,
  )
  shedRing.rotation.x = -Math.PI / 2
  shedRing.position.set(0, 0.015, -0.74)
  cloudGroup.add(shedRing)

  // Availability Zone Islands (Zone A x = -1.24, Zone B x = +1.24, z = 0.54)
  const zoneX = [-1.24, 1.24] as const
  const zoneZ = 0.54
  const rackGeo = regGeo(new THREE.BoxGeometry(0.24, 0.52, 0.24))
  const rackCapGeo = regGeo(new THREE.BoxGeometry(0.26, 0.032, 0.26))
  const ledStripGeo = regGeo(new THREE.BoxGeometry(0.16, 0.026, 0.02))
  const hvacGeo = regGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.16, 20))
  const bladeGeo = regGeo(new THREE.BoxGeometry(0.2, 0.018, 0.035))

  type ZoneCluster = {
    padMat: THREE.MeshStandardMaterial
    trimMat: THREE.MeshStandardMaterial
    ledMat: THREE.MeshBasicMaterial
    pointLight: THREE.PointLight
    blades: THREE.Mesh[]
    ledRows: THREE.InstancedMesh
  }
  const zoneClusters: ZoneCluster[] = []

  for (let zi = 0; zi < 2; zi++) {
    const zx = zoneX[zi]
    const zg = new THREE.Group()
    zg.position.set(zx, 0, zoneZ)
    cloudGroup.add(zg)

    const padMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x1a2632,
        roughness: 0.54,
        metalness: 0.22,
      }),
    )
    const azPad = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(1.68, 0.075, 1.18)),
      padMat,
    )
    azPad.position.y = 0.038
    azPad.receiveShadow = true
    azPad.castShadow = true
    zg.add(azPad)

    const trimMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x7cc5e0,
        emissive: 0x4ca6c8,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
    )
    const frontRim = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(1.66, 0.022, 0.03)),
      trimMat,
    )
    frontRim.position.set(0, 0.068, 0.585)
    zg.add(frontRim)

    // 6 miniature server racks (2 rows x 3 cols) + 30 instanced blade LEDs (5 per rack)
    const ledMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
      }),
    )
    const ledRows = new THREE.InstancedMesh(ledStripGeo, ledMat, 30)
    let ledIdx = 0

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const rx = (col - 1) * 0.38 - 0.14
        const rz = (row - 0.5) * 0.42
        const rack = new THREE.Mesh(rackGeo, ceramicMat)
        rack.position.set(rx, 0.33, rz)
        rack.castShadow = true
        rack.receiveShadow = true
        zg.add(rack)

        const rcap = new THREE.Mesh(rackCapGeo, titaniumMat)
        rcap.position.set(rx, 0.606, rz)
        zg.add(rcap)

        for (let tier = 0; tier < 5; tier++) {
          tmpM4.makeTranslation(rx, 0.16 + tier * 0.088, rz + 0.125)
          ledRows.setMatrixAt(ledIdx, tmpM4)
          ledRows.setColorAt(ledIdx, new THREE.Color(0x7cc5e0))
          ledIdx++
        }
      }
    }
    ledRows.instanceMatrix.needsUpdate = true
    if (ledRows.instanceColor) ledRows.instanceColor.needsUpdate = true
    zg.add(ledRows)

    // 2 rooftop/side cooling chiller units with spinning rotor blades
    const blades: THREE.Mesh[] = []
    for (let h = 0; h < 2; h++) {
      const hx = 0.56
      const hz = h === 0 ? -0.24 : 0.24
      const chiller = new THREE.Mesh(hvacGeo, darkMetalMat)
      chiller.position.set(hx, 0.15, hz)
      chiller.castShadow = true
      zg.add(chiller)

      const blade = new THREE.Mesh(bladeGeo, titaniumMat)
      blade.position.set(hx, 0.24, hz)
      zg.add(blade)
      blades.push(blade)
    }

    const pt = new THREE.PointLight(0x7cc5e0, 0.9, 2.4, 1.8)
    pt.position.set(zx, 0.9, zoneZ + 0.15)
    cloudGroup.add(pt)

    zoneClusters.push({
      padMat,
      trimMat,
      ledMat,
      pointLight: pt,
      blades,
      ledRows,
    })
  }

  // Curved fiber conduits & animated request packet streams (ALB -> Zone A, ALB -> Zone B)
  const curveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.08, -0.44),
    new THREE.Vector3(-0.78, 0.12, -0.14),
    new THREE.Vector3(-1.24, 0.08, 0.02),
  ])
  const curveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.08, -0.44),
    new THREE.Vector3(0.78, 0.12, -0.14),
    new THREE.Vector3(1.24, 0.08, 0.02),
  ])
  const conduitCurves = [curveA, curveB]
  const fiberMats = [
    regMat(
      new THREE.MeshStandardMaterial({
        color: 0x7cc5e0,
        emissive: 0x4ca6c8,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
    ),
    regMat(
      new THREE.MeshStandardMaterial({
        color: 0x7cc5e0,
        emissive: 0x4ca6c8,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
    ),
  ]
  conduitCurves.forEach((curve, i) => {
    const tube = new THREE.Mesh(
      regGeo(new THREE.TubeGeometry(curve, 24, 0.026, 8, false)),
      fiberMats[i],
    )
    cloudGroup.add(tube)
  })

  // Instanced packet beads moving cleanly along both conduits
  const packetsPerZone = 10
  const packetGeo = regGeo(new THREE.SphereGeometry(0.052, 12, 12))
  const packetMat = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xd0f3ff,
    }),
  )
  const packetInst = new THREE.InstancedMesh(
    packetGeo,
    packetMat,
    packetsPerZone * 2,
  )
  cloudGroup.add(packetInst)

  // ---------------------------------------------------------------------------
  // SIMULATION STATE, ANIMATION CHOREOGRAPHY & ON-DEMAND RENDERING
  // ---------------------------------------------------------------------------
  let latest: LabSceneState | null = null
  let visible = true
  let disposed = false
  let rafId = 0
  let needsRender = true
  let currentYawRad = -22 * DEG
  let targetYawRad = -22 * DEG
  let lastStepKey = 0
  let transferStartMs = -1
  let transferOriginX = 0
  let streamPhase = 0
  let lastFrameTime = performance.now()
  let lastWidth = 560
  let lastHeight = 320

  const tmpPos = new THREE.Vector3()
  const hiddenColor = new THREE.Color(0x1f2b36)
  const cyanColor = new THREE.Color(0x7cc5e0)
  const amberColor = new THREE.Color(0xf3be63)
  const coralColor = new THREE.Color(0xf08c6e)

  function updateResourcesScene(now: number) {
    if (!latest) return
    const transferElapsed =
      transferStartMs >= 0 && !latest.calm ? now - transferStartMs : 9999
    const transferDuration = 680
    const isTransferring = transferElapsed < transferDuration
    const easeT = Math.min(1, transferElapsed / transferDuration)
    const smoothT = 1 - Math.pow(1 - easeT, 3)

    for (let b = 0; b < 3; b++) {
      const col = latest.columns[b]
      const count = Math.min(slotMax, col?.value ?? 0)
      const returned = col?.returned ?? 0
      const freshStart = count - returned
      const cx = chamberX[b]
      const cz = -0.26

      chamberGlowLights[b].intensity =
        0.38 + (count / slotMax) * 0.55 + (returned > 0 ? 0.35 : 0)
      glassCasingMats[b].opacity = returned > 0 ? 0.28 : 0.21

      for (let s = 0; s < slotMax; s++) {
        const slot = unitSlots[b][s]
        if (s < count) {
          slot.mesh.visible = true
          const fresh = s >= freshStart
          const disc = slot.mesh.children[0] as THREE.Mesh
          disc.material = fresh ? freedUnitMat : unitMats[b]
          const targetY = 0.22 + s * 0.148

          if (fresh && isTransferring) {
            const orderDelay = (s - freshStart) * 0.14
            const localT = Math.max(
              0,
              Math.min(1, (smoothT - orderDelay) / (1 - Math.min(0.45, orderDelay))),
            )
            // Arc smoothly from releasing station -> above chamber -> down into slot
            const p0x = transferOriginX
            const p0y = 0.14
            const p0z = 0.72
            const midY = 1.98 + (s - freshStart) * 0.08
            const u = 1 - localT
            const x = u * u * p0x + 2 * u * localT * cx + localT * localT * cx
            const z = u * u * p0z + 2 * u * localT * 0.05 + localT * localT * cz
            const y =
              u * u * p0y + 2 * u * localT * midY + localT * localT * targetY
            slot.mesh.position.set(x, y, z)
          } else {
            slot.mesh.position.set(cx, targetY, cz)
          }
        } else {
          slot.mesh.visible = false
        }
      }
    }

    // Update 5 process controller stations + manifold trace channels
    const procs = latest.processes ?? []
    for (let p = 0; p < 5; p++) {
      const st = procs[p]?.state ?? 'Waiting'
      const led = stationLeds[p]
      const man = manifoldMats[p]
      if (st === 'Next') {
        led.color.setHex(0xf6c46d)
        led.emissive.setHex(0xeba134)
        led.emissiveIntensity = 1.25
        man.color.setHex(0xf2ba63)
        man.emissive.setHex(0xce8424)
        man.emissiveIntensity = 0.85
      } else if (st === 'Finished') {
        led.color.setHex(0x7cc5e0)
        led.emissive.setHex(0x4ca2c4)
        led.emissiveIntensity = 0.7
        man.color.setHex(
          p === latest.releasedProcIdx ? 0xf6c46d : 0x5c9eb8,
        )
        man.emissive.setHex(
          p === latest.releasedProcIdx ? 0xd9922c : 0x2c657d,
        )
        man.emissiveIntensity = p === latest.releasedProcIdx ? 0.95 : 0.35
      } else if (st === 'Ready') {
        led.color.setHex(0xd4b67c)
        led.emissive.setHex(0x6e542a)
        led.emissiveIntensity = 0.55
        man.color.setHex(0x526473)
        man.emissive.setHex(0x1b2732)
        man.emissiveIntensity = 0.25
      } else if (st === 'Blocked') {
        led.color.setHex(0xf08c6e)
        led.emissive.setHex(0x9e3b24)
        led.emissiveIntensity = 0.72
        man.color.setHex(0x5a3836)
        man.emissive.setHex(0x361918)
        man.emissiveIntensity = 0.3
      } else {
        led.color.setHex(0x283744)
        led.emissive.setHex(0x0d151d)
        led.emissiveIntensity = 0.25
        man.color.setHex(0x344654)
        man.emissive.setHex(0x131d26)
        man.emissiveIntensity = 0.15
      }
    }

    return isTransferring
  }

  function updateCloudScene(dtSec: number) {
    if (!latest) return
    const cap = Math.max(1, latest.routingCap ?? 60)
    const rate = latest.routingRate ?? 0
    const unserved = latest.unservedRate ?? 0
    const colA = latest.columns[0]
    const colB = latest.columns[1]
    const activeZones = [colA, colB].filter((c) => c?.online !== false).length

    // ALB status & shed ring
    if (activeZones === 0 && rate > 0) {
      albBeaconMat.color.setHex(0xf08c6e)
      albBeaconMat.emissive.setHex(0xd95638)
      albBeaconMat.emissiveIntensity = 1.15
      shedRingMat.opacity = 0.65
    } else if (unserved > 0) {
      albBeaconMat.color.setHex(0xf2b95b)
      albBeaconMat.emissive.setHex(0xe88a34)
      albBeaconMat.emissiveIntensity = 1.1
      shedRingMat.opacity = 0.52
    } else {
      albBeaconMat.color.setHex(0x7cc5e0)
      albBeaconMat.emissive.setHex(0x4ca6c8)
      albBeaconMat.emissiveIntensity = 0.9
      shedRingMat.opacity = 0
    }

    const packetActive = !latest.calm && visible && activeZones > 0 && rate > 0
    if (packetActive) {
      streamPhase = (streamPhase + dtSec * (0.35 + Math.min(0.95, rate / 110))) % 1
    }

    for (let zi = 0; zi < 2; zi++) {
      const col = latest.columns[zi]
      const on = col?.online !== false
      const traffic = col?.value ?? 0
      const util = Math.min(1, traffic / cap)
      const cluster = zoneClusters[zi]
      const fiber = fiberMats[zi]

      cluster.pointLight.intensity = on ? 0.55 + util * 0.75 : 0.08
      cluster.pointLight.color.setHex(
        !on ? 0x5c261f : util > 0.88 ? 0xf2b95b : 0x7cc5e0,
      )
      cluster.trimMat.color.setHex(
        !on ? 0x6b3a35 : util > 0.88 ? 0xf2b95b : 0x7cc5e0,
      )
      cluster.trimMat.emissive.setHex(
        !on ? 0x421d19 : util > 0.88 ? 0xb56d1c : 0x4ca6c8,
      )
      cluster.trimMat.emissiveIntensity = on ? 0.52 : 0.22
      cluster.padMat.color.setHex(on ? 0x1b2835 : 0x11151b)

      // Update 30 blade LED rows across 6 server racks per AZ
      const activeRows = on ? Math.max(1, Math.ceil(util * 5)) : 0
      const rowColor = util > 0.88 ? amberColor : cyanColor
      let idx = 0
      for (let r = 0; r < 6; r++) {
        for (let tier = 0; tier < 5; tier++) {
          cluster.ledRows.setColorAt(
            idx++,
            on && tier < activeRows
              ? util > 0.96 && tier === 4
                ? coralColor
                : rowColor
              : hiddenColor,
          )
        }
      }
      if (cluster.ledRows.instanceColor) {
        cluster.ledRows.instanceColor.needsUpdate = true
      }

      // Spin chiller fan rotors gently proportional to active zone load
      if (on && !latest.calm && visible && traffic > 0) {
        cluster.blades.forEach((bl) => {
          bl.rotation.y += dtSec * (2.5 + util * 5)
        })
      }

      // Fiber bridge illumination
      if (!on) {
        fiber.color.setHex(0x8c4439)
        fiber.emissive.setHex(0x4a1d18)
        fiber.emissiveIntensity = 0.28
      } else if (traffic > 0) {
        fiber.color.setHex(util > 0.88 ? 0xf2b95b : 0x7cc5e0)
        fiber.emissive.setHex(util > 0.88 ? 0xb56d1c : 0x4ca6c8)
        fiber.emissiveIntensity = 0.58 + util * 0.35
      } else {
        fiber.color.setHex(0x3a4f5e)
        fiber.emissive.setHex(0x16212a)
        fiber.emissiveIntensity = 0.2
      }

      // Update instanced packet beads along each zone conduit
      const activeBeadCount = on && traffic > 0
        ? Math.max(2, Math.min(packetsPerZone, Math.round((traffic / 80) * packetsPerZone)))
        : 0
      const curve = conduitCurves[zi]
      for (let p = 0; p < packetsPerZone; p++) {
        const instId = zi * packetsPerZone + p
        if (p < activeBeadCount && !latest.calm) {
          const u = (p / activeBeadCount + streamPhase) % 1
          curve.getPointAt(u, tmpPos)
          tmpM4.makeTranslation(tmpPos.x, tmpPos.y + 0.01, tmpPos.z)
        } else {
          tmpM4.makeScale(0, 0, 0)
        }
        packetInst.setMatrixAt(instId, tmpM4)
      }
    }
    packetInst.instanceMatrix.needsUpdate = true
  }

  function frame(now: number) {
    rafId = 0
    if (disposed || !visible || !latest) return
    const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000))
    lastFrameTime = now

    const yawDiff = Math.abs(targetYawRad - currentYawRad)
    currentYawRad = targetYawRad
    worldRoot.rotation.y = currentYawRad
    void yawDiff

    // Tighten camera framing so equipment fills ~80% of stage width cleanly
    const aspect = Math.max(0.95, lastWidth / Math.max(1, lastHeight))
    camera.fov = latest.mode === 'resources'
      ? aspect < 1.35 ? 34 : 26
      : aspect < 1.35 ? 36 : 28
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    if (latest.mode === 'resources') {
      camera.position.set(0, 2.38, aspect < 1.35 ? 6.5 : 5.65)
      camera.lookAt(0, 0.72, 0.04)
    } else {
      camera.position.set(0, 2.88, aspect < 1.35 ? 6.35 : 5.45)
      camera.lookAt(0, 0.14, 0.08)
    }
    camera.updateMatrixWorld()
    worldRoot.updateMatrixWorld()

    let keepAnimating = false
    if (latest.mode === 'resources') {
      resGroup.visible = true
      cloudGroup.visible = false
      const transferring = Boolean(updateResourcesScene(now))
      keepAnimating = keepAnimating || transferring
    } else {
      resGroup.visible = false
      cloudGroup.visible = true
      updateCloudScene(dtSec)
      const activeZones = latest.columns.filter((c) => c?.online !== false).length
      if (!latest.calm && activeZones > 0 && (latest.routingRate ?? 0) > 0) {
        keepAnimating = true
      }
    }

    renderer.render(scene, camera)
    needsRender = false

    if (onProjectHud) {
      const projVec = new THREE.Vector3()
      const projectPt = (wx: number, wy: number, wz: number): HudCoord => {
        projVec.set(wx, wy, wz).applyMatrix4(worldRoot.matrixWorld).project(camera)
        return [
          Math.round((projVec.x + 1) * 0.5 * 560 * 10) / 10,
          Math.round((1 - projVec.y) * 0.5 * 320 * 10) / 10,
        ]
      }
      const rx = latest.mode === 'resources' ? 1.98 : 2.15
      const rz = latest.mode === 'resources' ? 1.08 : 1.32
      onProjectHud({
        deckPoly: [
          projectPt(-rx, 0, -rz),
          projectPt(rx, 0, -rz),
          projectPt(rx, 0, rz),
          projectPt(-rx, 0, rz),
        ],
        alb: latest.mode === 'requests' ? projectPt(0, 0.62, -0.74) : undefined,
        items:
          latest.mode === 'resources'
            ? chamberX.map((cx) => ({
                top: projectPt(cx, 2.02, -0.26),
                bottom: projectPt(cx, -0.16, 1.18),
                warn: projectPt(cx, 1.0, -0.26),
              }))
            : zoneX.map((zx) => ({
                top: projectPt(zx, 0.72, zoneZ),
                bottom: projectPt(zx, -0.06, 1.44),
                warn: projectPt(zx, 0.78, zoneZ),
              })),
      })
    }

    if (keepAnimating || needsRender) {
      rafId = requestAnimationFrame(frame)
    }
  }

  function scheduleRender() {
    needsRender = true
    if (visible && !disposed && rafId === 0) {
      lastFrameTime = performance.now()
      rafId = requestAnimationFrame(frame)
    }
  }

  return {
    update(next) {
      const prevStep = latest?.stepKey ?? 0
      const switchedMode = latest?.mode !== next.mode
      latest = next
      targetYawRad = next.yawDeg * DEG

      if (next.calm || switchedMode) {
        currentYawRad = targetYawRad
      }

      if (next.mode === 'resources' && next.stepKey > lastStepKey && !next.calm) {
        transferStartMs = performance.now()
        const rel = next.releasedProcIdx
        transferOriginX = rel !== null && rel !== undefined ? procX[rel] ?? 0 : 0
      } else if (next.stepKey <= prevStep) {
        transferStartMs = -1
      }
      lastStepKey = next.stepKey
      scheduleRender()
    },
    resize(w, h) {
      lastWidth = Math.max(240, Math.round(w))
      lastHeight = Math.max(200, Math.round(h))
      const dpr = isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(lastWidth, lastHeight, false)
      scheduleRender()
    },
    setVisible(v) {
      visible = v
      if (v) {
        scheduleRender()
      } else if (rafId !== 0) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    },
    dispose() {
      disposed = true
      if (rafId !== 0) cancelAnimationFrame(rafId)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    },
    getMetrics() {
      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      }
    },
  }
}
