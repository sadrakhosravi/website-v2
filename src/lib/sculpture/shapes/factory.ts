// Parametric surfaces in screen coordinates (positive z toward the viewer).
// Allocate samples by surface area, then paint from back to front.
const { sin, cos, sqrt, PI, abs } = Math
const tau = 2 * PI

type Point2 = [x: number, y: number]
type Point3 = [x: number, y: number, z: number]
type Sample = () => void

export function makeFactoryShape(index: number, count: number) {
  let seed = 29 + index
  const rand = () => (seed = Math.imul(16807,seed) >>> 0) / 4294967296
  const parts: [cumulativeArea: number, sample: Sample][] = []
  let weight = 0
  const part = (area: number, sample: Sample) => parts.push([weight += area, sample])
  const points = new Float32Array(count*4)
  const offsets = new Uint32Array(1024)
  const layer = (z: number) => 512 + Math.floor(z*500)
  let i = 0
  function point(x: number, y: number, z: number, light: number) {
    points[i++] = x
    points[i++] = y
    points[i++] = z
    points[i++] = Math.min(1,Math.max(0,light + (rand()-.5)*.13))
    offsets[layer(points[i-2])] += 4
  }

  function sphere(cx: number, cy: number, cz: number, r: number, glow = 0) {
    part(4*PI*r*r, () => {
      const a = rand()*tau, z = 2*rand()-1
      const h = sqrt(1-z*z)
      const x = cos(a)*h, y = sin(a)*h
      const diffuse = Math.max(0,.68*z-.56*y-.47*x)
      const specular = Math.max(0,.9*z-.36*y-.24*x)
      const rim = Math.max(0,1-abs(z)*5)
      point(cx+r*x,cy+r*y,cz+r*z,.1+.64*diffuse+.31*specular**22+.34*rim+glow)
    })
  }

  // A polygonal stroke extruded away from its front face. Each pair in
  // the strip marks one cross-section, so the corners meet without seams.
  function stroke(strip: Point2[], depth: number) {
    for (let j=2; j<strip.length; j+=2) {
      const [a,b,c,d] = strip.slice(j-2,j+2)
      const length = Math.hypot(c[0]-a[0],c[1]-a[1])
      const width = Math.hypot(b[0]-a[0],b[1]-a[1])
      part(length*width, () => {
        const u = rand(), v = rand()
        const x = (1-u)*(a[0]*(1-v)+b[0]*v)+u*(c[0]*(1-v)+d[0]*v)
        const y = (1-u)*(a[1]*(1-v)+b[1]*v)+u*(c[1]*(1-v)+d[1]*v)
        point(x,y,depth,.47-.29*y-.09*x+(v<.036 || v>.964 ? .24 : 0))
      })
    }
    const boundary = [...strip.filter((_,k)=>!(k%2)),...strip.filter((_,k)=>k%2).reverse()]
    boundary.forEach(([x,y],j) => {
      const [ex,ey] = boundary[(j+1)%boundary.length]
      part(.54*depth*Math.hypot(ex-x,ey-y), () => {
        const u = rand(), h = rand()*depth
        point(x+(ex-x)*u+.23*h,y+(ey-y)*u+.33*h,depth-h,.16+.13*u)
      })
    })
  }

  if (index===0) {
    sphere(0,0,0,.386)
    for (let j=0; j<3; j++) {
      const angle = -.23+j*PI/3
      const c = cos(angle), s = sin(angle)
      const orbit = (t: number, r: number): Point3 => [r*(cos(t)*c-.345*sin(t)*s),r*(cos(t)*s+.345*sin(t)*c),.939*r*sin(t)]
      part(.295, () => {
        const t = tau*rand()
        const [x,y,z] = orbit(t,.89+.018*(rand()+rand()-1))
        point(x,y,z+.016*(rand()-.5),.48+.3*sin(t)+.2*cos(5*t))
      })
      sphere(...orbit([.36,2.86,.67][j],.89),.059,.23)
    }
  } else if (index===1) {
    // Three camera-facing surfaces of each block in an isometric assembly.
    for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) for (let z=-1;z<=1;z++) {
      for (let side=0;side<3;side++) part(1, () => {
        const u = rand()*2-1, v = rand()*2-1
        const a = .378*x+.132*(side===0 ? 1 : u)
        const b = .405*y+.132*(side===1 ? -1 : side===0 ? u : v)
        const c = .378*z+.132*(side===2 ? 1 : v)
        const bevel = Math.max(abs(u),abs(v))>.948 ? .25 : 0
        const light = (side===0 ? .16 : side===1 ? .72 : .39)+.085*(a+c-b)+bevel
        point((a-c)*.7071,(a+c+2*b)*.40825,(a+c-b)*.57735,light)
      })
    }
  } else if (index===2) {
    const nodes: [...Point3, radius: number][] = [
      [0,0,0,.29],[-.51,-.47,.12,.207],[.26,-.65,-.31,.17],
      [.72,-.09,.21,.17],[.42,.53,.29,.23],[-.29,.63,-.19,.177],[-.74,.12,-.27,.15],
    ]
    for (const [x,y,z,r] of nodes) sphere(x,y,z,r)
    for (let j=1;j<nodes.length;j++) for (const k of [0,j%6+1]) {
      const [x,y,z] = nodes[j], [x2,y2,z2] = nodes[k]
      const radius = k===0 ? .031 : .014
      part(tau*radius*Math.hypot(x2-x,y2-y,z2-z), () => {
        const u = rand(), a = tau*rand(), r = radius*sqrt(rand())
        const flare = Math.max(0,1-25*abs(u-.25-.07*j))
        point(x+u*(x2-x)+r*sin(a),y+u*(y2-y)+r*cos(a),z+u*(z2-z),.32+.18*sin(a)+.42*flare)
      })
    }
  } else if (index===3) {
    for (const side of [-1,1]) stroke([
      [.438*side-.02,-.469],[.313*side-.02,-.343],[.88*side-.02,-.03],[.582*side-.02,-.03],
      [.438*side-.02,.409],[.313*side-.02,.283],
    ],.17)
    stroke([[.072,-.677],[.258,-.677],[-.298,.617],[-.112,.617]],.17)
  } else if (index===4) {
    part(2.9, () => {
      const t = tau*rand(), a = tau*rand()
      const r = .76+.117*cos(a), x = cos(t)*r, y = sin(t)*r, z = .117*sin(a)
      const light = .68*sin(a)-.69*cos(a)*sin(t+.58)
      point(.96*x-.28*z,y,.28*x+.96*z,.14+.58*Math.max(0,light)+.2*Math.max(0,sin(a))**20)
    })
    stroke([[-.48,0],[-.35,-.13],[-.146,.335],[-.146,.075],[.426,-.237],[.296,-.367]],.22)
  } else {
    // Folded paper. Each triangle catches a different amount of light.
    const tip: Point3 = [.88,-.81,.17], fold: Point3 = [-.34,.195,.14], keel: Point3 = [-.15,.74,-.27]
    const seam: Point3 = [-.06,.36,.25]
    function wing(a: Point3, b: Point3, shade: number) {
      const area = abs((a[0]-tip[0])*(b[1]-tip[1])-(b[0]-tip[0])*(a[1]-tip[1]))
      part(area, () => {
        const r = sqrt(rand()), u = r*rand(), v = r-u, w = 1-r
        const edge = Math.min(u,v,w)<.012
        point(u*a[0]+v*b[0]+w*tip[0],u*a[1]+v*b[1]+w*tip[1],u*a[2]+v*b[2]+w*tip[2],
          shade+.22*w+.2*Number(edge))
      })
    }
    wing([-.9,-.11,-.15],fold,.53)
    wing(fold,keel,.05)
    wing(keel,seam,.18)
    wing(seam,[.48,.805,.03],.31)
  }

  for (const [end,sample] of parts) {
    const stop = Math.round(count*end/weight)*4
    while (i<stop) sample()
  }
  let total = 0
  for (let j=0;j<offsets.length;j++) {
    const n = offsets[j]
    offsets[j] = total
    total += n
  }
  const sorted = new Float32Array(points.length)
  for (let j=0;j<points.length;j+=4) {
    const z = layer(points[j+2])
    for (let k=0;k<4;k++) sorted[offsets[z]++] = points[j+k]
  }
  return sorted
}
