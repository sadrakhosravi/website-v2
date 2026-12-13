// The same particles travel between each chapter's sculpture.
layout(location=2) in vec4 earth;
uniform vec4 atlas;   // x, y, screen radius, rotation
uniform vec4 coil;    // x, y, scale, selected role
uniform vec4 journey; // section tops, then normalized arrival at each section
uniform vec2 selectorBand;
uniform vec4 copyBounds[11];

void globePoint(vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  vec3 p = earth.xyz;
  float pitch = atlas.z*sqrt(90000./viewport.w);
  if (earth.w < 1.5) {
    p.xz = rotation(atlas.w)*p.xz;
    p.yz = rotation(-.42)*p.yz;
    p.xy = rotation(-.16)*p.xy;
    float land = earth.w;
    float light = .5 + .5*dot(p,vec3(-.61,-.63,.48));
    float glow = pow(.5+.5*sin(p.x*6.-p.y*3.+time*.9),6.);
    vec3 sea = mix(vec3(.18,.35,1.),vec3(.71,.84,1.),light);
    vec3 terrain = mix(vec3(.012,.024,.38),vec3(.08,.32,1.),light*light);
    if (darkMode) {
      sea = mix(vec3(.05,.14,.46),vec3(.18,.44,.98),light);
      terrain = mix(palette[1],palette[5],light*light);
    }
    terrain += glow*vec3(.025,.15,.12);
    color = mix(sea,terrain,land);
    size = max(1.25,pitch*mix(.0105,.0158,land));
    alpha = smoothstep(-.04,.06,p.z)*mix(.42,1.,land);
    // Loose luminous particles drift just outside the silhouette.
    if (noise.y>.963) {
      p *= 1.+.14*noise.z*noise.z+.023*sin(6.*noise.x+time);
      size *= .62+noise.x;
      alpha *= .46;
    }
  } else {
    float path = earth.w-2.;
    float a = p.z - time*(.54+.27*path);
    float flare = pow(max(0.,cos(a)),460.);
    p.xy = rotation(-.51+path*1.21+.06*sin(.37*time))*(p.xy*vec2(1.31-.15*path,.27+.15*path));
    alpha = (.19+.6*flare)*smoothstep(.96,1.03,length(p.xy));
    if (earth.y>0.) alpha = .35+.65*flare;
    size = max(1.15,pitch*.005)+flare*pitch*.03;
    color = mix(palette[3],palette[5],flare);
  }
  pos = atlas.xy+p.xy*atlas.z;
}

void helixPoint(float id, vec3 noise, out vec2 pos, out vec3 color, out float size, out float alpha) {
  float rows = viewport.w<60000. ? 265. : 300.;
  float thread = mod(id,rows)/rows;
  float u = floor(id/rows)*rows/viewport.w;
  float v = fract(thread*2.)-.5;
  float phase = step(.5,thread)*PI;
  float twist = 8.6+1.28*sin(coil.w*1.72);
  float a = u*twist + time*.25 + phase + coil.w*1.46;
  float width = .52+.12*cos(2.*a+u*4.+coil.w);
  float radius = .53+v*width;
  vec3 p = vec3(radius*cos(a), (u-.5)*2.,radius*sin(a));
  p.y += .32*v*sin(a+u*3.);
  p.yz = rotation(-.39+.18*cos(.45*time+coil.w))*p.yz;
  p.xy = rotation(.38+.11*sin(.26*time)+.14*coil.w)*p.xy;
  float loose = smoothstep(.95,1.,noise.y);
  p.xy += loose*(noise.xz-.5)*.39;
  float depth = .5+.5*p.z;
  float edge = pow(abs(2.*v),7.);
  float ripple = .5+.5*cos(a*1.7-5.*v-time*.58);
  float shine = pow(ripple,6.);
  color = mix(vec3(.09,.69,1.),vec3(.96,1.,1.),clamp(.25+depth*.6+shine*.45+edge,0.,1.));
  float line = mod(floor(id/rows),3.)<1. ? 1. : .27;
  alpha = (.19+.68*depth+.43*shine+.44*edge)*line*(1.-.65*loose);
  size = max(1.25,coil.z*(.009+.005*depth+.004*edge)*sqrt(90000./viewport.w));
  pos = coil.xy+p.xy*coil.z*(1.+.08*p.z);
}

