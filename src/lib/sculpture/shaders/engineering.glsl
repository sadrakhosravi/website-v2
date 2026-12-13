layout(location=6) in vec4 figure; // glyph position, index, depth
layout(location=7) in vec4 sourceShape;
layout(location=8) in vec4 targetShape;
uniform vec2 impactStage; // top and arrival
uniform vec2 factoryStage;
uniform vec3 metrics[3]; // screen centers and cap heights
uniform float impactHeight;
uniform vec4 machine; // center, radius, blend

void metricPoint(vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  vec3 box = metrics[int(figure.z)];
  float phase = 2.*figure.x + 1.8*figure.y - time*.91 + figure.z;
  if (noise.z>.88) {
    // A few rows of the incoming signal keep moving below the figures.
    float u = noise.x;
    float v = floor(noise.y*25.)/25.;
    float a = 8.*u + 2.7*v - time*.37;
    float y = .922 + v*.052 + .035*sin(a) + .02*sin(4.*u+3.*v+time*.51);
    pos = vec2(u*viewport.x,impactStage.x+impactHeight*y);
    color = mix(vec3(.12,.57,1.),vec3(.58,1.,1.),v);
    size = max(1.24,viewport.x*.00115)*(.88+.23*cos(a));
    alpha = (.32+.19*sin(6.*v+5.*u))*(1.-smoothstep(.96,1.,y));
    return;
  }
  vec2 p = figure.xy;
  float depth = max(0.,figure.w);
  float loose = smoothstep(.933,1.,noise.y);
  p += depth*vec2(-.048+.027*tilt.x,.068+.021*tilt.y);
  p += loose*(noise.xz-.5)*.29 + .008*vec2(cos(phase),sin(phase));
  pos = box.xy + p*box.z;
  float sheen = pow(.5+.5*cos(phase),6.);
  float light = .57-.52*p.y+.36*sheen+.35*(noise.x-.5);
  color = mix(vec3(.22,.77,1.),vec3(.99,1.,1.),smoothstep(.1,.97,light));
  if (figure.w>0.) color = mix(vec3(.15,.28,.98),vec3(.32,.87,1.),.24+.63*depth+.1*sheen);
  if (figure.w<0.) color = vec3(.96,1.,1.);
  alpha = (.95-.21*noise.z)*(1.-.7*loose);
  size = max(1.17,box.z*(.013+.007*noise.x)*sqrt(90000./viewport.w));
}

void factoryPoint(vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  float blend = machine.w;
  float release = sin(PI*blend);
  vec4 samplePoint = mix(sourceShape,targetShape,blend);
  vec3 p = samplePoint.xyz;
  float wave = time*.65+5.2*noise.x;
  float loose = smoothstep(.94,1.,noise.z);
  // Pull the structure apart, then settle the same dots into the next stage.
  p.xy = rotation(release*(noise.y-.5)*2.7)*p.xy;
  p.xy += release*(noise.xy-.5)*(.39+.86*noise.z);
  p.xz = rotation(.105*sin(time*.63)+tilt.x*.16)*p.xz;
  p.yz = rotation(.078*cos(time*.55)+tilt.y*.15)*p.yz;
  p.xy += .15*loose*vec2(cos(wave),sin(wave));
  p.y += .025*sin(time*.89);
  pos = machine.xy + p.xy*machine.z;
  float shine = pow(.5+.5*cos(4.5*p.x+2.*p.y-time*1.35),8.);
  float l = samplePoint.w + .14*shine + .08*(noise.z-.5);
  color = mix(palette[0],palette[3],smoothstep(.04,.52,l));
  color = mix(color,palette[6],smoothstep(.54,1.16,l));
  size = max(1.22,machine.z*(.01+.005*noise.x)*sqrt(90000./viewport.w));
  alpha = (.95-.1*noise.x)*(1.-.62*loose)*(1.-.47*release);
}
