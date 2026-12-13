import { required } from './dom.ts'
import { makePortrait } from './portrait.ts'
import { makeGlobe, globeControls, projectVancouver } from './globe.ts'
import { makeMonogram, drawStillEnding } from './monogram.ts'
import { makeBrain } from './brain.ts'
import { makeStillBrain } from './brain-still.ts'
import { makeMetrics } from './impact.ts'
import { setupFactory, stillFactory } from './process.ts'
import type { FactoryShape } from './process.ts'
import engineeringSource from './engineering.glsl?raw'
import endingSource from './ending.glsl?raw'
import brainSource from './brain.glsl?raw'
import liquidSource from './liquid.frag?raw'
import vertexSource from './particles.vert?raw'
import journeySource from './journey.glsl?raw'

interface State {
  darkMode: boolean
  still: boolean
  time: number
  descent: number
  change: number
  waterline: number
  impactHeight: number
  pointer: number[]
  cursor: number[]
  tilt: number[]
  emphasis: number[]
  activity: number[]
  project: number[]
  ports: Float32Array
  metrics: Float32Array
  copyBounds: Float32Array
  viewport: number[]
  actions: number[]
  origin: number[]
  panel: number[]
  machine: number[]
  cortex: number[]
  layers: number[]
  signature: number[]
  selectorBand: number[]
  atlas: number[]
  coil: number[]
  impactStage: number[]
  journey: number[]
  finale: number[]
  aiStage: number[]
  factoryStage: number[]
  shape?: FactoryShape
}
type Render = (state: State) => void
type Uniforms = Record<string, WebGLUniformLocation | null>
interface Program {
  program: WebGLProgram
  uniforms: Uniforms
}

const lightPalette = ['#050f48','#081a94','#1330dc','#223fff','#1264ff','#109eff','#38d5ff','#5d60fe','#7732ff']
const darkPalette = ['#142da2','#2450ef','#287eff','#44b5ff','#97ebff','#d1faff','#f2fdff','#b7caff','#857bff']

const fragmentSource = `#version 300 es
  precision mediump float;
  in vec4 ink;
  out vec4 color;
  void main() {
    float radius = length(gl_PointCoord - .5);
    float a = ink.a * (1.-smoothstep(.5 - min(.5, fwidth(radius)), .5, radius));
    color = vec4(ink.rgb*a, a);
  }`

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const program = gl.createProgram()
  function attach(type: GLenum, source: string) {
    const shader = gl.createShader(type)
    if (!shader) throw Error('Unable to create a WebGL shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? '')
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) ?? '')
  const uniforms: Uniforms = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) throw Error('Unable to read a WebGL uniform')
    const name = info.name.replace('[0]', '')
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

// Bucket-sort once so the nearer particles cover those on the far side.
function byDepth(data: Float32Array, stride: number) {
  const offsets = new Uint32Array(2048)
  const bucket = (z: number) => Math.min(2047, Math.max(0, 1024 + Math.floor(z)))
  for (let i=2; i<data.length; i+=stride) offsets[bucket(data[i])] += stride
  let total = 0
  for (let i=0; i<offsets.length; i++) {
    const length = offsets[i]
    offsets[i] = total
    total += length
  }
  const result = new Float32Array(data.length)
  for (let i=0; i<data.length; i+=stride) {
    const z = bucket(data[i+2])
    for (let j=0; j<stride; j++) result[offsets[z]++] = data[i+j]
  }
  return result
}

// A full-screen triangle shares the particle canvas and its coordinate system.
const surfaceVertex = `#version 300 es
  void main() {
    vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(uv*2.-1.,0.,1.);
  }`

