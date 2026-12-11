// The silhouette follows the supplied photograph in its original 463 × 317 coordinates.
export const portraitOutline =
  'M81 247 Q93 236 118 227 Q140 218 154 204 L161 194 L162 181 Q151 169 149 153 Q143 154 144 137 Q142 130 147 125 L143 119 Q135 104 139 83 Q141 65 156 52 Q160 43 187 35 Q212 25 232 33 Q240 36 242 43 Q254 47 258 58 Q270 69 267 93 Q266 110 256 122 Q257 126 252 136 Q251 149 247 153 L242 172 Q239 181 240 193 L247 204 Q257 213 279 217 L323 232 Q306 272 264 290 Q219 312 172 300 Q112 290 81 247 Z'
const crop = { left: 72, top: 19, width: 255, height: 286 }
const vertex = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D photo;
uniform vec3 pose;
out vec2 at;
out float tone;
void main() {
  at = uv;
  vec4 sampleColor = texture(photo, uv);
  tone = dot(sampleColor.rgb, vec3(.2126,.7152,.0722));
  vec3 p = vec3((uv.x-.5)*1.88,(.5-uv.y)*1.9,(tone-.36)*pose.x*.56);
  float cy=cos(pose.y), sy=sin(pose.y), cx=cos(pose.z), sx=sin(pose.z);
  p = vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  p = vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  gl_Position = vec4(p.xy, p.z*-.3, 1.-p.z*.22);
}`
const fragment = `#version 300 es
precision highp float;
in vec2 at;
in float tone;
uniform sampler2D photo;
uniform vec3 pose;
out vec4 outColor;
void main() {
  vec4 source = texture(photo,at);
  if (source.a < .025) discard;
  float y = dot(source.rgb,vec3(.2126,.7152,.0722));
  float rightSample = dot(texture(photo, min(at + vec2(.006, 0.), .999)).rgb, vec3(.2126,.7152,.0722));
  float downSample = dot(texture(photo, min(at + vec2(0., .006), .999)).rgb, vec3(.2126,.7152,.0722));
  float reliefEdge = clamp(abs(y - rightSample) * 4.5 + abs(y - downSample) * 4.5, 0., 1.);
  vec3 silver = mix(vec3(.028,.062,.098), vec3(.94,.95,.91), smoothstep(.012,.94,y));
  vec3 photographic = mix(silver, source.rgb, .56);
  // Contours follow local relief. Fine secondary cross-lines become visible on rotation.
  float band = at.y*101. + tone*7.4 + sin(at.x*15.+tone*3.)*.62;
  float distanceToLine = abs(fract(band+.5)-.5);
  float aa = max(fwidth(band),.055);
  float ink = 1.-smoothstep(.026,.026+aa*.73,distanceToLine);
  float crossBand = at.x*55.+tone*4.3;
  float crossInk = (1.-smoothstep(.02,.02+fwidth(crossBand),abs(fract(crossBand+.5)-.5))) * (.10+.18*abs(sin(pose.y)));
  vec3 wire = mix(vec3(.54,.34,.21),vec3(1.,.85,.64),clamp(y*1.4+reliefEdge*.65,0.,1.));
  vec3 printColor = mix(vec3(.042,.038,.034)+y*.115, wire, clamp(ink+crossInk+reliefEdge*.19,0.,1.));
  float boundary = 1.12-pose.x*1.26 + .025*sin(at.y*12.+tone*2.);
  float edge = smoothstep(boundary-.045,boundary+.045,at.x);
  vec3 litPhoto = mix(source.rgb,photographic,.16*pose.x)+vec3(.14,.072,.027)*reliefEdge*pose.x;
  float fade = (1.-smoothstep(.79,1.,at.y)) * source.a;
  outColor = vec4(mix(litPhoto, printColor, edge), fade);
}`

export type ReliefFrame = { amount: number; yaw: number; pitch: number }
type Renderer = { draw: (state: ReliefFrame) => void; dispose: () => void }

function makeTexture(image: HTMLImageElement) {
  const sourceWidth = image.naturalWidth || 463
  const scale = Math.max(1, Math.min(4, sourceWidth / 463))
  const source = document.createElement('canvas')
  source.width = Math.round(crop.width * scale)
  source.height = Math.round(crop.height * scale)
  const ctx = source.getContext('2d', { willReadFrequently: true })!
  ctx.save()
  ctx.scale(scale, scale)
  ctx.translate(-crop.left, -crop.top)
  ctx.clip(new Path2D(portraitOutline))
  ctx.drawImage(image, 0, 0, 463, 317)
  ctx.restore()
  // Feather the edge of the circular source only where it crops the shoulders.
  const raster = ctx.getImageData(0, 0, source.width, source.height)
  const shoulderStart = Math.round(170 * scale)
  for (let y = shoulderStart; y < source.height; y++) {
    const refY = y / scale
    for (let x = 0; x < source.width; x++) {
      const refX = x / scale
      const radius = Math.hypot(refX + crop.left - 199, refY + crop.top - 160)
      const edge = Math.min(1, Math.max(0, (142 - radius) / 22))
      const amount = Math.min(1, (refY - 170) / 28)
      raster.data[(y * source.width + x) * 4 + 3] *=
        1 - amount * (1 - edge * edge * (3 - 2 * edge))
    }
  }
  ctx.putImageData(raster, 0, 0)
  return source
}

function gpu(
  canvas: HTMLCanvasElement,
  source: HTMLCanvasElement,
): Renderer | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const program = gl.createProgram()!
  const shaders: WebGLShader[] = []
  for (const [type, sourceCode] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    shaders.push(shader)
    gl.shaderSource(shader, sourceCode)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  for (const shader of shaders) gl.deleteShader(shader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const columns = 126,
    rows = 142
  const uv: number[] = [],
    faces: number[] = []
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= columns; x++) {
      uv.push(x / columns, y / rows)
      if (x < columns && y < rows) {
        const a = y * (columns + 1) + x,
          b = a + columns + 1
        faces.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  const vertices = gl.createBuffer(),
    indices = gl.createBuffer(),
    texture = gl.createTexture()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW)
  const attribute = gl.getAttribLocation(program, 'uv')
  gl.enableVertexAttribArray(attribute)
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.enable(gl.DEPTH_TEST)
  const pose = gl.getUniformLocation(program, 'pose')
  return {
    draw: ({ amount, yaw, pitch }) => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(pose, amount, yaw, pitch)
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0)
    },
    dispose: () => {
      gl.deleteBuffer(vertices)
      gl.deleteBuffer(indices)
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
    },
  }
}

// Draw the same height field as scan lines when the device lacks WebGL.
function lines(canvas: HTMLCanvasElement, source: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d')!
  const pixels = source
    .getContext('2d')!
    .getImageData(0, 0, source.width, source.height).data
  return {
    draw: ({ amount, yaw, pitch }) => {
      const w = canvas.width,
        h = canvas.height
      ctx.clearRect(0, 0, w, h)
      if (amount < 1) {
        ctx.globalAlpha = 1 - amount
        ctx.drawImage(source, w * 0.03, h * 0.025, w * 0.94, h * 0.95)
      }
      ctx.globalAlpha = amount
      ctx.lineWidth = Math.max(1, w / 450)
      const stepY = Math.max(2, Math.round((source.height / crop.height) * 3))
      const stepX = Math.max(2, Math.round((source.width / crop.width) * 2))
      for (let y = 1; y < source.height; y += stepY) {
        ctx.beginPath()
        let stroke = false
        for (let x = 0; x < source.width; x += stepX) {
          const i = 4 * (y * source.width + x)
          if (pixels[i + 3] < 45) {
            stroke = false
            continue
          }
          const light =
            (pixels[i] * 0.2126 +
              pixels[i + 1] * 0.7152 +
              pixels[i + 2] * 0.0722) /
            255
          const px =
            w *
            (0.5 +
              (x / source.width - 0.5) * 0.94 * Math.cos(yaw) +
              (light - 0.36) * 0.3 * Math.sin(yaw))
          const py =
            h *
            (0.025 +
              (y / source.height) * 0.95 -
              (light - 0.36) * (0.055 + Math.sin(pitch) * 0.1))
          if (stroke) ctx.lineTo(px, py)
          else ctx.moveTo(px, py)
          stroke = true
        }
        ctx.strokeStyle = '#c5d1d4'
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-in'
      const fade = ctx.createLinearGradient(0, h * 0.64, 0, h)
      fade.addColorStop(0, 'white')
      fade.addColorStop(1, 'transparent')
      ctx.fillStyle = fade
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
    },
    dispose: () => { },
  }
}

export function createPortraitRenderer(
  host: HTMLElement,
  image: HTMLImageElement,
  forceCanvas = false,
) {
  const source = makeTexture(image)
  let canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  let renderer = forceCanvas ? null : gpu(canvas, source)
  const hardware = Boolean(renderer)
  if (!renderer) {
    canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    renderer = lines(canvas, source)
  }
  host.append(canvas)
  return {
    hardware,
    draw(state: ReliefFrame) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.65)
      const width = Math.round(host.clientWidth * dpr),
        height = Math.round(host.clientHeight * dpr)
      if (!width || !height) return
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      renderer.draw(state)
    },
    dispose() {
      renderer.dispose()
      canvas.remove()
    },
  }
}
