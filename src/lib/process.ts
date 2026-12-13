import { required } from './dom.ts'
import { makeFactoryShape } from './factory.ts'

export interface FactoryShape {
  index: number
  from: Float32Array
  to: Float32Array
  blend: number
}

export function setupFactory(section: HTMLElement, count: number, invalidate: () => void) {
  const tabs = [...section.querySelectorAll<HTMLElement>('[role=tab]')]
  const panels = tabs.map(tab => required(`#${tab.getAttribute('aria-controls')}`))
  const play = required('.factory-play', section)
  const number = required('.factory-position span', section)
  const label = required('.factory-position b', section)
  let index = 0, timer: ReturnType<typeof setInterval> | undefined

  function pause() {
    clearInterval(timer)
    timer = undefined
    play.classList.remove('playing')
    required('span', play).textContent = 'Play all'
  }

  function select(next: number) {
    if (next === index) return
    tabs[index].setAttribute('aria-selected', 'false')
    tabs[index].tabIndex = -1
    panels[index].hidden = true
    index = next
    panels[index].hidden = false
    tabs[index].tabIndex = 0
    tabs[index].setAttribute('aria-selected', 'true')
    number.textContent = String(index + 1).padStart(2,'0') + ' / ' + String(tabs.length).padStart(2,'0')
    label.textContent = tabs[index].textContent
    invalidate()
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => { pause(); select(i) })
    tab.addEventListener('keydown', event => {
      const keys: Record<string, number> = {
        Home:0, End:tabs.length-1,
        ArrowLeft:(i+tabs.length-1)%tabs.length, ArrowRight:(i+1)%tabs.length,
      }
      if (!Object.hasOwn(keys, event.key)) return
      event.preventDefault()
      pause()
      select(keys[event.key])
      tabs[index].focus({preventScroll:true})
    })
  })
  play.addEventListener('click', () => {
    if (timer) return pause()
    play.classList.add('playing')
    required('span', play).textContent = 'Pause'
    select(0)
    timer = setInterval(() => {
      select(index+1)
      if (index===tabs.length-1) pause()
    }, 5600)
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause()
  }).observe(section)
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })

  // Keep only the start and end of the current morph. A new selection mid-flight
  // takes the interpolated positions as its starting point.
  const shape: FactoryShape = { index:-1, from:new Float32Array(), to:new Float32Array(), blend:1 }
  let started = 0
  function update(time: number, still: boolean) {
    if (shape.index !== index) {
      if (shape.blend < 1) {
        for (let i=0;i<shape.from.length;i++) {
          shape.from[i] += (shape.to[i]-shape.from[i])*shape.blend
        }
      } else shape.from = shape.to
      shape.to = makeFactoryShape(index,count)
      if (shape.index < 0) shape.from = shape.to
      shape.index = index
      started = time
    }
    const t = still || shape.from === shape.to ? 1 : Math.min(1,(time-started)/.94)
    shape.blend = t*t*(3-2*t)
    return shape
  }
  return {update, pause}
}

// The WebGL-free renderer reuses one still image per stage and theme.
export function stillFactory(art: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 960
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Unable to draw the factory on a 2D canvas')
  art.append(canvas)
  const light = ['#061163','#101cb1','#1d2bd9','#153bfa','#266bff','#229aff','#62d7ff']
  const dark = ['#142da2','#1a40ce','#2868ff','#44b5ff','#69d8ff','#97ebff','#f2fdff']
  let previous: Float32Array | undefined, colors: string[] | undefined
  return ({to}: FactoryShape, darkMode: boolean) => {
    const palette = darkMode ? dark : light
    if (previous === to && colors === palette) return
    previous = to
    colors = palette
    ctx.clearRect(0,0,960,960)
    const radius = 3.4*Math.sqrt(360000/to.length)
    for (let i=0;i<to.length;i+=4) {
      ctx.fillStyle = colors[Math.round(to[i+3]*6)]
      ctx.beginPath()
      ctx.arc(480+to[i]*480,480+to[i+1]*480,radius,0,2*Math.PI)
      ctx.fill()
    }
  }
}
