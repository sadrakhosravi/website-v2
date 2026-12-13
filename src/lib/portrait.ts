import encoded from './portrait.b64?raw'

// The photo is not included. The sampled surface uses one byte per occupied
// cell (two material bits and six luminance bits), followed by a coarser
// disparity grid. Each scanline starts with a little-endian offset and length.
const width = 360
function readSurface() {
  const data = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
  const tone = new Uint8Array(width * width)
  let offset = 0
  for (let row=0; row<width; row++) {
    const x = data[offset] + data[offset+1]*256
    const length = data[offset+2] + data[offset+3]*256
    offset += 4
    tone.set(data.subarray(offset,offset+length),row*width+x)
    offset += length
  }
  return {tone, depth:data.subarray(offset)}
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))
function smooth(lo: number, hi: number, x: number) {
  const t = clamp((x-lo)/(hi-lo))
  return t*t*(3-2*t)
}

// A phone's depth map resolves the head, but smooths away the small features.
// Add local relief for the bridge of the glasses, nose, lips and chin.
function relief(x: number, y: number, depth: Uint8Array, material: number) {
  const u = x/9-.5, v = y/9-.5
  const i = Math.floor(u), j = Math.floor(v)
  let sum=0, weight=0
  for (let dy=-1;dy<=2;dy++) {
    for (let dx=-1;dx<=2;dx++) {
      const d = depth[i+dx+(j+dy)*120]
      if (!d) continue
      const w = (2-Math.abs(i+dx-u))*(2-Math.abs(j+dy-v))
      sum += d*w
      weight += w
    }
  }
  const base = weight ? sum/weight : 100
  const bulge = (cx: number, cy: number, w: number, h: number) => Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2))
  let z = (base-161)*1.05
  z += 84*bulge(524,486,46,58) + 25*bulge(515,400,35,115)
  z += 24*bulge(541,602,87,44) + 38*bulge(546,703,104,59)
  z -= 85*(1-smooth(334,405,x)+smooth(673,772,x))*smooth(160,425,y)*(1-smooth(590,748,y))
  if (material>=2) z += 19
  if (material===1) z += 30
  return z
}

export function makePortrait(count: number, random: () => number) {
  const {tone,depth} = readSurface()
  const out = new Float32Array(count*6)
  const jitter = () => random()+random()-1
  let n = 0
  function dot(x: number, y: number, z: number, ink: number, size: number, wind: number) {
    const i=n++*6
    out[i] = x-46
    out[i+1] = y
    out[i+2] = z
    out[i+3] = ink
    out[i+4] = size
    out[i+5] = wind
  }

  // Staggered samples keep fine features legible. Smaller dots let more
  // paper through on the sunlit side of the face.
  const pitch = 3.58*Math.sqrt(90000/count)
  for (let row=0;row*pitch<1020;row++) {
    for (let col=0;col*pitch<1076;col++) {
      const x = (col+.5*(row%2)+.42*jitter())*pitch
      const y = (row+.42*jitter())*pitch
      const sample = tone[Math.floor(x/3)+width*Math.floor(y/3)]
      if (!sample) continue
      const material = sample >> 6
      const light = ((sample & 63)-1)/62
      const dissolve = smooth(728,982,y+Math.abs(x-548)*.09)
      const outer = smooth(280,510,Math.abs(x-548))
      const fade = clamp(dissolve+.58*outer)
      if (random()<fade*.94) continue
      const z = relief(x,y,depth,material)
      const ink = clamp(.007+.61*light+.045*jitter())
      const size = (5.13-3.67*light)*(1+.17*jitter())*(material>=2 ? 1.14 : 1)
      const move = fade*random()
      // Negative values distinguish lens and frame from the free particles.
      dot(x+move*23*jitter(),y+move*21*jitter(),z+9*jitter(),ink,size,material>=2 ? 1-material : move)
    }
  }

  // Fill shadows in a second, unstructured pass.
  const surfaceCount = n
  while (n<count*.80) {
    const i = 6*Math.floor(random()*surfaceCount)
    const ink = out[i+3]
    if (random()<1.48*ink) continue
    const spread = out[i+5]<0 ? 1.55 : 2.75
    dot(out[i]+46+spread*jitter(),out[i+1]+spread*jitter(),out[i+2]+jitter()*12,
      clamp(ink+.04*jitter()),out[i+4]*(.55+random()*.49),out[i+5])
  }
  // A few bright points trace the actual lower rims and hinge pins.
  const highlights = [
    [350,439,354,459,361,474,372,482,391,488,414,490,435,487,451,482,469,473,481,460],
    [550,425,558,445,570,458,586,468,609,474,632,474,653,469,671,462,681,452,688,438],
    [329,394,337,392,344,392], [694,365,704,364,712,364],
  ]
  for (const edge of highlights) {
    const pin = edge.length===6
    for (let i=2; i<edge.length; i+=2) {
      const dx = edge[i]-edge[i-2], dy = edge[i+1]-edge[i-1]
      const steps = Math.ceil(Math.hypot(dx,dy)*(pin ? 1.6 : .71))
      for (let j=0; j<steps; j++) {
        const x = edge[i-2]+dx*j/steps+jitter()
        const y = edge[i-1]+dy*j/steps+jitter()*(pin ? 3 : 1.3)
        dot(x,y,relief(x,y,depth,2)+13,.74,(pin ? 3 : 1.15)+random()*1.7,-3)
      }
    }
  }

  // Scatter individual points from the contour, denser near the shoulders.
  while (n<count) {
    const i = 6*Math.floor(random()*surfaceCount)
    const x = out[i]-500, y = out[i+1]
    const side = Math.sign(x)
    const low = smooth(611,918,y)
    const rim = smooth(137,242,Math.abs(x)) + low + 1-smooth(70,144,y)
    if (random()>rim) continue
    const loose = random()**2
    const fly = .16+loose*.84
    const dx = side*loose*(38+random()*(123+96*low))
    const dy = loose*(jitter()*130-54*(1-low))
    const color = clamp(.11+.68*random()+.09*jitter())
    dot(546+x+dx,y+dy,out[i+2]-30+fly*110*jitter(),
      color,1.28+random()*2.63,fly)
  }
  return out
}
