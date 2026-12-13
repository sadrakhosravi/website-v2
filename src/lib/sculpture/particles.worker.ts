import { makeParticles } from './particles.ts'

onmessage = ({data: count}: MessageEvent<number>) => {
  const particles = makeParticles(count)
  postMessage(particles, {transfer: Object.values(particles).map(cloud => cloud.buffer)})
}
