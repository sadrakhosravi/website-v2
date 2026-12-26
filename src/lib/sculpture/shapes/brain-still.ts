import { canvas2d } from '../dom.ts'
import { aiNodes } from './brain-nodes.ts'

interface BrainLayout {
  cortex: number[]
  ports: Float32Array
  viewport: number[]
}

// Rasterize the static particles once. Only the connectors depend on text wrapping.
export function stillBrain(brain: Float32Array, software: boolean) {
  const ink = canvas2d(1536, 1536, {willReadFrequently: software})
  if (!ink) throw new Error('Unable to draw the brain on a 2D canvas')
  ink.setTransform(1.2,0,0,1.2,168,168)
  const colors = ['#0c1768','#163bbc','#2469f9','#268fff','#42cbff','#92eeff','#defaff']
  const radius = .5*Math.sqrt(540000/brain.length)
  for (let i=0; i<brain.length; i+=6) {
    const tone = brain[i+3], kind = brain[i+5]
    if (kind<=-2) continue
    ink.fillStyle = kind===-.5 ? '#8fefff' : kind===-1 && tone>.5 ? '#fff' : colors[Math.round(tone*6)]
    ink.globalAlpha = kind===-.5 ? .54 : 1-.76*Math.max(0,kind)
    ink.beginPath()
    ink.arc(brain[i],brain[i+1],brain[i+4]*radius,0,2*Math.PI)
    ink.fill()
  }
  return ink
}

export function drawStillBrain(ctx: CanvasRenderingContext2D, image: CanvasImageSource, {cortex,ports,viewport}: BrainLayout) {
  const [cx,cy,width] = cortex
  const extent = width*.64
  const linked = ports[0]>cx+width*.5
  if (cy-extent>viewport[1] && (!linked || ports[1]>viewport[1])) return
  if (cy+extent<0 && (!linked || ports[ports.length-1]<0)) return
  ctx.save()
  ctx.drawImage(image,cx-extent,cy-extent,extent*2,extent*2)
  if (linked) {
    ctx.strokeStyle = '#98ecffd9'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    aiNodes.forEach(([x,y],i) => {
      const startX = cx+(x-500)*width/1000, startY = cy+(y-500)*width/1000
      const endX = ports[i*2], endY = ports[i*2+1]
      const mid = (startX+endX)/2
      ctx.moveTo(startX,startY)
      ctx.bezierCurveTo(mid,startY,mid,endY,endX,endY)
    })
    ctx.stroke()
  }
  ctx.restore()
}
