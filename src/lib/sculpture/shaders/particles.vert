#version 300 es
precision highp float;

layout(location=0) in vec3 portrait;
layout(location=1) in vec3 style;
uniform float time;
uniform float motion;
uniform bool darkMode;
uniform vec3 pointer;
uniform vec3 palette[9];
uniform vec4 viewport; // CSS width, height, backing scale, point count
uniform vec3 origin;   // hero center and CSS pixels per model unit
uniform vec4 actions;  // protect hero buttons where the portrait sits under them
uniform vec4 panel;    // work preview center and dimensions
uniform vec4 project;  // weights for the four projects
uniform float descent;
uniform float waterline;
uniform float change;
out vec4 ink;

const float PI = 3.14159265;
mat2 rotation(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

vec3 random3(float seed) {
  vec3 n = fract(seed*vec3(.1031,.1030,.0973));
  n += dot(n, n.yzx + 33.33);
  return fract((n.xxy+n.yzz)*n.zyx);
}

// An unbroken sheet of dots bends into each project's waveform.
vec2 projectPoint(float u, float v, float clock) {
  float side = v < .5 ? -1. : 1.;
  float f = fract(2.*v)-.5;
  float x = (u-.5)*1.64;
  float phase = u*7. + 1.8*f + clock;
  float wave = .105*sin(phase)+.045*sin(phase*2.1-2.*f+clock*.3);
  float s = fract(3.4*u-clock*.23+f*.08) - .5;
  float pulse = .21*exp(-s*s*255.) - .085*exp(-pow(abs(s-.1),2.)*330.);
  float lane = floor(9.*f);
  float route = sin(u*PI+lane*.23+clock*.34)*(.18-.024*lane);
  float a = u*PI*2.+clock*.4;
  float r = .478+.086*cos(a*3.+side*1.5+clock)+.083*f;
  return project.x*vec2(x,side*(.308+.24*f+wave)-x*.32)
       + project.y*vec2(x,side*(.35+.096*f-pulse)+x*.21)
       + project.z*vec2(cos(a)*.95,sin(a))*r
       + project.w*vec2(x,side*(.3+.039*lane+route)-x*.36+.016*fract(f*9.));
}

// @journey

void main() {
  float id = float(gl_VertexID);
  vec3 noise = random3(id);
  float phase = noise.x*2.*PI;
  float clock = time*.85;
  float flicker = sin(clock*3.2+phase)*motion;
  vec2 pos = vec2(0.);
  vec3 color = vec3(0.);
  float diameter = 0.;
  float alpha = 0.;

  if (descent < 1.) {
    vec3 p = portrait-vec3(500.,500.,0.);
    float wind = max(style.z,0.);
    p.xy += wind*vec2(33.*sin(phase+clock*1.25), 27.*cos(phase+clock*1.05));
    p.y += 7.*sin(1.6*clock)+3.*cos(.75*clock);
    p.x += 4.*sin(clock*1.12);
    p.xz = rotation(.059*sin(clock*.72)-pointer.x*pointer.z*.00024)*p.xz;
    p.yz = rotation(.028*sin(clock*.91)-pointer.y*pointer.z*.00015)*p.yz;
    vec2 delta = p.xy-pointer.xy;
    float d = length(delta);
    p.xy += pointer.z * delta/max(d,1.) * (1.-smoothstep(0.,132.,d)) * (1.5+72.*wind+3.*noise.x);

    // A staggered vortex gathers into the face, followed by the loose halo.
    float delay = .28*noise.y + .26*(portrait.y*.001) + .33*wind;
    float enter = smoothstep(delay,delay+1.12,time);
    float gather = motion*(1.-enter)*(1.-smoothstep(0.,.32,descent));
    if (gather > 0.) {
      float ring = floor(noise.z*5.);
      float angle = noise.x*5.2 + ring*1.25664 + enter*1.45 + time*1.5;
      float radius = 18.+noise.x*(415.+19.*ring)+fract(noise.z*5.)*61.;
      vec2 ribbon = rotation(angle)*vec2(radius,0.);
      ribbon += (noise.yz-.5)*vec2(40.,46.)*(.35+noise.x*1.9);
      ribbon.x += 110.*gather;
      ribbon.y *= .77;
      p.xy = mix(rotation(-.72*gather)*p.xy, ribbon, gather);
    }
    pos = origin.xy + p.xy*origin.z;
    diameter = style.y*(1.+(.065+.24*wind)*flicker)*origin.z*sqrt(90000./viewport.w);
    float scan = sin(p.x*.009+p.y*.006-clock*1.5);
    float value = clamp(style.x+.022*flicker+.08*smoothstep(.85,1.,scan)*motion,0.,.9999)*8.;
    int i = int(value);
    color = mix(palette[i],palette[i+1],fract(value));
    // In daylight the paper shows through the finest dots. Against a dark
    // surface the dots themselves must carry the highlights.
    if (darkMode && style.z >= 0.) {
      diameter *= 1.+smoothstep(.10,.60,style.x)*(1.-wind);
      // The shadow tones (hair, beard) sink toward the page, as the dark ink stands out on paper, so the lit face carries the contrast.
      color *= mix(.42,1.,smoothstep(.06,.5,style.x));
    }
    if (style.z < 0.) {
      float sweep = (p.x+.51*p.y+pointer.z*pointer.x*.29)/780.+.53;
      float glint = exp(-pow(abs(sweep-fract(clock*.158)*2.+.6)*24.,2.));
      if (style.z < -2.5) {
        color = mix(vec3(.32,.85,1.),vec3(1.),.36+.48*glint+.17*flicker);
      } else if (style.z < -1.5) {
        float reflection = smoothstep(377.,493.,portrait.y+portrait.x*.07-33.);
        if (darkMode) color = vec3(.015,.04,.19)+style.x*vec3(.1,.36,.84);
        color = mix(color,vec3(.015,.34,1.),reflection*(.56+.33*noise.x));
        color = mix(color,vec3(.21,.96,1.),glint*(.34+.36*noise.y));
      } else {
        vec3 frame = darkMode ? vec3(.02,.055,.21) : palette[0];
        color = mix(frame,vec3(.52,.87,1.),smoothstep(.13,.44,style.x));
      }
    }
    alpha = (1.-.53*wind)*(1.-.72*gather)*mix(1.,smoothstep(0.,.32,time+.07),gather);
    alpha *= 1.-gather*smoothstep(.84,1.,noise.x);
    alpha *= 1.-smoothstep(433.,505.,abs(p.y));
    alpha *= 1.-smoothstep(395.,552.,abs(p.x));
    alpha *= mix(1.,legibility(pos,actions),smoothstep(.01,.15,wind));
    float height = (pos.y+(1.-motion)*(viewport.y-waterline))/viewport.y;
    alpha *= smoothstep(.087,.135,height)*(1.-smoothstep(.857,.927,height));
  }

  if (descent > 0. && impactStage.y < 1.) {
    float cols = viewport.w<60000. ? 200. : 300.;
    float u = (mod(id,cols)+.5)/cols;
    float row = floor(id/cols);
    float v = (row+.5)*cols/viewport.w;
    vec2 uv = projectPoint(u,v,clock);
    uv.y += .093*change*sin(uv.x*7.+change*8.);
    vec2 target = panel.xy+uv*panel.zw;
    // Curl into three strands, then soften them into the liquid surface.
    float enter = smoothstep(.025+.16*noise.y,.37+.04*noise.y,descent);
    float leave = smoothstep(.46+.16*noise.y,.84+.16*noise.y,descent);
    float flow = enter*(1.-leave);
    float size = min(origin.z*1000.,panel.z);
    float lane = floor(noise.z*3.);
    float thread = fract(noise.z*3.)-.5;
    float feather = smoothstep(.23,.5,abs(noise.x-.5));
    float a = noise.x*7.4+lane*2.0944+thread*.46-clock*1.3-descent*7.;
    float radius = size*(.22+.078*thread+.035*noise.y)*(1.-.54*feather);
    float spread = noise.y>.925 ? .14 : .01+.1*feather;
    vec2 center = mix(origin.xy,panel.xy,descent);
    center.y -= .17*viewport.y*flow;
    vec2 strand = center+vec2(radius*sin(a)+size*spread*sin(287.*phase),(noise.x-.5)*.78*viewport.y);
    strand.y += size*spread*thread;
    pos = mix(mix(pos,strand,enter),target,leave);
    float depth = cos(a)*.5+.5;
    color = mix(color,mix(palette[2],palette[6],depth),flow*.6);
    diameter = mix(diameter,max(1.4,size*.0039)*(.52+depth),flow);
    float glint = smoothstep(.73,1.,sin(u*8.-clock*1.9+9.*v));
    vec3 light = mix(vec3(.61,.88,1.),vec3(1.),.2+.72*glint);
    color = mix(color,light,max(leave,.85*smoothstep(-32.,0.,pos.y-waterline)));
    float dense = mod(row,4.)<1. ? 1. : .02;
    float dotSize = clamp(panel.z/cols,1.65,3.)*(.58+.4*glint);
    diameter = mix(diameter,dotSize,leave);
    float mask = (1.-smoothstep(.41,.68,abs(uv.y)))*smoothstep(-.77,-.31,uv.x);
    alpha = mix(alpha*(1.-flow*.56)*(1.-flow*feather), dense*(.28+.42*glint+.11*flicker)*mask, leave);
    float heading = smoothstep(.0,.064,abs((pos.y-waterline)/viewport.y-.074));
    if (panel.x/viewport.x < .6 || pos.x > .785*viewport.x) alpha *= heading;
  }
  if (impactStage.y > 0.) journeyPoint(id,noise,pos,color,diameter,alpha);
  gl_Position = vec4((pos/viewport.xy*2.-1.)*vec2(1.,-1.),0.,1.);
  float pixels = diameter*viewport.z;
  gl_PointSize = max(1.4,pixels);
  ink = vec4(color,alpha*smoothstep(0.,1.25,pixels));
  // Invisible points still rasterize and blend a sprite; outside the clip volume they are dropped before that.
  if (ink.a < .001) gl_Position = vec4(2.,2.,2.,1.);
}
