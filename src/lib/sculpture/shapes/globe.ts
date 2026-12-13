import { surface } from './globe-controls.ts'
import { isLand } from './land-mask.ts'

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
