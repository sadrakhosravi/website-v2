import { canvas2d } from '../dom.ts'
import source from '../../../../static/monogram.svg?raw'

// Use the header artwork as a two-channel mask. Alpha defines the silhouette
// and the red channel separates the blue diamond from the initials.
export function makeMonogram(count: number, random: () => number) {
  // Workers have no DOMParser, and this is our own SVG, so its attributes are matched directly.
  const viewBox = /viewBox="([^"]+)"/.exec(source)?.[1]
  if (!viewBox) throw new Error('The SK monogram requires an SVG viewBox')
  const [left,top,w,h] = viewBox.split(/\s+/).map(Number)
  const scale = 600/w
  const width = Math.round(w*scale)+2
  const height = Math.round(h*scale)+2
  const ctx = canvas2d(width,height)
  if (!ctx) throw new Error('Unable to rasterize the monogram on a 2D canvas')
  ctx.setTransform(scale,0,0,scale,1-left*scale,1-top*scale)
  for (const [path] of source.matchAll(/<path\b[^>]*>/g)) {
    ctx.fillStyle = /\bid="node"/.test(path) ? 'white' : 'black'
    const d = /\bd="([^"]+)"/.exec(path)?.[1]
    if (d) ctx.fill(new Path2D(d))
  }
  const pixels = ctx.getImageData(0,0,width,height).data
  const edge: number[] = []
  const face: number[] = []
  const filled = (i: number) => pixels[i*4+3]>128
  for (let i=0; i<pixels.length/4; i++) {
    if (!filled(i)) continue
    face.push(i)
    if (!filled(i-1) || !filled(i+1) || !filled(i-width) || !filled(i+width)) edge.push(i)
  }
  const data = new Float32Array(count*4)
  for (let i=0; i<count; i++) {
    const portion = i/count
    const group = portion < .15 ? 0 : portion < .335 ? 1 : portion < .97 ? 2 : 3
    const pool = group===1 || group===3 ? edge : face
    const p = pool[Math.floor(random()*pool.length)]
    data[4*i] = (p%width+random()-width/2)*2/(width-2)
    data[4*i+1] = (Math.floor(p/width)+random()-height/2)*2/(width-2)
    data[4*i+2] = group===1 ? random() : 0
    data[4*i+3] = group + (pixels[p*4] ? 4 : 0)
  }
  return data
}

interface EndingLayout {
  layers: number[]
  signature: number[]
  viewport: number[]
  darkMode: boolean
}

export function drawStillEnding(ctx: CanvasRenderingContext2D, state: EndingLayout, mark: Float32Array) {
  const {layers,signature,viewport} = state
  const [cx,cy,r] = layers
  if (cy+r>0 && cy-r<viewport[1]) {
    ctx.save()
    ctx.translate(cx,cy)
    const colors = state.darkMode ? ['#2450ef','#287eff','#44b5ff','#97ebff'] : ['#1231bd','#284dff','#4a8aff','#80cfff']
    for (let i=0;i<4;i++) {
      const y = (1.5-i)*r*.4
      ctx.fillStyle = colors[i]
      for (let x=-76;x<=76;x++) {
        for (let v=-76;v<=76;v++) {
          const px = (x+v)*r/158, py = y+(x-v)*r/480
          ctx.globalAlpha = Math.max(Math.abs(x),Math.abs(v))>73 ? 1 : .72
          ctx.fillRect(px,py,r/80,r/80)
        }
      }
    }
    ctx.restore()
  }
  const [x,y,s] = signature
  if (y-s>viewport[1]) return
  for (let i=0;i<mark.length;i+=4) {
    const group = mark[i+3]%4
    if (!group) continue
    ctx.fillStyle = group===1 ? '#365aff' : group===3 ? '#fff' : mark[i+3]>=4 ? '#497aff' : '#88dbff'
    ctx.fillRect(x+(mark[i]-.03*mark[i+2])*s,y+(mark[i+1]+.04*mark[i+2])*s,s/105,s/105)
  }
}