function gpuRenderer(gl: WebGL2RenderingContext, points: Float32Array, globe: Float32Array, mark: Float32Array,
  brain: Float32Array, metrics: Float32Array): Render {
  const chapters = [endingSource,brainSource,engineeringSource,journeySource].join('\n')
  const particles = createProgram(gl, vertexSource.replace('// @journey',chapters), fragmentSource)
  const surface = createProgram(gl, surfaceVertex, liquidSource)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  let currentPalette: string[] | undefined
  for (const [base, data] of [[0,points],[4,brain]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (let i=0; i<2; i++) {
      gl.enableVertexAttribArray(base+i)
      gl.vertexAttribPointer(base+i,3,gl.FLOAT,false,24,i*12)
    }
  }
  for (const [index, data] of [[2,globe],[3,mark],[6,metrics]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,4,gl.FLOAT,false,0,0)
  }
  const shapeBuffers = [gl.createBuffer(),gl.createBuffer()]
  let lastShape: Float32Array | undefined
  function uploadShape(shape: FactoryShape | undefined) {
    if (!shape || shape.to === lastShape) return
    lastShape = shape.to
    shapeBuffers.forEach((buffer,i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
      gl.bufferData(gl.ARRAY_BUFFER,i ? shape.to : shape.from,gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(7+i)
      gl.vertexAttribPointer(7+i,4,gl.FLOAT,false,0,0)
    })
  }
  function bind({program, uniforms}: Program, state: State) {
    gl.useProgram(program)
    gl.uniform1f(uniforms.time, state.time)
    gl.uniform1f(uniforms.descent, state.descent)
    gl.uniform1f(uniforms.waterline, state.waterline)
    gl.uniform1f(uniforms.change, state.change)
    gl.uniform4fv(uniforms.viewport, state.viewport)
    gl.uniform4fv(uniforms.panel, state.panel)
    gl.uniform4fv(uniforms.project, state.project)
    gl.uniform2fv(uniforms.impactStage,state.impactStage)
    return uniforms
  }

  return state => {
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (state.descent > 0 && state.impactStage[0] > 0) {
      const u = bind(surface, state)
      gl.uniform2fv(u.cursor,state.cursor)
      gl.uniform1i(u.darkMode, Number(state.darkMode))
      if (state.still) gl.uniform1f(u.descent, 1)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
    const u = bind(particles, state)
    const palette = state.darkMode ? darkPalette : lightPalette
    if (palette !== currentPalette) {
      currentPalette = palette
      gl.uniform1i(u.darkMode, Number(state.darkMode))
      gl.uniform3fv(u.palette, palette.flatMap(col => (col.slice(1).match(/../g) ?? []).map(h => parseInt(h,16)/255)))
    }
    uploadShape(state.shape)
    gl.uniform4fv(u.journey,state.journey)
    gl.uniform3fv(u.metrics,state.metrics)
    gl.uniform1f(u.impactHeight,state.impactHeight)
    gl.uniform2fv(u.factoryStage,state.factoryStage)
    gl.uniform4fv(u.machine,state.machine)
    gl.uniform1f(u.motion,state.still ? 0 : 1)
    gl.uniform3fv(u.pointer,state.pointer)
    gl.uniform3fv(u.origin,state.origin)
    gl.uniform4fv(u.actions,state.actions)
    gl.uniform4fv(u.atlas,state.atlas)
    gl.uniform4fv(u.coil,state.coil)
    gl.uniform2fv(u.selectorBand,state.selectorBand)
    gl.uniform4fv(u.copyBounds,state.copyBounds)
    gl.uniform4fv(u.finale,state.finale)
    gl.uniform3fv(u.layers,state.layers)
    gl.uniform2fv(u.aiStage,state.aiStage)
    gl.uniform3fv(u.cortex,state.cortex)
    gl.uniform2fv(u.ports,state.ports)
    gl.uniform4fv(u.activity,state.activity)
    gl.uniform3fv(u.signature,state.signature)
    gl.uniform4fv(u.emphasis,state.emphasis)
    gl.uniform2fv(u.tilt,state.tilt)
    // With motion disabled each artwork stays attached to its own section.
    if (state.still) {
      const [about,career] = state.journey
      const [services,contact] = state.finale
      const [ai] = state.aiStage
      const [impact] = state.impactStage
      const [factory] = state.factoryStage
      const tops = [-Infinity,state.waterline,impact,about,career,services,ai,factory,contact,Infinity]
      for (let i=0; i<tops.length-1; i++) {
        if (tops[i] >= state.viewport[1] || tops[i+1] <= 0) continue
        gl.uniform1f(u.descent,Number(i>0))
        gl.uniform2f(u.impactStage,impact,Number(i>=2))
        gl.uniform4f(u.journey,about,career,Number(i>=3),Number(i>=4))
        gl.uniform4f(u.finale,services,contact,Number(i>=5),Number(i>=8))
        gl.uniform2f(u.aiStage,ai,Number(i>=6))
        gl.uniform2f(u.factoryStage,factory,Number(i>=7))
        gl.drawArrays(gl.POINTS,0,points.length/6)
      }
      return
    }
    gl.drawArrays(gl.POINTS,0,points.length/6)
  }
}

// Only the portrait and globe need repainting on a theme change.
function stillArt(points: Float32Array, globe: Float32Array, darkMode: boolean) {
  const palette = darkMode ? darkPalette : lightPalette
  const poster = document.createElement('canvas')
  poster.width = poster.height = 1536
  const ink = poster.getContext('2d')
  if (!ink) throw Error('Unable to draw the portrait on a 2D canvas')
  ink.setTransform(1.2,0,0,1.2,168,168)
  for (let i=0; i<points.length; i+=6) {
    const material = points[i+5]
    const lens = material === -2
    const rim = material === -3
    const wind = Math.max(0,material)
    const tone = points[i+3]
    const lift = darkMode && material>=0 ? Math.min(1,Math.max(0,(tone-.13)*2.3))*(1-wind) : 0
    ink.fillStyle = rim ? '#91e9ff' : lens ? (points[i+1]>424 ? '#102ec2' : '#091566') : palette[Math.round(tone*8)]
    if (darkMode && material===-1) {
      // Same frame ramp as particles.vert, so the glasses match with and without WebGL.
      const s = Math.min(1,Math.max(0,(tone-.13)/.31)), k = s*s*(3-2*s)
      ink.fillStyle = `rgb(${5+128*k},${14+208*k},${54+201*k})`
    }
    ink.globalAlpha = 1-wind*.5
    ink.beginPath()
    ink.arc(points[i],points[i+1],points[i+4]*(1+lift)*.5*Math.sqrt(540000/points.length),0,Math.PI*2)
    ink.fill()
  }
  const world = document.createElement('canvas')
  world.width = world.height = 1024
  const map = world.getContext('2d')
  if (!map) throw Error('Unable to draw the globe on a 2D canvas')
  for (let i=0; i<globe.length; i+=4) {
    const [x,y,z,land] = globe.subarray(i,i+4)
    if (land>1 || z*Math.cos(.42)-y*Math.sin(.42)<0) continue
    const v = y*Math.cos(.42)+z*Math.sin(.42)
    map.fillStyle = darkMode ? (land ? '#69dfff' : '#2244a0') : (land ? '#163def' : '#adc3ff')
    map.beginPath()
    map.arc(512+500*(x*Math.cos(.16)+v*Math.sin(.16)),512+500*(v*Math.cos(.16)-x*Math.sin(.16)),
      (land ? 3.8 : 2.6)*Math.sqrt(360000/globe.length),0,Math.PI*2)
    map.fill()
  }
  return {poster, world, darkMode}
}

// Cache a high-resolution, still point cloud for browsers without WebGL.
function fallback(canvas: HTMLCanvasElement, points: Float32Array, globe: Float32Array, mark: Float32Array,
  brain: Float32Array): Render {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Unable to draw the sculpture on a 2D canvas')
  const drawBrain = makeStillBrain(brain)
  let art: ReturnType<typeof stillArt> | undefined
  return state => {
    if (art?.darkMode !== state.darkMode) art = stillArt(points,globe,state.darkMode)
    const {poster, world} = art
    const {origin,viewport,atlas,coil} = state
    const [width,height,dpr] = viewport
    const [x,y,scale] = origin
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(poster,x-640*scale,y-640*scale,1280*scale,1280*scale)
    const r = atlas[2]*1.024
    ctx.drawImage(world,atlas[0]-r,atlas[1]-r,r*2,r*2)
    drawBrain(ctx,state)
    drawStillEnding(ctx,state,mark)
    if (coil[1]-coil[2]*1.4 > height || coil[1]+coil[2]*1.4 < 0) return
    ctx.translate(coil[0],coil[1])
    ctx.rotate(.44)
    ctx.fillStyle = '#fff'
    for (let row=0; row<135; row++) {
      const angle = row/15+coil[3]
      for (let i=-40; i<=40; i++) {
        const radius = (.33+Math.abs(i)*.01)*Math.sign(i)
        ctx.globalAlpha = .58+.48*radius*Math.sin(angle)
        ctx.fillRect(coil[2]*radius*Math.cos(angle),coil[2]*(row/67-1+radius*.15*Math.sin(angle)),1.8,1.8)
      }
    }
    ctx.globalAlpha = 1
  }
}

export function mountSculpture(canvas: HTMLCanvasElement): void {
  const home = required('.origin')
  const stage = required('.stage')
  const showcase = required('.showcase')
  const impact = required('.impact')
  const figures = impact.querySelectorAll<HTMLElement>('.metric-value')
  const results = required('.metrics', impact)
  const factory = required('.factory')
  const assembly = required('.factory-art', factory)
  const processCopy = required('.factory-copy', factory)
  const steps = required('.factory-steps', factory)
  const about = required('.about')
  const career = required('.career')
  const services = required('.services')
  const layers = required('.layers', services)
  const offerings = services.querySelectorAll<HTMLElement>('.service')
  const ai = required('.applied-ai')
  const cortex = required('.cortex', ai)
  const topics = ai.querySelectorAll('article')
  const ports = ai.querySelectorAll('article svg')
  const contact = required('.closing')
  const signature = required('.signature', contact)
  // The two service columns each share a fade from the first to the last row.
  const textAreas: [first: Element, last?: Element][] = [
    ...Array.from(impact.querySelectorAll('.metric-copy'),(copy): [Element] => [copy]),
    [required('.bio', about)], [required('.roles', career)],
    [offerings[0],offerings[2]], [offerings[1],offerings[3]],
    [required('.ai-topics', ai)],
    [processCopy], [steps],
    [required('.hello', contact)],
  ]
  const earth = required('.earth', about)
  const pin = required('.beacon', earth)
  const helix = required('.helix', career)
  const globeAngle = globeControls(earth)
  const card = required('.project-art', showcase)
  const selector = required('.project-list', showcase)
  const controls = required('.controls', stage)
  const actions = required('.actions', stage)
  const toggles = document.querySelectorAll<HTMLElement>('.motion')
  const projects = Array.from(showcase.querySelectorAll<HTMLElement>('.project-list button'), item => item.dataset.project)
  const count = matchMedia('(max-width: 680px)').matches ? 53000 : 90000
  let seed = 103
  const random = () => (seed = Math.imul(seed,16807) >>> 0) / 4294967296
  const points = byDepth(makePortrait(count, random),6)
  const globe = makeGlobe(count)
  const mark = makeMonogram(count,random)
  const brain = makeBrain(count,random)
  const gl = canvas.getContext('webgl2', {antialias:false, depth:false, alpha:true})
  const metrics = gl ? makeMetrics(count,random) : null
  const stages = setupFactory(factory,count,invalidate)
  const drawStaticShape = gl ? null : stillFactory(assembly)
  let render = gl && metrics ? gpuRenderer(gl,points,globe,mark,brain,metrics) : fallback(canvas,points,globe,mark,brain)
  impact.classList.toggle('has-particles',!!gl)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const target = [0,0,0]
  const cursor = [0,0]
  const tilt = [0,0]
  const state: State = {
    darkMode:document.documentElement.dataset.theme === 'dark',
    still:false,
    time:0, descent:0, pointer:[0,0,0], cursor:[0,0], change:0,
    tilt:[0,0], emphasis:[0,0,0,0],
    ports:new Float32Array(2*ports.length), activity:[0,0,0,0],
    metrics:new Float32Array(3*figures.length),
    copyBounds:new Float32Array(4*textAreas.length),
    project:projects.map(name => Number(card.dataset.project === name)),
    // Filled by measure() before the first render.
    waterline:0, impactHeight:0, viewport:[], actions:[], origin:[], panel:[], machine:[], cortex:[], layers:[],
    signature:[], selectorBand:[], atlas:[], coil:[], impactStage:[], journey:[], finale:[], aiStage:[], factoryStage:[],
  }
  let frame = 0, last = 0, dirty = true, changeStart = -1
  let turn = 0, role = 0, selectedRole = 0
  let highlighted = -1
  let activeTopic = -1
  function request() {
    if (!frame && !document.hidden && !document.querySelector('dialog[open]')) frame = requestAnimationFrame(draw)
  }
  function invalidate() {
    dirty = true
    request()
  }

  function measure() {
    const box = home.getBoundingClientRect()
    const rect = card.getBoundingClientRect()
    const {width,height} = canvas.getBoundingClientRect()
    const dpr = Math.min(Math.max(devicePixelRatio,1.35),2,Math.sqrt(3600000/(width*height)))
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr)
      canvas.height = Math.round(height*dpr)
    }
    state.viewport = [width,height,dpr,count]
    const hero = stage.getBoundingClientRect()
    const buttons = actions.getBoundingClientRect()
    state.actions = [buttons.left,buttons.top,buttons.right,buttons.bottom]
    state.origin = [box.left+box.width/2,box.top+box.height/2-(state.still ? 0 : hero.top),box.width/1376]
    state.panel = [rect.left+rect.width/2,rect.top+rect.height/2,rect.width,rect.height]
    state.waterline = showcase.getBoundingClientRect().top
    state.descent = Math.max(0,Math.min(1,1-state.waterline/hero.height))
    const counts = impact.getBoundingClientRect()
    state.impactHeight = counts.height
    figures.forEach((figure,i) => {
      const r = figure.getBoundingClientRect()
      state.metrics.set([r.left+r.width/2,r.top+r.height/2,r.height],3*i)
    })
    const factoryTop = factory.getBoundingClientRect().top
    const object = assembly.getBoundingClientRect()
    state.machine = [object.left+object.width/2,object.top+object.height/2,object.width/2,1]
    const aboutTop = about.getBoundingClientRect().top
    const careerTop = career.getBoundingClientRect().top
    const planet = earth.getBoundingClientRect()
    const spiral = helix.getBoundingClientRect()
    const servicesTop = services.getBoundingClientRect().top
    const aiTop = ai.getBoundingClientRect().top
    const contactTop = contact.getBoundingClientRect().top
    const stack = layers.getBoundingClientRect()
    const brainBox = cortex.getBoundingClientRect()
    state.cortex = [brainBox.left+brainBox.width/2,brainBox.top+brainBox.height/2,brainBox.width]
    ports.forEach((icon,i) => {
      const {left,top,height} = icon.getBoundingClientRect()
      state.ports[2*i] = left-height*.46
      state.ports[2*i+1] = top+height/2
    })
    const logo = signature.getBoundingClientRect()
    state.layers = [stack.left+stack.width/2,stack.top+stack.height/2,stack.width/2]
    state.signature = [logo.left+logo.width/2,logo.top+logo.height/2,logo.width/2]
    textAreas.forEach(([first,last],index) => {
      const a = first.getBoundingClientRect()
      const b = last ? last.getBoundingClientRect() : a
      state.copyBounds.set([Math.min(a.left,b.left),a.top,Math.max(a.right,b.right),b.bottom],4*index)
    })
    const tabs = selector.getBoundingClientRect()
    state.selectorBand = [tabs.top+tabs.height*.58,tabs.height*.45]
    state.atlas = [planet.left+planet.width/2,planet.top+planet.height/2,planet.width/2,0]
    state.coil = [spiral.left+spiral.width/2,spiral.top+spiral.height/2,spiral.width/2,0]
    const arrival = (top: number, art: DOMRect) => {
      const distance = Math.min(height,art.bottom-top+height*.04)
      return Math.min(1,Math.max(0,(height-top)/distance))
    }
    state.impactStage = [counts.top,arrival(counts.top,results.getBoundingClientRect())]
    state.journey = [aboutTop,careerTop,arrival(aboutTop,planet),arrival(careerTop,spiral)]
    state.finale = [servicesTop,contactTop,arrival(servicesTop,stack),arrival(contactTop,logo)]
    state.aiStage = [aiTop,arrival(aiTop,brainBox)]
    state.factoryStage = [factoryTop,arrival(factoryTop,object)]
    function wave(entry: number, bottom = false) {
      if (state.still || entry<=0 || entry>=1) return bottom ? '100% 100%,0 100%' : '0 0,100% 0'
      const amplitude = Math.sin(entry*Math.PI)*Math.min(height*.037,37)
      return Array.from({length:41},(_,i) => {
        const y = amplitude*(.5+.36*Math.sin(i*.19+entry*5)+.14*Math.cos(i*.32-entry*3))
        return bottom ? (100-i*2.5)+'% calc(100% - '+y.toFixed(2)+'px)' : i*2.5+'% '+y.toFixed(2)+'px'
      }).join(',')
    }
    career.style.setProperty('--edge-wave','polygon('+wave(state.journey[3])+','+wave(state.finale[2],true)+')')
    impact.style.setProperty('--edge-wave','polygon(0 0,100% 0,'+wave(state.journey[2],true)+')')
    impact.style.setProperty('--spin',(state.still ? 0 : 180*state.impactStage[1])+'deg')
    ai.style.setProperty('--edge-wave','polygon('+wave(state.aiStage[1])+','+wave(state.factoryStage[1],true)+')')
    factory.style.setProperty('--spin',(state.still ? 0 : 135*state.factoryStage[1])+'deg')
    ai.style.setProperty('--spin',(state.still ? 0 : 180*state.aiStage[1])+'deg')
    contact.style.setProperty('--edge-wave','polygon('+wave(state.finale[3])+',100% 100%,0 100%)')
    services.style.setProperty('--spin',(state.still ? 0 : 135*state.finale[2])+'deg')
    contact.style.setProperty('--spin',(state.still ? 0 : 180*state.finale[3])+'deg')
    about.style.setProperty('--spin', (state.still ? 0 : 135*state.journey[2])+'deg')
    career.style.setProperty('--spin', (state.still ? 0 : 180*state.journey[3])+'deg')
    const lift = state.still ? 0 : (1-state.descent)**2
    card.style.setProperty('--rise', lift*38+'%')
    card.style.setProperty('--tilt', lift*17+'deg')
    showcase.style.setProperty('--spin', lift*160+'deg')
    const opacity = state.still ? 1 : Math.max(0,Math.min(1,1.32-state.descent*10))
    controls.style.opacity = String(opacity)
    controls.style.visibility = opacity ? '' : 'hidden'
    dirty = false
  }
  function draw(ms: number) {
    frame = 0
    if (!state.still) request()
    if (!state.still && !dirty && state.descent === 1 && ms-last < 30) return
    const dt = last ? Math.min(80,ms-last) : 0
    last = ms
    if (dirty) measure()
    if (!state.still) state.time += dt/1000
    if (state.factoryStage[0] < state.viewport[1]*1.25 && state.finale[1] > 0) {
      state.shape = stages.update(state.time,state.still)
      state.machine[3] = state.shape.blend
      drawStaticShape?.(state.shape, state.darkMode)
    }
    const amount = 1-Math.exp(-dt*.008)
    turn += (globeAngle()-turn)*amount
    role += (selectedRole-role)*(state.still ? 1 : 1-Math.exp(-dt*.004))
    state.coil[3] = role
    state.atlas[3] = state.still ? 0 : turn+.18*Math.sin(state.time*.26)
    const [aboutTop,careerTop,earthArrival,coilArrival] = state.journey
    if (aboutTop < state.viewport[1] && careerTop>0) {
      const [x,y,z] = projectVancouver(state.atlas[3])
      const r = state.atlas[2]
      pin.style.transform = 'translate('+x*r+'px,'+y*r+'px)'
      const reveal = state.still ? 1 : Math.max(0,(earthArrival-coilArrival-.88)/.12)
      pin.style.opacity = String(z>0 ? reveal : 0)
    }
    for (let i=0;i<3;i++) state.pointer[i] = state.still ? 0 : state.pointer[i]+amount*(target[i]-state.pointer[i])
    for (let i=0;i<2;i++) state.cursor[i] = state.still ? 0 : state.cursor[i]+amount*(cursor[i]-state.cursor[i])
    for (let i=0;i<2;i++) state.tilt[i] = state.still ? 0 : state.tilt[i]+amount*(tilt[i]-state.tilt[i])
    const elapsed = (state.time-changeStart)/.95
    state.change = state.still || elapsed>=1 ? 0 : Math.sin(elapsed*Math.PI)
    for (let i=0;i<4;i++) {
      state.emphasis[i] += (Number(highlighted===i)-state.emphasis[i])*(state.still ? 1 : amount)
      state.activity[i] += (Number(activeTopic===i)-state.activity[i])*(state.still ? 1 : amount)
      const desired = Number(projects[i] === card.dataset.project)
      const diff = desired-state.project[i]
      state.project[i] += diff*(state.still || Math.abs(diff)<.001 ? 1 : 1-Math.exp(-dt*.0045))
    }
    render(state)
  }
  function setMotion(on: boolean) {
    if (!on) stages.pause()
    state.still = !on
    if (!on) state.time = Math.max(2.2,state.time)
    document.documentElement.dataset.motion = on ? 'on' : 'off'
    for (const toggle of toggles) {
      toggle.setAttribute('aria-pressed', String(on))
      required('.motion-label', toggle).textContent = on ? 'Motion on' : 'Motion off'
    }
    invalidate()
  }
  const observer = new ResizeObserver(invalidate)
  for (const element of [canvas, home, card, stage, showcase, selector, impact, results, ...figures,
    about, career, earth, helix, services, layers, ai, cortex, ...topics, factory, assembly,
    processCopy, steps, contact, signature]) observer.observe(element)
  topics.forEach((topic,index) => {
    topic.addEventListener('pointerenter', () => { activeTopic=index; request() })
    topic.addEventListener('pointerleave', () => { activeTopic=-1; request() })
  })
  offerings.forEach((element,index) => {
    const light = () => { highlighted=3-index; request() }
    const dim = () => { highlighted=-1; request() }
    element.addEventListener('pointerenter',light)
    element.addEventListener('pointerleave',dim)
    element.addEventListener('focusin',light)
    element.addEventListener('focusout',dim)
  })
  career.querySelectorAll('details').forEach((item,index) => {
    item.addEventListener('toggle', () => {
      if (item.open) selectedRole = index
      invalidate()
    })
  })
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close',invalidate)
  new MutationObserver(() => {
    changeStart = state.time
    invalidate()
  }).observe(card,{attributeFilter:['data-project']})
  window.addEventListener('scroll',invalidate,{passive:true})
  window.addEventListener('themechange', () => {
    state.darkMode = document.documentElement.dataset.theme === 'dark'
    invalidate()
  })
  window.addEventListener('pointermove', event => {
    if (!state.origin.length || event.pointerType!=='mouse' || state.still) return
    const [cx,cy,s] = state.origin
    const x = (event.clientX-cx)/s, y = (event.clientY-cy)/s
    target[0] = Math.max(-550,Math.min(550,x))
    target[1] = Math.max(-550,Math.min(550,y))
    target[2] = Math.abs(x)<590 && Math.abs(y)<590 && state.descent<.05 ? 1 : 0
    cursor[0] = Math.max(-.7,Math.min(.7,(event.clientX-state.panel[0])/state.panel[2]))
    cursor[1] = Math.max(-.7,Math.min(.7,(event.clientY-state.panel[1])/state.panel[3]))
    tilt[0] = 2*event.clientX/state.viewport[0]-1
    tilt[1] = 2*event.clientY/state.viewport[1]-1
  })
  document.documentElement.addEventListener('pointerleave', () => { target[2] = 0; cursor.fill(0); tilt.fill(0) })
  canvas.addEventListener('webglcontextlost', event => event.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => {
    if (!gl || !metrics) return
    render = gpuRenderer(gl, points, globe, mark, brain, metrics)
    invalidate()
  })
  for (const toggle of toggles) {
    toggle.hidden = !gl
    toggle.addEventListener('click', () => setMotion(state.still))
  }
  reduced.addEventListener('change', () => setMotion(!!gl && !reduced.matches))
  document.addEventListener('visibilitychange',invalidate)
  setMotion(!!gl && !reduced.matches)
}
