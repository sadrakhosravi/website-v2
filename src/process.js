import { makeFactoryShape } from './factory.js'

export function setupFactory(section, count, invalidate) {
  const tabs = [...section.querySelectorAll('[role=tab]')]
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  const play = section.querySelector('.factory-play')
  const number = section.querySelector('.factory-position span')
  const label = section.querySelector('.factory-position b')
  let index = 0, timer

  function pause() {
    clearInterval(timer)
    timer = undefined
    play.classList.remove('playing')
    play.querySelector('span').textContent = 'Play all'
  }

  function select(next) {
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
      const keys = {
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
    play.querySelector('span').textContent = 'Pause'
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
  const shape = { index:-1, from:null, to:null, blend:1 }
  let started = 0
  function update(time, still) {
    if (shape.index !== index) {
      if (shape.blend < 1) {
        for (let i=0;i<shape.from.length;i++) {
          shape.from[i] += (shape.to[i]-shape.from[i])*shape.blend
        }
      } else shape.from = shape.to
      shape.to = makeFactoryShape(index,count)
      shape.from ??= shape.to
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
export function stillFactory(art) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 960
  const ctx = canvas.getContext('2d')
  art.append(canvas)
  const light = ['#061163','#101cb1','#1d2bd9','#153bfa','#266bff','#229aff','#62d7ff']
  const dark = ['#142da2','#1a40ce','#2868ff','#44b5ff','#69d8ff','#97ebff','#f2fdff']
  let previous, colors
  return ({to}, darkMode) => {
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
