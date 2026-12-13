import { makeFactoryShape } from './shapes/factory.ts'

export interface FactoryShape {
  index: number
  from: Float32Array
  to: Float32Array
  blend: number
}

// Keep only the start and end of the current morph. A new selection mid-flight
// takes the interpolated positions as its starting point.
export function factoryMorph(count: number, stage: () => number) {
  const shape: FactoryShape = { index:-1, from:new Float32Array(), to:new Float32Array(), blend:1 }
  let started = 0
  return (time: number, still: boolean) => {
    const index = stage()
    if (shape.index !== index) {
      if (shape.blend < 1) {
        for (let i=0;i<shape.from.length;i++) {
          shape.from[i] += (shape.to[i]-shape.from[i])*shape.blend
        }
      } else shape.from = shape.to
      shape.to = makeFactoryShape(index,count)
      if (shape.index < 0) shape.from = shape.to
      shape.index = index
      started = time
    }
    const t = still || shape.from === shape.to ? 1 : Math.min(1,(time-started)/.94)
    shape.blend = t*t*(3-2*t)
    return shape
  }
}