// Keep the joining stream inside a moving band, even on very tall displays.
void travel(vec3 noise, float stepAmount, float boundary, bool toDark, vec2 endPos, vec3 endColor,
            float endSize, float endAlpha, inout vec2 pos, inout vec3 color,
            inout float size, inout float alpha) {
  float t = smoothstep(noise.z*.15,.85+noise.z*.15,stepAmount);
  pos = mix(pos,endPos,t);
  color = mix(color,endColor,t);
  size = mix(size,endSize,t);
  alpha = mix(alpha,endAlpha,t);
  if (t<=0. || t>=1.) return;

  float roll = smoothstep(.0,.39,t)*(1.-smoothstep(.6,1.,t));
  float v = noise.x-.5;
  float band = floor(noise.y*3.);
  float strand = fract(noise.y*3.)-.5;
  float side = toDark ? 1. : -1.;
  float waveWidth = min(viewport.x*.38,viewport.y*.55);
  float a = v*6.+band*.48+stepAmount*5.-time*.38;
  float offset = sin(a)*.088 + strand*.081 + (noise.z-.5)*.017;
  float x = viewport.x*.5 + side*waveWidth*(v*1.36+cos(a)*.085);
  float y = boundary + viewport.y*(v*.42+offset);
  vec2 wave = vec2(x,y) + (noise.yz-.5)*waveWidth*(noise.z>.96 ? .3 : .014);
  pos = mix(pos,wave,roll);
  float beach = smoothstep(-12.,36.,pos.y-boundary);
  vec3 light = vec3(.57,.86,1.);
  vec3 dark = mix(palette[3],palette[5],.5+.5*sin(a));
  if (boundary == impactStage.x) dark = mix(palette[5],light,.65);
  vec3 inkColor = toDark ? mix(dark,light,beach) : mix(light,dark,beach);
  color = mix(color,inkColor,roll);
  size = mix(size,max(1.3,waveWidth*.0054),roll);
  float strength = .28*(1.-smoothstep(.22,.5,abs(v)));
  float clearTitle = smoothstep(.0,viewport.y*.068,abs(pos.y-boundary-viewport.y*.065));
  if (viewport.x<780. || abs(pos.x-viewport.x*.5)>viewport.x*.244) strength *= clearTitle;
  alpha = mix(alpha,strength,roll);
}

// Let the stream pass behind copy as it crosses between artworks.
float legibility(vec2 pos, vec4 bounds) {
  vec2 distanceToEdge = max(bounds.xy-pos,pos-bounds.zw);
  return .055+.945*smoothstep(-6.,25.,max(distanceToEdge.x,distanceToEdge.y));
}

void journeyPoint(float id, vec3 noise, inout vec2 pos, inout vec3 color, inout float size, inout float alpha) {
  vec2 destination;
  vec3 tint;
  float pointSize, opacity;
  if (journey.z < 1.) {
    metricPoint(noise,destination,tint,pointSize,opacity);
    float arrival = clamp((impactStage.y-.055*figure.z)/.89,0.,1.);
    travel(noise,arrival,impactStage.x,true,destination,tint,pointSize,opacity,pos,color,size,alpha);
    // Protect the project names as the stream passes through the selector.
    float clear = abs(pos.y-selectorBand.x)-selectorBand.y;
    alpha *= .035+.965*smoothstep(-2.,30.,clear);
  }
  if (journey.z > 0. && journey.w < 1.) {
    globePoint(noise,destination,tint,pointSize,opacity);
    travel(noise,journey.z,journey.x,false,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (journey.w > 0. && finale.z < 1.) {
    helixPoint(id,noise,destination,tint,pointSize,opacity);
    travel(noise,journey.w,journey.y,true,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (finale.z > 0. && aiStage.y < 1.) {
    stackPoint(id,noise,destination,tint,pointSize,opacity);
    travel(noise,finale.z,finale.x,false,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (aiStage.y > 0. && factoryStage.y < 1.) {
    brainPoint(noise,destination,tint,pointSize,opacity);
    travel(noise,aiStage.y,aiStage.x,true,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (factoryStage.y > 0. && finale.w < 1.) {
    factoryPoint(noise,destination,tint,pointSize,opacity);
    travel(noise,factoryStage.y,factoryStage.x,false,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (finale.w > 0.) {
    markPoint(noise,destination,tint,pointSize,opacity);
    travel(noise,finale.w,finale.y,true,destination,tint,pointSize,opacity,pos,color,size,alpha);
  }
  if (impactStage.y < 1. || (journey.z > 0. && journey.z < 1.) || (journey.w > 0. && journey.w < 1.) ||
      (finale.z > 0. && finale.z < 1.) || (aiStage.y > 0. && aiStage.y < 1.) ||
      (factoryStage.y > 0. && factoryStage.y < 1.) || (finale.w > 0. && finale.w < 1.)) {
    for (int i=0; i<11; i++) alpha *= legibility(pos,copyBounds[i]);
  }
}
