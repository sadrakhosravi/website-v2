// A lateral cortex. Closed spline around the silhouette, then the main folds.
// prettier-ignore
const contour = [
  279,552, 218,570, 151,570, 99,548, 63,505, 43,456, 52,414, 53,364, 84,310, 119,255,
  157,232, 192,199, 253,173, 302,139, 352,136, 399,114, 441,106, 481,115, 543,98,
  600,107, 639,125, 699,138, 745,171, 797,194, 832,231, 865,261, 880,301, 917,347,
  936,414, 951,463, 947,497, 956,552, 936,598, 904,624, 855,632, 818,615, 750,603,
  686,603, 620,617, 567,644, 504,669, 447,672, 383,682, 331,661, 303,623, 277,598,
]
// prettier-ignore
const folds = [
  [279,552, 302,505, 363,472, 450,458, 507,428, 583,414, 622,379, 672,376],
  [481,115, 452,174, 494,219, 474,275, 516,335, 504,383, 541,418],
  [553,136, 535,181, 567,230, 547,284, 583,323, 578,374],
  [352,136, 370,191, 412,222, 396,269, 433,302, 413,379, 450,416],
  [302,505, 283,464, 224,449, 195,410, 237,371, 309,385, 367,350],
  [52,414, 98,437, 130,414, 156,355, 212,321, 279,326, 348,300, 385,312],
  [157,232, 172,267, 214,258, 245,236, 302,251, 348,235, 370,191],
  [253,173, 300,188, 306,213],
  [99,548, 112,503, 154,473, 195,478, 222,516, 259,511],
  [309,385, 330,420, 381,435],
  [639,125, 612,191, 638,235, 621,271, 645,313, 707,312, 752,342, 749,384],
  [745,171, 698,183, 689,227, 716,258, 774,249, 808,289, 839,302],
  [880,301, 842,346, 807,343, 797,395, 748,432, 762,479],
  [947,497, 902,475, 870,483, 848,525, 785,535, 737,565, 750,603],
  [917,347, 859,392, 852,433, 816,475],
  [904,624, 886,585, 905,548],
  [303,623, 345,552, 405,531, 474,539, 527,495, 587,492, 660,440, 707,449],
  [383,682, 397,610, 483,595, 546,545, 618,555, 674,518, 692,486],
  [504,669, 566,605, 620,617],
]

// Rasterize the splines once. Two chamfer sweeps yield the local fold depth
// and a surface gradient for lighting, without tests against every curve.
const pitch = 500
function cortex() {
  const field = new Float32Array(pitch * pitch).fill(100)
  const inside = new Uint8Array(field.length)
  for (const path of [contour, ...folds]) {
    const closed = path === contour
    const n = path.length
    const wrap = (i: number) => (closed ? (i + n) % n : Math.min(n - 2, Math.max(0, i)))
    let lastY = Math.floor(path[1] / 2)
    for (let i = 0; i < n - (closed ? 0 : 2); i += 2) {
      const coord = (axis: 0 | 1, t: number) => {
        const a = path[wrap(i - 2) + axis],
          b = path[i + axis]
        const c = path[wrap(i + 2) + axis],
          d = path[wrap(i + 4) + axis]
        return Math.floor(
          (2 * b + t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)))) / 4,
        )
      }
      for (let j = 1; j <= 110; j++) {
        const x = coord(0, j / 110),
          y = coord(1, j / 110)
        field[x + y * pitch] = 0
        if (closed && lastY !== y) inside[x + Math.min(y, lastY) * pitch] ^= 1
        lastY = y
      }
    }
  }
  for (let i = pitch + 1; i < field.length - 1; i++) {
    if (i % pitch) inside[i] ^= inside[i - 1]
    field[i] = Math.min(
      field[i],
      field[i - 1] + 2,
      field[i - pitch] + 2,
      field[i - pitch - 1] + 2.83,
      field[i - pitch + 1] + 2.83,
    )
  }
  for (let i = field.length - pitch - 2; i > 0; i--) {
    field[i] = Math.min(
      field[i],
      field[i + 1] + 2,
      field[i + pitch] + 2,
      field[i + pitch - 1] + 2.83,
      field[i + pitch + 1] + 2.83,
    )
  }
  return { field, inside }
}

// prettier-ignore
const nodes: [x: number, y: number][] = [
  [89,397],[203,283],[297,214],[440,158],[633,178],[774,243],[899,347],
  [218,458],[328,352],[485,303],[604,379],[748,332],[862,495],
  [375,528],[545,502],[674,544],[792,602],[474,625],
]
export const aiNodes = [nodes[4], nodes[6], nodes[12], nodes[15]]
// prettier-ignore
const links: [start: number, end: number][] = [
  [0,1],[0,7],[1,2],[1,8],[2,3],[2,8],[3,4],[3,9],[4,5],[4,9],[4,11],
  [5,6],[5,11],[6,11],[6,12],[7,8],[7,13],[8,9],[8,13],[9,10],[9,14],
  [10,11],[10,14],[10,15],[11,12],[12,15],[12,16],[13,14],[13,17],[14,15],[14,17],[15,16],
]

