import { canvas2d } from '../dom.ts'

// Geist 650 outlines with optical spacing for the three readouts. Outlining
// keeps the particle positions independent of font loading. See static/geist-license.txt.
const figures = [
  {
    width: 1540, end: .49, // 5M+
    path: 'M201 500Q139 500 96 482Q52 464 28 431Q4 399 0 355L106 351Q112 384 137 400Q162 417 201 417Q247 417 272 393Q298 369 298 327Q298 300 286 280Q274 260 253 248Q232 237 201 237Q168 237 145 250Q121 263 111 284H7L43 0H369V83H132L112 232L99 222Q112 203 130 190Q149 177 175 170Q200 163 229 163Q283 163 322 184Q362 205 383 242Q405 280 405 327Q405 379 380 419Q354 458 309 479Q263 500 201 500Z' +
          'M485 490V0H623L760 368L897 0H1035V490H932V162L806 489H714L588 162V490Z' +
          'M1300 60H1390V205H1540V295H1390V440H1300V295H1150V205H1300Z',
  },
  {
    width: 1125, end: .83, // <1s
    path: 'M350 65V153L98 250L350 347V435L0 300V200Z' +
          'M553 491V161H433V89H481Q515 89 536 81Q557 73 566 53Q575 34 575 0H663V491Z' +
          'M947 500Q882 500 841 484Q799 468 777 440Q756 412 753 375L862 372Q867 399 887 414Q906 430 947 430Q980 430 997 420Q1014 410 1014 390Q1014 378 1008 370Q1001 363 983 356Q965 350 930 345Q867 335 831 321Q795 307 781 285Q766 263 766 231Q766 179 811 146Q856 114 944 114Q1005 114 1043 131Q1082 147 1102 176Q1122 204 1125 240L1017 244Q1016 227 1008 213Q1000 200 984 192Q968 184 943 184Q910 184 893 197Q876 209 876 228Q876 242 883 251Q890 260 907 266Q924 271 953 276Q1017 284 1055 298Q1092 313 1108 335Q1124 357 1124 389Q1124 442 1076 471Q1029 500 947 500Z',
  },
  {
    width: 390, end: 1, // 3
    path: 'M194 500Q103 500 53 460Q4 420 0 352L101 348Q106 385 130 402Q154 418 194 418Q220 418 241 411Q262 404 275 388Q287 373 287 349Q287 313 261 294Q235 276 191 276H147V204H191Q225 204 248 190Q271 176 271 143Q271 114 252 98Q233 82 194 82Q153 82 133 97Q113 113 109 137L8 132Q15 72 64 36Q112 0 194 0Q251 0 291 16Q332 32 352 62Q373 92 373 133Q373 177 344 204Q315 232 260 241V230Q322 239 356 271Q390 304 390 355Q390 400 366 433Q341 466 297 483Q253 500 194 500Z',
  },
]

export function makeMetrics(count: number, random: () => number) {
  const data = new Float32Array(count * 4)
  const ctx = canvas2d(1, 1, { willReadFrequently: true })
  if (!ctx) throw new Error('Unable to rasterize the impact figures on a 2D canvas')
  const mask = ctx.canvas
  // Enough pixels for a unique sample per face point at either particle budget.
  const height = Math.max(96, Math.ceil(Math.sqrt(count * .42)))
  mask.height = height + 2
  let first = 0
  figures.forEach(({width, path, end}, group) => {
    const stride = mask.width = Math.round(width / 500 * height) + 2
    ctx.setTransform((stride - 2) / width, 0, 0, height / 500, 1, 1)
    ctx.fill(new Path2D(path))
    const pixels = ctx.getImageData(0, 0, stride, mask.height).data
    const filled = (i: number) => pixels[4*i+3] > 127
    const face: number[] = [], edge: number[] = []
    for (let i=0; i<pixels.length/4; i++) {
      if (!filled(i)) continue
      face.push(i)
      if (!filled(i-1) || !filled(i+1) || !filled(i-stride) || !filled(i+stride)) edge.push(i)
    }

    // Back to front. Sample faces without replacement to avoid clumps and
    // spread the final luminous rim evenly along the contour.
    const last = Math.round(end * count)
    const front = first + Math.round((last-first)*.16)
    const rim = last - Math.round((last-first)*.06)
    for (let i=first; i<last; i++) {
      let pixel: number, depth: number
      if (i < front) {
        pixel = edge[Math.floor(random()*edge.length)]
        depth = random()
      } else if (i < rim) {
        const pick = Math.floor(random()*face.length)
        pixel = face[pick]
        face[pick] = face[face.length-1]
        face.pop()
        depth = 0
      } else {
        pixel = edge[Math.floor((i-rim)*edge.length/(last-rim))]
        depth = -1
      }
      data[4*i] = (pixel%stride + random() - stride/2) / height
      data[4*i+1] = (Math.floor(pixel/stride) + random() - mask.height/2) / height
      data[4*i+2] = group
      data[4*i+3] = depth
    }
    first = last
  })
  return data
}
