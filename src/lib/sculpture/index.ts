import { required } from './dom.ts'
import { factoryMorph } from './factory-stage.ts'
import type { FactoryShape } from './factory-stage.ts'
import { gpuRenderer } from './gpu.ts'
import type { Particles } from './particles.ts'
import { fallback, stillFactory, type Stills, type Theme } from './still.ts'
import { globeControls, projectVancouver } from './shapes/globe-controls.ts'
import workerUrl from './particles.worker.ts?worker&url'

export { workerUrl }

export interface State {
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
  surface: number[]
  shape?: FactoryShape
}
export type Render = (state: State) => void

interface SculptureOptions {
  /** The selected software factory stage; call invalidate() when it changes. */
  factoryIndex: () => number
  /** Called without usable WebGL 2, where still 2D artwork is drawn instead. */
  onStill: () => void
}

export interface Sculpture {
  setMotion(on: boolean): void
  setDarkMode(dark: boolean): void
  invalidate(): void
}

const contextAttributes: WebGLContextAttributes = {antialias:false, depth:false, alpha:true}

/** Starts the engine once the point clouds are generated. */
export async function mountSculpture(canvas: HTMLCanvasElement, options: SculptureOptions): Promise<Sculpture> {
  const count = matchMedia('(max-width: 680px)').matches ? 53000 : 90000
  const generator = generate(count)
  const software = await generator.software
  const gl = software ? null : canvas.getContext('webgl2', contextAttributes)
  if (!gl) options.onStill()
  const particles = generator.finish(gl ? null : document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  const render = gl ? await gpuRenderer(gl, particles) : fallback(canvas, await particles, software)
  return startSculpture(canvas, options, count, particles, gl, render, software)
}

// Generation is most of the start-up work. Without module workers, or OffscreenCanvas and Path2D in them, it runs here.
// finish() takes the theme to draw still artwork for, or null with WebGL (see particles.worker.ts).
function generate(count: number): {software: Promise<boolean>, finish: (still: Theme | null) => Promise<Particles>} {
  const here = (): Promise<Particles> => import('./particles.ts').then(({makeParticles}) => makeParticles(count))
  if (typeof OffscreenCanvas === 'undefined') return {software: Promise.resolve(false), finish: here}
  const worker = new Worker(workerUrl, {type:'module'})
  const reply = <T>() => new Promise<T>((resolve, reject) => {
    worker.onmessage = ({data}: MessageEvent<T>) => resolve(data)
    worker.onerror = event => {
      event.preventDefault()
      reject(event)
    }
  })
  worker.postMessage(count)
  const software = reply<boolean>()
  return {
    software: software.catch(() => false),
    finish: still => software.then(() => {
      worker.postMessage(still)
      return reply<Particles>()
    }).then(particles => {
      const {stills} = particles
      if (!stills) worker.terminate()
      // The other theme's artwork follows.
      else worker.onmessage = ({data}: MessageEvent<Partial<Stills>>) => {
        worker.terminate()
        Object.assign(stills, data)
      }
      return particles
    }).catch(() => {
      worker.terminate()
      return here()
    }),
  }
}

function startSculpture(canvas: HTMLCanvasElement, {factoryIndex}: SculptureOptions, count: number,
  particles: Promise<Particles>, gl: WebGL2RenderingContext | null, render: Render, software: boolean): Sculpture {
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
    [processCopy], [steps], [required('.cases .work-list')],
    [required('.hello', contact)],
  ]
  const earth = required('.earth', about)
  const pin = required('.beacon', earth)
  const helix = required('.helix', career)
  const roles = career.querySelectorAll('details')
  const globeAngle = globeControls(earth)
  const card = required('.project-art', showcase)
  const selector = required('.project-list', showcase)
  const controls = required('.controls', stage)
  const actions = required('.actions', stage)
  const projects = Array.from(showcase.querySelectorAll<HTMLElement>('.project-list button'), item => item.dataset.project)
  // --spin is written on the heading spark that reads it: on the section it would restyle the whole section each frame.
  const [impactSpark, factorySpark, aiSpark, servicesSpark, contactSpark, aboutSpark, careerSpark, workSpark] =
    [impact, factory, ai, services, contact, about, career, showcase].map(section => required<SVGElement>('.spark', section))
  const morph = factoryMorph(count,factoryIndex)
  const drawStaticShape = gl ? null : stillFactory(assembly, software)
  impact.classList.toggle('has-particles',!!gl)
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
    signature:[], selectorBand:[], atlas:[], coil:[], impactStage:[], journey:[], finale:[], aiStage:[], factoryStage:[], surface:[],
  }
  let frame = 0, last = 0, dirty = true, changeStart = -1
  // Scroll sets how far each chapter's morph should be, but a section snap covers that in a fraction of a second.
  // The particles follow through two equal lags (critically damped: eased in and out, no overshoot); positions stay exact.
  let goal: number[] = [], settling = false
  const follow = new Float64Array(8), eased = new Float64Array(8)
  // A role can be opened before the engine starts.
  let turn = 0, role = 0, selectedRole = Math.max(0, Array.from(roles).findIndex(item => item.open))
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
    // Against one section (the 100svh stage), not the canvas: the canvas is 100lvh so a mobile toolbar never resizes it,
    // and measuring from its taller bottom would leave the next chapter part-way in at every snap.
    const screen = hero.height
    const arrival = (top: number, art: DOMRect) => {
      const distance = Math.min(screen,art.bottom-top+screen*.04)
      return Math.min(1,Math.max(0,(screen-top)/distance))
    }
    state.impactStage = [counts.top,arrival(counts.top,results.getBoundingClientRect())]
    state.journey = [aboutTop,careerTop,arrival(aboutTop,planet),arrival(careerTop,spiral)]
    state.finale = [servicesTop,contactTop,arrival(servicesTop,stack),arrival(contactTop,logo)]
    state.aiStage = [aiTop,arrival(aiTop,brainBox)]
    state.factoryStage = [factoryTop,arrival(factoryTop,object)]
    // The liquid's edges, like the edge strips below, follow the page itself; draw() eases only the particles.
    state.surface = [state.descent,state.impactStage[1]]
    // The clip of an edge strip (style.css): the part beyond the wave, or nothing while the edge is at rest.
    function wave(entry: number, bottom = false) {
      if (state.still || entry<=0 || entry>=1) return 'inset(50%)'
      const amplitude = Math.sin(entry*Math.PI)*Math.min(height*.037,37)
      return 'polygon('+Array.from({length:41},(_,i) => {
        const y = amplitude*(.5+.36*Math.sin(i*.19+entry*5)+.14*Math.cos(i*.32-entry*3))
        return bottom ? (100-i*2.5)+'% calc(100% - '+y.toFixed(2)+'px)' : i*2.5+'% '+y.toFixed(2)+'px'
      }).join(',')+(bottom ? ',0 100%,100% 100%)' : ',100% 0,0 0)')
    }
    career.style.setProperty('--edge-top',wave(state.journey[3]))
    career.style.setProperty('--edge-bottom',wave(state.finale[2],true))
    impact.style.setProperty('--edge-bottom',wave(state.journey[2],true))
    impactSpark.style.setProperty('--spin',(state.still ? 0 : 180*state.impactStage[1])+'deg')
    ai.style.setProperty('--edge-top',wave(state.aiStage[1]))
    ai.style.setProperty('--edge-bottom',wave(state.factoryStage[1],true))
    factorySpark.style.setProperty('--spin',(state.still ? 0 : 135*state.factoryStage[1])+'deg')
    aiSpark.style.setProperty('--spin',(state.still ? 0 : 180*state.aiStage[1])+'deg')
    contact.style.setProperty('--edge-top',wave(state.finale[3]))
    servicesSpark.style.setProperty('--spin',(state.still ? 0 : 135*state.finale[2])+'deg')
    contactSpark.style.setProperty('--spin',(state.still ? 0 : 180*state.finale[3])+'deg')
    aboutSpark.style.setProperty('--spin', (state.still ? 0 : 135*state.journey[2])+'deg')
    careerSpark.style.setProperty('--spin', (state.still ? 0 : 180*state.journey[3])+'deg')
    const lift = state.still ? 0 : (1-state.descent)**2
    card.style.setProperty('--rise', lift*38+'%')
    card.style.setProperty('--tilt', lift*17+'deg')
    workSpark.style.setProperty('--spin', lift*160+'deg')
    const opacity = state.still ? 1 : Math.max(0,Math.min(1,1.32-state.descent*10))
    controls.style.opacity = String(opacity)
    controls.style.visibility = opacity ? '' : 'hidden'
    dirty = false
  }
  function draw(ms: number) {
    frame = 0
    if (!state.still) request()
    if (!state.still && !dirty && !settling && state.descent === 1 && ms-last < 30) return
    const dt = last ? Math.min(80,ms-last) : 0
    last = ms
    if (dirty) {
      measure()
      goal = [state.descent,state.impactStage[1],state.journey[2],state.journey[3],state.finale[2],state.finale[3],state.aiStage[1],state.factoryStage[1]]
    }
    const lag = state.still || !dt ? 1 : 1-Math.exp(-dt/200)
    settling = false
    for (let i=0;i<8;i++) {
      follow[i] += (goal[i]-follow[i])*lag
      eased[i] += (follow[i]-eased[i])*lag
      // Snap the tail so finished chapters read exactly 0 or 1, which the shaders use to skip them.
      if (Math.abs(goal[i]-eased[i]) < .004 && Math.abs(goal[i]-follow[i]) < .004) follow[i] = eased[i] = goal[i]
      else settling = true
    }
    ;[state.descent,state.impactStage[1],state.journey[2],state.journey[3],state.finale[2],state.finale[3],state.aiStage[1],state.factoryStage[1]] = eased
    if (!state.still) state.time += dt/1000
    if (state.factoryStage[0] < state.viewport[1]*1.25 && state.finale[1] > 0) {
      state.shape = morph(state.time,state.still)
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
    state.still = !on
    if (!on) state.time = Math.max(2.2,state.time)
    invalidate()
  }
  function setDarkMode(dark: boolean) {
    state.darkMode = dark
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
  roles.forEach((item,index) => {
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
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    // The old programs mean nothing to the restored context, and new ones take a moment.
    render = () => {}
  })
  canvas.addEventListener('webglcontextrestored', async () => {
    if (!gl) return
    render = await gpuRenderer(gl, particles)
    invalidate()
  })
  document.addEventListener('visibilitychange',invalidate)
  return {setMotion, setDarkMode, invalidate}
}
