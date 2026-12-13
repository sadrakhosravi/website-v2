import './work.css'

const projects = {
  spectrumx: {
    caption: 'I built SpectrumX so researchers can record and compare live signals from multiple biosensors at once.',
    stack: ['TypeScript', 'Rust', 'C'],
    src: '/projects/spectrumx.png',
    alt: 'SpectrumX showing synchronized sensor traces across multiple channels',
    detail: 'SpectrumX collects signals from several devices in parallel. I worked with the University of Cambridge to stream that data into ICM+ in real time over TCP.',
  },
  vitapulse: {
    caption: 'I built a smartwatch app that uses on-device machine learning to detect signs of cardiac arrest.',
    stack: ['Kotlin', 'Java'],
    src: '/projects/vitapulse.png',
    phones: true,
    alt: 'VitaPulse activity history, live heart rate and emergency alert screens',
    detail: 'The watch reads an optical pulse signal and runs a machine learning model locally. The companion app displays the live readings and a countdown before an emergency alert.',
  },
  spiralflow: {
    caption: 'I built a planning tool that lets surgeons adjust a 3D model and see the matching 2D pattern in real time.',
    stack: ['TypeScript', 'C++'],
    src: '/projects/spiralflow.jpg',
    alt: 'SpiralFlow 3D model with controls for radius, height and cut angle',
    detail: 'SpiralFlow models tissue for pharyngeal reconstruction. A change to the radius, height or cut angle updates the 3D geometry and the printable pattern.',
  },
  tempbid: {
    caption: 'I led development of a marketplace where dental professionals find shifts and connect with clinics.',
    stack: ['TypeScript', 'NestJS', 'WebSocket'],
    src: '/projects/tempbid.png',
    phones: true,
    alt: 'Tempbid shift filters, a dental hygienist opportunity and the clinic profile',
    detail: 'Dental professionals can filter shifts by pay and distance, review a clinic’s profile and send a bid. I built the backend for live updates between applicants and clinics.',
  },
}

const art = document.querySelector('.project-art')
const layer = art.querySelector('.device-layer')
const computer = art.querySelector('.computer')
const phones = art.querySelector('.phones')
const info = document.querySelector('.project-info')
const list = document.querySelector('.project-list')
const items = [...list.querySelectorAll('button')]
const viewer = document.querySelector('.viewer')
const screenshot = viewer.querySelector('img')
const motionOn = () => document.documentElement.dataset.motion !== 'off'
let current = items[0]

for (const project of Object.values(projects)) {
  const image = new Image()
  image.src = project.src
}

// The old and new devices share a moving, curved edge during a project change.
function waveCut(incoming) {
  const frames = []
  for (let frame = 0; frame <= 24; frame++) {
    const edge = []
    const t = frame / 24
    const anchor = incoming ? -30 : 130
    for (let i = 0; i <= 32; i++) {
      const x = i / 32 * 1.6 - .3
      const y = -28 + 156*t + 13*Math.sin(x*5 + t*7) + 6*Math.cos(x*8 - t*5)
      edge.push(x*100+'% '+y+'%')
    }
    frames.push({ clipPath: 'polygon(-30% '+anchor+'%,130% '+anchor+'%,'+edge.reverse().join(',')+')' })
  }
  return frames
}
const reveal = waveCut(true)
const cover = waveCut(false)
const timing = {duration: 830, easing:'cubic-bezier(.37,.08,.14,1)'}

function select(item) {
  if (current === item) return
  const animate = motionOn() && !viewer.open
  art.querySelector('.outgoing')?.remove()
  for (const animation of layer.getAnimations()) animation.cancel()
  if (animate) {
    const previous = layer.cloneNode(true)
    previous.classList.add('outgoing')
    art.append(previous)
    previous.animate(cover, timing).onfinish = () => previous.remove()
    layer.animate(reveal, timing)
    info.firstElementChild.animate([
      {opacity:0, transform:'translateY(18px)', filter:'blur(9px)'},
      {opacity:1, transform:'none', filter:'blur(0)'}
    ], {duration:560, easing:'cubic-bezier(.16,.7,.25,1)'})
  }

  current.setAttribute('aria-pressed','false')
  current = item
  current.setAttribute('aria-pressed','true')
  list.style.setProperty('--active', items.indexOf(item)*100 + '%')
  const id = item.dataset.project
  const project = projects[id]
  const name = item.textContent.trim()
  info.querySelector('h3').textContent = name
  info.querySelector('p').textContent = project.caption
  info.querySelector('ul').replaceChildren(...project.stack.map(tech => {
    const li = document.createElement('li')
    li.textContent = tech
    return li
  }))
  art.dataset.project = id
  art.setAttribute('aria-label', 'View ' + name + ' project')
  const image = project.phones ? phones : computer.querySelector('img')
  image.src = project.src
  computer.hidden = !!project.phones
  phones.hidden = !project.phones
}

let previewing = current
let fromServices = false
function showViewer(item, example = false) {
  previewing = item
  fromServices = example
  const project = projects[item.dataset.project]
  viewer.querySelector('h3').textContent = item.textContent.trim()
  screenshot.src = project.src
  screenshot.alt = project.alt
  viewer.querySelector('p').textContent = project.detail
  if (!viewer.open) viewer.showModal()
}
function adjacent(direction, item = current) {
  return items[(items.indexOf(item) + direction + items.length) % items.length]
}
for (const item of items) item.addEventListener('click', () => select(item))
list.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.preventDefault()
  select(adjacent(event.key === 'ArrowLeft' ? -1 : 1))
  current.focus({preventScroll:true})
})
info.querySelector('.view-project').addEventListener('click', () => showViewer(current))
art.addEventListener('click', () => showViewer(current))
for (const button of document.querySelectorAll('[data-example]')) {
  const project = items.find(item => item.dataset.project === button.dataset.example)
  button.addEventListener('click', () => showViewer(project, true))
}
viewer.querySelector('.dismiss').addEventListener('click', () => viewer.close())
viewer.querySelector('.next-project').addEventListener('click', () => {
  const next = adjacent(1, previewing)
  if (!fromServices) select(next)
  showViewer(next, fromServices)
})
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return
  const rect = viewer.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) viewer.close()
})

let touch
art.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') touch = event.clientX
})
art.addEventListener('pointercancel', () => { touch = undefined })
art.addEventListener('pointerup', event => {
  const dx = event.clientX - touch
  touch = undefined
  if (Math.abs(dx) < 42 || !Number.isFinite(dx)) return
  select(adjacent(dx > 0 ? -1 : 1))
  // A completed swipe can still synthesize a click.
  const preventClick = e => e.stopImmediatePropagation()
  art.addEventListener('click', preventClick, {capture:true, once:true})
  setTimeout(() => art.removeEventListener('click', preventClick, true), 300)
})
art.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !motionOn()) return
  const rect = art.getBoundingClientRect()
  const x = (event.clientX - rect.left)/rect.width - .5
  const y = (event.clientY - rect.top)/rect.height - .5
  art.style.setProperty('--turn', x*13 + 'deg')
  art.style.setProperty('--lift', -y*8 + 'deg')
})
art.addEventListener('pointerleave', () => {
  art.style.removeProperty('--turn')
  art.style.removeProperty('--lift')
})
