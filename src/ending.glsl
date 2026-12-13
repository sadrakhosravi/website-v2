// One optical layer for each service. Far-to-near ordering lets the
// transmission through all four planes stay visible without a depth pass.
uniform vec4 finale;  // section tops and arrival fractions
uniform vec3 layers;
uniform vec3 signature;
uniform vec4 emphasis;
uniform vec2 tilt;

void stackPoint(float id, vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  float plate = floor(id*4./viewport.w);
  float spotlight = emphasis[int(plate)];
  float highlighted = dot(emphasis,vec4(1.));
  float above = dot(emphasis,vec4(0.,1.,2.,3.))-plate*highlighted;
  float t = time*.63+plate*.55;
  vec2 p = noise.xy*2.-1.;
  // Most points sample the faces. Concentrate some on rounded bevels.
  float bevel = smoothstep(.68,.91,noise.z);
  p /= mix(1.,max(.0001,max(abs(p.x),abs(p.y))),bevel);
  vec2 corner = max(abs(p)-.83,0.);
  if (length(corner)>.17) p = sign(p)*(min(abs(p),.83)+normalize(corner)*.17);
  float edge = max(abs(p.x),abs(p.y));
  float depth = noise.z>.91 ? fract(noise.z*100.) : 0.;
  float scatter = smoothstep(.978,1.,fract(noise.x*427.+noise.y*517.));
  float yaw = .74+.15*sin(time*.34)+.035*cos(t)+tilt.x*.13;
  vec2 sheet = rotation(yaw)*p*.675;
  float level = (1.5-plate)*.395*(1.+.046*sin(time*.87)) + .054*above;
  vec2 point = vec2(sheet.x,level+sheet.y*(.336+.049*tilt.y)+depth*.076);
  point.y += .024*sin(t)+.011*sin(p.x*4.+time)*sin(p.y*4.-time);
  point *= 1.+.056*spotlight;
  point += scatter*vec2(.16*sin(id+t),.18*cos(id*1.6+t));
  pos = layers.xy+layers.z*point;

  float sheen = pow(.5+.5*cos(5.*p.x-1.9*p.y-t),5.);
  float edgeLight = smoothstep(.928,1.,edge);
  float traces = smoothstep(.86,.98,cos(39.*p.x+2.*sin(p.y*3.)));
  vec3 crystal = mix(palette[2],palette[5],clamp(.31+.14*plate-.39*sheet.x,0.,1.));
  crystal = mix(crystal,vec3(.64,.95,1.),.48*sheen+.18*traces);
  crystal = mix(crystal,palette[1],.67*edgeLight);
  if (depth>0.) crystal = mix(palette[1],palette[4],.52+.47*sin(6.*sheet.x+depth*3.));
  if (edgeLight>.8 && depth<.1) crystal = mix(palette[4],vec3(.26,.96,1.),sheen);
  color = mix(crystal,palette[3],.4*spotlight);
  alpha = (.48+.25*traces+.2*sheen+.48*edgeLight+.24*spotlight)*(1.-.54*(highlighted-spotlight));
  alpha *= 1.-.65*scatter;
  size = max(1.38,layers.z*(.013+noise.y*.004+edgeLight*.002)*sqrt(90000./viewport.w));
}

// Keep the gap between the K and the pulsing diamond open as the logo tilts.
layout(location=3) in vec4 mark;
void markPoint(vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  vec3 p = mark.xyz;
  float group = mod(mark.w,4.);
  bool node = mark.w >= 4.;
  float phase = p.x*4.3+p.y*2.8-time*.87;
  float sheen = pow(.5+.5*cos(phase),5.);
  float drift = smoothstep(.92,1.,noise.z);
  p.z *= -.074;
  p.xz = rotation(-.20+.075*sin(.58*time)+tilt.x*.17)*p.xz;
  p.yz = rotation(.31+.10*cos(time*.48)+tilt.y*.14)*p.yz;
  p.xy = rotation(-.052+.028*sin(time*.37))*p.xy;
  p.xy += .009*vec2(cos(phase),sin(phase*1.1));
  p.y += .041*sin(time*.76);
  p.xy *= .91;
  float intensity = clamp(.53-.39*p.y+.15*p.x+.17*sheen+.21*(noise.x-.5),0.,1.);
  color = mix(vec3(.13,.27,1.),vec3(.33,.88,1.),smoothstep(.23,.67,intensity));
  color = mix(color,vec3(.95,.99,1.),smoothstep(.62,.89,intensity));
  if (node) color = mix(vec3(.12,.24,1.),vec3(.08,.83,1.),.25+.21*sin(time*1.84)+.19*sheen+.1*noise.x);
  if (group==1.) color = mix(vec3(.18,.16,.98),vec3(.04,.75,1.),.32*sheen+.46*noise.z);
  if (group==3.) color = vec3(.89,.99,1.);
  alpha = .94-.18*noise.y;
  size = max(1.38,signature.z*(.009+.007*noise.x)*sqrt(90000./viewport.w));
  if (group==0.) {
    float trail = noise.z*noise.z;
    float angle = 3.4*noise.y+time*.42+noise.z*4.;
    p.xy += trail*vec2(.61+.28*sin(angle),.47*cos(angle));
    // Constants, not the palette: this panel is dark in both themes.
    color = mix(vec3(.07,.39,1.),vec3(.22,.84,1.),noise.x);
    alpha = (1.-trail)*(.34+.6*noise.x);
    size *= .72;
  } else {
    p.xy += drift*(noise.xy-.5)*.24;
    alpha *= 1.-.68*drift;
  }
  pos = signature.xy+p.xy*signature.z;
}
