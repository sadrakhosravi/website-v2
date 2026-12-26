import type { FactoryShape } from './factory-stage.ts'
import type { Render, State } from './index.ts'
import type { Particles } from './particles.ts'
import engineeringSource from './shaders/engineering.glsl?raw'
import endingSource from './shaders/ending.glsl?raw'
import brainSource from './shaders/brain.glsl?raw'
import liquidSource from './shaders/liquid.frag?raw'
import vertexSource from './shaders/particles.vert?raw'
import journeySource from './shaders/journey.glsl?raw'

type Uniforms = Record<string, WebGLUniformLocation | null>
interface Program {
  program: WebGLProgram
  uniforms: Uniforms
}

export const lightPalette = ['#050f48','#081a94','#1330dc','#223fff','#1264ff','#109eff','#38d5ff','#5d60fe','#7732ff']
export const darkPalette = ['#142da2','#2450ef','#287eff','#44b5ff','#97ebff','#d1faff','#f2fdff','#b7caff','#857bff']

const fragmentSource = `#version 300 es
  precision mediump float;
  in vec4 ink;
  out vec4 color;
  void main() {
    float radius = length(gl_PointCoord - .5);
    float a = ink.a * (1.-smoothstep(.5 - min(.5, fwidth(radius)), .5, radius));
    color = vec4(ink.rgb*a, a);
  }`

// Reading any status waits for the driver, which can take most of a second, so nothing is read until it reports it is done.
async function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Promise<Program> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const program = gl.createProgram()
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)
    if (!shader) throw Error('Unable to create a WebGL shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    return shader
  })
  gl.linkProgram(program)
  // Null, not false, once the context is lost.
  while (parallel && gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === false) await new Promise(done => setTimeout(done, 10))
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error([gl.getProgramInfoLog(program), ...shaders.map(shader => gl.getShaderInfoLog(shader))].join('\n'))
  }
  for (const shader of shaders) gl.deleteShader(shader)
  const uniforms: Uniforms = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) throw Error('Unable to read a WebGL uniform')
    const name = info.name.replace('[0]', '')
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

// A full-screen triangle shares the particle canvas and its coordinate system.
const surfaceVertex = `#version 300 es
  void main() {
    vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(uv*2.-1.,0.,1.);
  }`

