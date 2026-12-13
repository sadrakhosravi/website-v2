// Kept apart from brain.ts so brain-still.ts does not pull the brain generator into the page: it runs in particles.worker.ts.
// prettier-ignore
export const nodes: [x: number, y: number][] = [
  [89,397],[203,283],[297,214],[440,158],[633,178],[774,243],[899,347],
  [218,458],[328,352],[485,303],[604,379],[748,332],[862,495],
  [375,528],[545,502],[674,544],[792,602],[474,625],
]
export const aiNodes = [nodes[4], nodes[6], nodes[12], nodes[15]]
