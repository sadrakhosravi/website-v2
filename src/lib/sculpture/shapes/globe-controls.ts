// Kept apart from globe.ts so the page does not load the land mask: the globe points are built in particles.worker.ts.
type Position = [x: number, y: number, z: number]

const radians = Math.PI/180
const van = surface(-123.12,49.28)
export function surface(lon: number, lat: number): Position {
  const angle = (lon+98)*radians
  const radius = Math.cos(lat*radians)
  return [radius*Math.sin(angle),-Math.sin(lat*radians),radius*Math.cos(angle)]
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
