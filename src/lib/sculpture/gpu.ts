import type { FactoryShape } from './factory-stage.ts'
import type { Render, State } from './index.ts'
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

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const program = gl.createProgram()
  function attach(type: GLenum, source: string) {
    const shader = gl.createShader(type)
    if (!shader) throw Error('Unable to create a WebGL shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? '')
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) ?? '')
  const uniforms: Uniforms = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) throw Error('Unable to read a WebGL uniform')
    const name = info.name.replace('[0]', '')
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

// Bucket-sort once so the nearer particles cover those on the far side.
export function byDepth(data: Float32Array, stride: number) {
  const offsets = new Uint32Array(2048)
  const bucket = (z: number) => Math.min(2047, Math.max(0, 1024 + Math.floor(z)))
  for (let i=2; i<data.length; i+=stride) offsets[bucket(data[i])] += stride
  let total = 0
  for (let i=0; i<offsets.length; i++) {
    const length = offsets[i]
    offsets[i] = total
    total += length
  }
  const result = new Float32Array(data.length)
  for (let i=0; i<data.length; i+=stride) {
    const z = bucket(data[i+2])
    for (let j=0; j<stride; j++) result[offsets[z]++] = data[i+j]
  }
  return result
}

// A full-screen triangle shares the particle canvas and its coordinate system.
const surfaceVertex = `#version 300 es
  void main() {
    vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(uv*2.-1.,0.,1.);
  }`

export function gpuRenderer(gl: WebGL2RenderingContext, points: Float32Array, globe: Float32Array, mark: Float32Array,
  brain: Float32Array, metrics: Float32Array): Render {
  const chapters = [endingSource,brainSource,engineeringSource,journeySource].join('\n')
  const particles = createProgram(gl, vertexSource.replace('// @journey',chapters), fragmentSource)
  const surface = createProgram(gl, surfaceVertex, liquidSource)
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
    if (state.descent > 0 && state.impactStage[0] > 0) {
      const u = bind(surface, state)
      gl.uniform2fv(u.cursor,state.cursor)
      gl.uniform1i(u.darkMode, Number(state.darkMode))
      if (state.still) gl.uniform1f(u.descent, 1)
      gl.drawArrays(gl.TRIANGLES,0,3)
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