const { sin, cos, sqrt, PI } = Math
function shell(x: number, y: number) {
  return 240 * sqrt(Math.max(0, 1 - ((x - 510) / 490) ** 2 - ((y - 415) / 337) ** 2))
}

export function makeBrain(count: number, random: () => number) {
  const out = new Float32Array(count * 6)
  const jitter = () => random() + random() - 1
  let i = 0
  function point(x: number, y: number, z: number, c: number, size: number, motion = 0) {
    const loose = motion > 0 ? motion : 0
    out[i++] = x + loose * (46 + 118 * jitter())
    out[i++] = y + loose * 139 * jitter()
    out[i++] = z + loose * 72 * jitter()
    out[i++] = Math.max(0, Math.min(1, c + jitter() * 0.095))
    out[i++] = size * (0.55 + random() * 0.94)
    out[i++] = motion
  }
  const { field, inside } = cortex()
  while (i < out.length * 0.701) {
    const x = 40 + random() * 920,
      y = 90 + random() * 600
    const k = Math.floor(x / 2) + pitch * Math.floor(y / 2)
    if (!inside[k]) continue
    const d = field[k]
    const shade = (field[k + 2 * pitch] - field[k - 2 * pitch] + field[k + 2] - field[k - 2]) / 11
    const band = 0.5 + 0.5 * sin(d * 0.61 + sin(x * 0.018 + y * 0.027))
    const height = 1 - Math.exp(-d * 0.043)
    if (random() < 0.29 * height + 0.26 * band) continue
    const z = shell(x, y) + height * 46
    const c = 0.008 + height * (0.42 + 0.37 * shade + 0.13 * (1 - y / 650))
    const hue = random() < 0.21 * (y / 600) * height ? 0.94 : c
    point(
      x + jitter(),
      y + jitter(),
      z,
      hue,
      4.79 - height * 1.27 + band * 0.29,
      random() < 0.19 ? random() ** 4 : 0,
    )
  }

  // The striated cerebellum behind the curved and tapering brainstem.
  while (i < out.length * 0.796) {
    const a = 2 * PI * random(),
      r = sqrt(random())
    const u = r * cos(a),
      v = r * sin(a)
    const ridge = cos(47 * (v + u * 0.24 + u * u * 0.31))
    if (random() < 0.32 + 0.29 * ridge) continue
    point(
      705 + 150 * u,
      681 + 108 * v + 8 * u,
      -15 + 112 * sqrt(1 - r * r),
      0.32 + 0.16 * ridge + 0.26 * v,
      3.35 - ridge * 0.48,
    )
  }
  while (i < out.length * 0.869) {
    const t = random(),
      a = PI * random()
    const radius = 86 - 57 * t + 7 * cos(3 * PI * t)
    const x = 470 + 122 * t - 23 * sin(2 * PI * t) + cos(a) * radius
    const y = 585 + 321 * t - 14 * cos(a)
    point(
      x,
      y,
      -26 + radius * sin(a),
      0.26 + 0.31 * cos(a) + 0.08 * cos(a * 69 + 4 * t),
      3.9,
      t > 0.89 ? (t - 0.89) * 8 * random() : random() < 0.12 ? random() ** 4 : 0,
    )
  }

  // Elevate the triangulated network clear of the folds.
  while (i < out.length * 0.955) {
    const [a, b] = links[Math.floor(random() * links.length)]
    const [x0, y0] = nodes[a],
      [x1, y1] = nodes[b]
    const t = random()
    const x = x0 + (x1 - x0) * t,
      y = y0 + (y1 - y0) * t
    point(x + jitter() * 1.8, y + jitter() * 1.8, shell(x, y) + 78, 0.753, 3.55, -0.5)
  }
  while (i < out.length * 0.981) {
    const [x, y] = nodes[Math.floor(random() * nodes.length)]
    const r = sqrt(random()) * 13,
      a = random() * PI * 2
    point(x + cos(a) * r, y + sin(a) * r, shell(x, y) + 91, r < 8 ? 0.75 : 0.04, 4.9, -1)
  }
  // Sample each connection in order so the shader can bend it toward its heading.
  const samples = (out.length - i) / 6
  for (let j = 0; j < samples; j++) {
    const link = j % aiNodes.length
    const [x, y] = aiNodes[link]
    const progress = Math.floor(j / aiNodes.length) / Math.max(1, Math.floor((samples - 1 - link) / aiNodes.length))
    out.set([x, y, shell(x, y) + 91, progress, 0, -2 - link], i)
    i += 6
  }
  return out
}
