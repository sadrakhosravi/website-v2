import type { FactoryShape } from './factory-stage.ts'
import { canvas2d } from './dom.ts'
import { darkPalette, lightPalette } from './gpu.ts'
import type { Render } from './index.ts'
import type { Clouds, Particles } from './particles.ts'
import { drawStillBrain, stillBrain } from './shapes/brain-still.ts'
import { stillEnding } from './shapes/monogram.ts'

export type Theme = 'light' | 'dark'
/** Still images of the point clouds: the brain, and the portrait and globe for the themes drawn so far. */
export type Stills = { brain: CanvasImageSource } & Partial<Record<Theme, CanvasImageSource[]>>

// `software` below keeps a canvas on the CPU: with only a software GPU, the browser draws on that far slower and stalls the page.

/** A worker can only send its canvases as bitmaps; the page draws its own directly. */
export const picture = ({canvas}: NonNullable<ReturnType<typeof canvas2d>>) =>
  'transferToImageBitmap' in canvas ? canvas.transferToImageBitmap() : canvas

/** The portrait and the globe. */
export function stillArt({points, globe}: Clouds, theme: Theme, software: boolean) {
  const darkMode = theme === 'dark'
  const palette = darkMode ? darkPalette : lightPalette
  const ink = canvas2d(1536, 1536, {willReadFrequently: software})
  if (!ink) throw Error('Unable to draw the portrait on a 2D canvas')
  ink.setTransform(1.2,0,0,1.2,168,168)
  for (let i=0; i<points.length; i+=6) {
    const material = points[i+5]
    const lens = material === -2
    const rim = material === -3
    const wind = Math.max(0,material)
    const tone = points[i+3]
    const lift = darkMode && material>=0 ? Math.min(1,Math.max(0,(tone-.13)*2.3))*(1-wind) : 0
    // Same shadow dimming as particles.vert, so the dark portrait matches with and without WebGL.
    const t = Math.min(1,Math.max(0,(tone-.06)/.44))
    const shade = darkMode && material>=0 ? .42+.58*t*t*(3-2*t) : 1
    const color = palette[Math.round(tone*8)]
    ink.fillStyle = rim ? '#91e9ff' : lens ? (points[i+1]>424 ? '#102ec2' : '#091566')
      : shade < 1 ? `rgb(${[1,3,5].map(j => parseInt(color.slice(j,j+2),16)*shade)})` : color
    if (darkMode && material===-1) {
      // Same frame ramp as particles.vert, so the glasses match with and without WebGL.
      const s = Math.min(1,Math.max(0,(tone-.13)/.31)), k = s*s*(3-2*s)
      ink.fillStyle = `rgb(${5+128*k},${14+208*k},${54+201*k})`
    }
    ink.globalAlpha = 1-wind*.5
    ink.beginPath()
    ink.arc(points[i],points[i+1],points[i+4]*(1+lift)*.5*Math.sqrt(540000/points.length),0,Math.PI*2)
    ink.fill()
  }
  const map = canvas2d(1024, 1024, {willReadFrequently: software})
  if (!map) throw Error('Unable to draw the globe on a 2D canvas')
  for (let i=0; i<globe.length; i+=4) {
    const [x,y,z,land] = globe.subarray(i,i+4)
    if (land>1 || z*Math.cos(.42)-y*Math.sin(.42)<0) continue
    const v = y*Math.cos(.42)+z*Math.sin(.42)
    map.fillStyle = darkMode ? (land ? '#69dfff' : '#2244a0') : (land ? '#163def' : '#adc3ff')
    map.beginPath()
    map.arc(512+500*(x*Math.cos(.16)+v*Math.sin(.16)),512+500*(v*Math.cos(.16)-x*Math.sin(.16)),
      (land ? 3.8 : 2.6)*Math.sqrt(360000/globe.length),0,Math.PI*2)
    map.fill()
  }
  return [picture(ink), picture(map)]
}

// The still artwork for browsers without WebGL, normally drawn in the worker already.
export function fallback(canvas: HTMLCanvasElement, particles: Particles, software: boolean): Render {
  const ctx = canvas.getContext('2d', {willReadFrequently: software})
  if (!ctx) throw Error('Unable to draw the sculpture on a 2D canvas')
  const stills = particles.stills ??= {brain: picture(stillBrain(particles.brain, software))}
  const drawEnding = stillEnding(particles.mark, software)
  return state => {
    const theme = state.darkMode ? 'dark' : 'light'
    const [poster, world] = stills[theme] ??= stillArt(particles, theme, software)
    const {origin,viewport,atlas,coil} = state
    const [width,height,dpr] = viewport
    const [x,y,scale] = origin
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(poster,x-640*scale,y-640*scale,1280*scale,1280*scale)
    const r = atlas[2]*1.024
    ctx.drawImage(world,atlas[0]-r,atlas[1]-r,r*2,r*2)
    drawStillBrain(ctx,stills.brain,state)
    drawEnding(ctx,state)
    if (coil[1]-coil[2]*1.4 > height || coil[1]+coil[2]*1.4 < 0) return
    ctx.translate(coil[0],coil[1])
    ctx.rotate(.44)
    ctx.fillStyle = '#fff'
    for (let row=0; row<135; row++) {
      const angle = row/15+coil[3]
      for (let i=-40; i<=40; i++) {
        const radius = (.33+Math.abs(i)*.01)*Math.sign(i)
        ctx.globalAlpha = .58+.48*radius*Math.sin(angle)
        ctx.fillRect(coil[2]*radius*Math.cos(angle),coil[2]*(row/67-1+radius*.15*Math.sin(angle)),1.8,1.8)
      }
    }
    ctx.globalAlpha = 1
  }
}

// The WebGL-free renderer reuses one still image per stage and theme.
export function stillFactory(art: HTMLElement, software: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 960
  const ctx = canvas.getContext('2d', {willReadFrequently: software})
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
