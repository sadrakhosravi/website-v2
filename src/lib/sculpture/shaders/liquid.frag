#version 300 es
precision highp float;

uniform vec4 viewport;
uniform vec4 panel;
uniform vec4 project;
uniform float time;
uniform float descent;
uniform float waterline;
uniform vec2 impactStage;
uniform vec2 cursor;
uniform float change;
uniform bool darkMode;
out vec4 fragColor;

// Flow through successively smaller bends, all in device-relative space.
vec2 fold(vec2 p, float t) {
  p.y += .24*sin(2.4*p.x+.58*t+.78) + .13*sin(4.3*p.x-.46*t+.4);
  p.x += .22*sin(3.65*p.y+.57*t) - .09*cos(4.4*p.x+2.6*p.y+.4*t);
  p.y += .11*sin(4.7*p.x-2.4*p.y-.89*t) + .034*cos(9.6*p.x+6.2*p.y+.8*t);
  p.x += .06*sin(7.3*p.y+5.7*p.x+.51*t);
  return p;
}

float highlight(float distance, float width) {
  float d = distance/width;
  return 1./(1.+d*d);
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, viewport.y*viewport.z - gl_FragCoord.y)/viewport.z;
  float u = pixel.x/viewport.x;
  float t = .39*time;
  float swell = sin(descent*3.141593) * min(120.,viewport.y*.14);
  float crest = .56+.29*sin(u*6.+descent*5.+t)+.14*sin(9.*u-.6*t);
  float edge = pixel.y-waterline+swell*crest;
  float ebb = sin(impactStage.y*3.141593)*min(37.,viewport.y*.032);
  if (edge < 0. || pixel.y > impactStage.x+ebb*(.54+.46*cos(u*6.-t+impactStage.y*3.))) discard;

  vec2 uv = (pixel - panel.xy)/panel.zw;
  vec3 base = vec3(.021,.031,.096);
  vec3 pigment = mat4x3(vec3(.105,.205,1.),vec3(.55,.085,.91),vec3(.01,.42,.66),vec3(.86,.22,.075))*project;
  vec3 rim = mat4x3(vec3(.16,.77,1.),vec3(1.,.45,.71),vec3(.08,1.,.75),vec3(1.,.75,.36))*project;
  // Reserve negative space for the title, copy and the project index.
  bool stacked = panel.x/viewport.x < .6;
  float shape = stacked ? 1.-smoothstep(.34,.64,abs(uv.y)) :
    smoothstep(-.74,-.22,uv.x-.09*sin(uv.y*4.+.5));
  shape *= 1.-smoothstep(.36,.64,abs(uv.y));
  vec3 color = base;
  // Where shape is 0, mix() returns base exactly, so the silk is only worked out where it shows.
  if (shape > 0.) {
    vec2 p = uv*vec2(1.16,1.);
    float radius = length((p-cursor)*vec2(1.,.87));
    p += .065*cursor + .05*(p-cursor)*exp(-4.*radius);
    // A short travelling pressure wave on project changes.
    if (change != 0.) p += .095*change*cos(radius*8.-change*7.)*normalize(p+vec2(.0001));
    p.y += .48*p.x;
    vec2 q = fold(p,t + dot(project,vec4(.0,1.7,3.2,4.6)));
    float bend = q.y + .16*sin(q.x*3.3+t*.48) + .25*q.x;
    float s = sin(bend*4.8 + .58*sin(5.*q.x+t))*.5+.5;
    float shine = .5+.5*sin(q.x*4.-q.y*3.+t*.94);
    vec3 reflection = mix(rim,vec3(.92,.96,1.),.72);
    // The different widths simulate broad softboxes and thin light strips
    // reflecting on the same curved surface.
    vec3 silk = base + pigment*(.07+.27*s+.48*s*s);
    silk += pigment*highlight(s-.78,.125)*(.25+.36*shine);
    silk *= 1.-.76*highlight(s-.44,.128);
    silk += rim*highlight(s-.85,.074)*(.18+.72*shine);
    silk += reflection*highlight(s-.9,.018)*(.26+.62*shine);
    silk += rim*highlight(s-.15,.014)*.38*shine;
    silk += reflection*highlight(s-.19,.004)*.36*shine;
    silk *= .26+.74*smoothstep(.03,.68,shine+.22*s);
    silk += .12*rim*change;
    color = mix(base,silk,shape);
  }
  color += .08*pigment*exp(-1.6*dot(uv,uv));
  color += .0035*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
  // The dark hero is the liquid's own colour, so trace the rising crest instead.
  if (darkMode) color += .5*rim*highlight(edge,2.)*sin(descent*3.141593);
  fragColor = vec4(color,1.);
}
