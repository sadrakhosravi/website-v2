import { makePortrait } from './shapes/portrait.ts'
import { makeGlobe } from './shapes/globe.ts'
import { makeMonogram } from './shapes/monogram.ts'
import { makeBrain } from './shapes/brain.ts'
import { makeMetrics } from './shapes/impact.ts'
import type { Stills } from './still.ts'

export type Clouds = ReturnType<typeof makeParticles>
/** The worker also draws the still artwork where WebGL may not run. */
export type Particles = Clouds & { stills?: Stills }

// Bucket-sort once so the nearer particles cover those on the far side.
function byDepth(data: Float32Array, stride: number) {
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

// One seeded sequence in a fixed order, so the worker and the main-thread fallback draw the same artwork.
export function makeParticles(count: number) {
  let seed = 103
  const random = () => (seed = Math.imul(seed,16807) >>> 0) / 4294967296
  const points = byDepth(makePortrait(count, random),6)
  const globe = makeGlobe(count)
  const mark = makeMonogram(count,random)
  const brain = makeBrain(count,random)
  const metrics = makeMetrics(count,random)
  return {points, globe, mark, brain, metrics}
}
