layout(location=4) in vec3 neuron;
layout(location=5) in vec3 tissue; // tone, size, material or connector index
uniform vec2 aiStage; // section top, arrival
uniform vec3 cortex;  // center and width
uniform vec2 ports[4];
uniform vec4 activity;

void brainPoint(vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  vec3 p = neuron - vec3(500.,500.,145.);
  float loose = max(tissue.z,0.);
  float scale = cortex.z * .001;
  float wave = 5.*noise.x + time*.85;
  p.xz = rotation(.13*sin(time*.48) + tilt.x*.15)*p.xz;
  p.yz = rotation(.06*cos(time*.6) + tilt.y*.12)*p.yz;
  p.xy += loose*vec2(32.*sin(wave),28.*cos(wave));
  p.y += 9.*sin(time*.88);
  pos = cortex.xy + scale*p.xy;
  vec3 sky = vec3(.28,.87,1.);
  vec3 white = vec3(.94,1.,1.);

  // The four synapses finish exactly at the icons, even as the brain turns.
  if (tissue.z <= -2.) {
    int link = int(-tissue.z)-2;
    float t = tissue.x;
    float focus = activity[link];
    vec2 end = ports[link];
    float delta = (t - fract(time*.32 + .24*float(link)))*24.;
    float pulse = exp(-delta*delta);
    color = mix(sky,white,.32+.56*pulse+.12*focus);
    if (end.x > cortex.x + cortex.z*.5) {
      vec2 curve = vec2(t*(1.5+t*(t-1.5)),smoothstep(0.,1.,t));
      pos = mix(pos,end,curve);
      float strength = dot(activity,vec4(1.));
      alpha = .36+.48*pulse+.53*focus-.22*strength;
      size = 1.55+.68*focus+3.*pulse;
    } else {
      // In a stacked layout the four signals stay inside the brain.
      float a = 2.*PI*t;
      pos += vec2(cos(a),sin(a))*scale*(20.+9.*pulse+6.*focus);
      size = 1.1+focus;
      alpha = .15+.55*focus;
    }
    return;
  }

  float signal = pow(.5+.5*cos(neuron.x*.015+neuron.y*.01-2.8*time),7.);
  float light = clamp(tissue.x + .12*signal,0.,1.);
  color = mix(vec3(.016,.045,.38),vec3(.12,.48,1.),smoothstep(.0,.45,light));
  color = mix(color,sky,smoothstep(.36,.77,light));
  color = mix(color,white,smoothstep(.68,1.,light));
  size = max(1.12,scale*tissue.y*sqrt(90000./viewport.w));
  alpha = (1.-.65*loose)*(1.-smoothstep(428.,504.,abs(p.y)));
  if (tissue.z < 0.) {
    bool node = tissue.z == -1.;
    color = node && tissue.x<.4 ? vec3(.055,.16,.84) : mix(sky,white,.45+.55*signal);
    if (node && tissue.x>.4) color = white;
    if (!node) alpha *= .33+.52*signal;
    size *= (node ? 1.1 : .74)+.23*signal;
  }
}