/** Compiles the shaders while the particles are still being generated, and resolves once it can draw. */
export async function gpuRenderer(gl: WebGL2RenderingContext, clouds: Promise<Particles>): Promise<Render> {
  const chapters = [endingSource,brainSource,engineeringSource,journeySource].join('\n')
  const [particles, surface, {points, globe, mark, brain, metrics}] = await Promise.all([
    createProgram(gl, vertexSource.replace('// @journey',chapters), fragmentSource),
    createProgram(gl, surfaceVertex, liquidSource),
    clouds,
  ])
  // Starting on a lost context would cover the page in white.
  if (gl.isContextLost()) throw Error('The WebGL context was lost during start-up')
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  let currentPalette: string[] | undefined
  for (const [base, data] of [[0,points],[4,brain]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (let i=0; i<2; i++) {
      gl.enableVertexAttribArray(base+i)
      gl.vertexAttribPointer(base+i,3,gl.FLOAT,false,24,i*12)
    }
  }
  for (const [index, data] of [[2,globe],[3,mark],[6,metrics]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,4,gl.FLOAT,false,0,0)
  }
  const shapeBuffers = [gl.createBuffer(),gl.createBuffer()]
  let lastShape: Float32Array | undefined
  function uploadShape(shape: FactoryShape | undefined) {
    if (!shape || shape.to === lastShape) return
    lastShape = shape.to
    shapeBuffers.forEach((buffer,i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
      gl.bufferData(gl.ARRAY_BUFFER,i ? shape.to : shape.from,gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(7+i)
      gl.vertexAttribPointer(7+i,4,gl.FLOAT,false,0,0)
    })
  }
  function bind({program, uniforms}: Program, state: State) {
    gl.useProgram(program)
    gl.uniform1f(uniforms.time, state.time)
    gl.uniform1f(uniforms.descent, state.descent)
    gl.uniform1f(uniforms.waterline, state.waterline)
    gl.uniform1f(uniforms.change, state.change)
    gl.uniform4fv(uniforms.viewport, state.viewport)
    gl.uniform4fv(uniforms.panel, state.panel)
    gl.uniform4fv(uniforms.project, state.project)
    gl.uniform2fv(uniforms.impactStage,state.impactStage)
    return uniforms
  }

  return state => {
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const [descent, ebb] = state.surface
    if (descent > 0 && state.impactStage[0] > 0) {
      const u = bind(surface, state)
      gl.uniform2fv(u.cursor,state.cursor)
      gl.uniform1i(u.darkMode, Number(state.darkMode))
      gl.uniform1f(u.descent, state.still ? 1 : descent)
      gl.uniform2f(u.impactStage, state.impactStage[0], ebb)
      // Only rows between the highest crest and the lowest ebb (liquid.frag) can show; the shader would pay for the rest before discarding it.
      const [, height, dpr] = state.viewport
      const bottom = Math.max(0, Math.floor((height-state.impactStage[0]-Math.min(37,height*.032))*dpr)-2)
      const top = Math.min(gl.canvas.height, Math.ceil((height-state.waterline+Math.min(120,height*.14))*dpr)+2)
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(0, bottom, gl.canvas.width, Math.max(0, top-bottom))
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.disable(gl.SCISSOR_TEST)
    }
    const u = bind(particles, state)
    const palette = state.darkMode ? darkPalette : lightPalette
    if (palette !== currentPalette) {
      currentPalette = palette
      gl.uniform1i(u.darkMode, Number(state.darkMode))
      gl.uniform3fv(u.palette, palette.flatMap(col => (col.slice(1).match(/../g) ?? []).map(h => parseInt(h,16)/255)))
    }
    uploadShape(state.shape)
    gl.uniform4fv(u.journey,state.journey)
    gl.uniform3fv(u.metrics,state.metrics)
    gl.uniform1f(u.impactHeight,state.impactHeight)
    gl.uniform2fv(u.factoryStage,state.factoryStage)
    gl.uniform4fv(u.machine,state.machine)
    gl.uniform1f(u.motion,state.still ? 0 : 1)
    gl.uniform3fv(u.pointer,state.pointer)
    gl.uniform3fv(u.origin,state.origin)
    gl.uniform4fv(u.actions,state.actions)
    gl.uniform4fv(u.atlas,state.atlas)
    gl.uniform4fv(u.coil,state.coil)
    gl.uniform2fv(u.selectorBand,state.selectorBand)
    gl.uniform4fv(u.copyBounds,state.copyBounds)
    gl.uniform4fv(u.finale,state.finale)
    gl.uniform3fv(u.layers,state.layers)
    gl.uniform2fv(u.aiStage,state.aiStage)
    gl.uniform3fv(u.cortex,state.cortex)
    gl.uniform2fv(u.ports,state.ports)
    gl.uniform4fv(u.activity,state.activity)
    gl.uniform3fv(u.signature,state.signature)
    gl.uniform4fv(u.emphasis,state.emphasis)
    gl.uniform2fv(u.tilt,state.tilt)
    // With motion disabled each artwork stays attached to its own section.
    if (state.still) {
      const [about,career] = state.journey
      const [services,contact] = state.finale
      const [ai] = state.aiStage
      const [impact] = state.impactStage
      const [factory] = state.factoryStage
      const tops = [-Infinity,state.waterline,impact,about,career,services,ai,factory,contact,Infinity]
      for (let i=0; i<tops.length-1; i++) {
        if (tops[i] >= state.viewport[1] || tops[i+1] <= 0) continue
        gl.uniform1f(u.descent,Number(i>0))
        gl.uniform2f(u.impactStage,impact,Number(i>=2))
        gl.uniform4f(u.journey,about,career,Number(i>=3),Number(i>=4))
        gl.uniform4f(u.finale,services,contact,Number(i>=5),Number(i>=8))
        gl.uniform2f(u.aiStage,ai,Number(i>=6))
        gl.uniform2f(u.factoryStage,factory,Number(i>=7))
        gl.drawArrays(gl.POINTS,0,points.length/6)
      }
      return
    }
    gl.drawArrays(gl.POINTS,0,points.length/6)
  }
}
