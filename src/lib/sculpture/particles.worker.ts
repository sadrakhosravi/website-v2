import { makeParticles, type Clouds } from './particles.ts'
import { picture, stillArt, type Theme } from './still.ts'
import { stillBrain } from './shapes/brain-still.ts'

// Software WebGL (no usable GPU) stalls the page on every call, and merely asking for a context takes about a second there,
// so it is asked for here. False also where a worker has no WebGL to ask: then the page tries for itself.
function softwareWebGL() {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2')
  if (!gl) return false
  const name = gl.getParameter(gl.RENDERER)
  // Chrome and Safari mask the name; Firefox gives it here and warns about the extension.
  const info = name === 'WebKit WebGL' && gl.getExtension('WEBGL_debug_renderer_info')
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : name)
}

let software: boolean
let clouds: Clouds

// First the particle count, answered with whether WebGL is only software here. Then the theme to draw still artwork for,
// or null where the page has WebGL, answered with the particles.
onmessage = ({data}: MessageEvent<number | Theme | null>) => {
  if (typeof data === 'number') {
    software = softwareWebGL()
    postMessage(software)
    clouds = makeParticles(data)
  } else if (data === null) {
    postMessage(clouds, {transfer: Object.values(clouds).map(cloud => cloud.buffer)})
  } else {
    // The theme on screen goes first. The other one follows, ready for the toggle.
    const art = stillArt(clouds, data, software)
    const brain = picture(stillBrain(clouds.brain, software))
    postMessage({...clouds, stills: {[data]: art, brain}}, {transfer: [...art, brain] as ImageBitmap[]})
    const other = data === 'dark' ? 'light' : 'dark'
    const next = stillArt(clouds, other, software)
    postMessage({[other]: next}, {transfer: next as ImageBitmap[]})
  }
}
