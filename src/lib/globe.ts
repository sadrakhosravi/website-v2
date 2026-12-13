import { isLand } from './land-mask.ts'

type Position = [x: number, y: number, z: number]

const radians = Math.PI/180
const van = surface(-123.12,49.28)
function surface(lon: number, lat: number): Position {
  const angle = (lon+98)*radians
  const radius = Math.cos(lat*radians)
  return [radius*Math.sin(angle),-Math.sin(lat*radians),radius*Math.cos(angle)]
}

// Equal-area sampling with a roughly constant dot pitch at every latitude.
// Reserve the last few points for satellites and their orbital paths.
export function makeGlobe(count: number) {
  const points = new Float32Array(count*4)
  const n = Math.floor(count*.93)
  const rows = Math.round(Math.sqrt(n*Math.PI/4))
  let i = 0
  for (let row=0;row<rows;row++) {
    const lat = 90-180*(row+.5)/rows
    const end = Math.round(n*(.5-.5*Math.cos((row+1)*Math.PI/rows)))
    const cols = end-i
    for (let col=0;col<cols;col++) {
      const lon = (col+.5*(row%2))/cols*360-180
      points.set([...surface(lon,lat),isLand(lon,lat)],i++*4)
    }
  }
  for (;i<count;i++) {
    const t = 2*(i-n)/(count-n)
    const a = t*2*Math.PI
    points.set([Math.cos(a),Math.sin(a),a,t<1 ? 2 : 3],i*4)
  }
  return points
}

// Project the city's coordinates with the same tilt and roll as the shader.
export function projectVancouver(turn: number): Position {
  const x = van[0]*Math.cos(turn)-van[2]*Math.sin(turn)
  const z = van[0]*Math.sin(turn)+van[2]*Math.cos(turn)
  const y = van[1]*Math.cos(.42)+z*Math.sin(.42)
  return [x*Math.cos(.16)+y*Math.sin(.16),y*Math.cos(.16)-x*Math.sin(.16),
    z*Math.cos(.42)-van[1]*Math.sin(.42)]
}

export function globeControls(earth: HTMLElement) {
  let angle = 0
  let drag: { x: number; angle: number; width: number } | null = null
  earth.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || document.documentElement.dataset.motion === 'off') return
    earth.setPointerCapture(e.pointerId)
    drag = {x:e.clientX,angle,width:earth.clientWidth}
  })
  earth.addEventListener('pointermove', e => {
    if (drag && earth.hasPointerCapture(e.pointerId)) angle = drag.angle-(e.clientX-drag.x)*3.4/drag.width
  })
  earth.addEventListener('lostpointercapture', () => { drag = null })
  return () => angle
}
