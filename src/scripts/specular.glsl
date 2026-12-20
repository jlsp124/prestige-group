#version 300 es
precision highp float;

in vec2 uv;
out vec4 frag;
uniform sampler2D photograph;
uniform sampler2D reflectMap;
uniform sampler2D pressure;
uniform vec4 lamp;

float strip(float offset, float width) {
  float x = offset / width;
  return 1. / (1. + x*x*x*x);
}

void main() {
  // The map comes from the very same camera as the underlying photograph.
  // RG is a front-surface reflection vector. B identifies each bent sheet.
  vec3 field = texture(reflectMap, uv).rgb;
  float coverage = smoothstep(.17,.37,field.b);
  if (coverage == 0.) { frag = vec4(0.); return; }
  vec2 bend = field.rg * 2. - 1.;
  float sheet = clamp((field.b - .7)/.6,-.5,.5);
  vec2 slope = texture(pressure, uv).rg * 2. - vec2(256./255.);
  float energy = min(1.,length(slope)*1.9);
  vec2 delta = uv-lamp.xy;
  // Pitch the moving softbox for the viewing angle, then project a strip of
  // sky, an adjacent silver edge and a narrow red return onto each facet.
  vec2 axis = normalize(vec2(.76 + .31*(lamp.y-.45),.55+.42*(lamp.x-.48)));
  float angle = dot(bend,vec2(.078,.088)) + sheet*.096;
  float pitch = dot(delta,axis) + angle + dot(slope,vec2(.103,.081));
  float radius = dot(delta,delta);
  float spread = 1. / (1. + 13. * radius);
  float skylight = strip(pitch,.064) * .31 + strip(pitch-.09,.16)*.068;
  float line = strip(pitch-.018,.015)*.82 + strip(pitch+.064,.006)*.38;
  float edge = strip(pitch-.098,.0046) * .74;
  float wall = smoothstep(.23,.8,abs(bend.x));
  vec3 base = texture(photograph,uv).rgb;
  float material = smoothstep(.036,.64,base.g)*.94 + .35*wall;
  float core = 1./(1.+40.*radius);
  float glint = (skylight + line) * (.22 + material) * spread;
  glint += .27 * core * strip(pitch+.002,.024);
  glint += .21 * energy * (.24 + material);
  vec3 shine = mix(vec3(.48,.66,.91),vec3(1.,.985,.97),clamp(line*1.6,0.,1.)) * glint;
  shine += vec3(1.,.043,.04)*edge*spread*(.22+material);
  // A gentle, short-lived displacement stays inside the solid silhouette.
  vec2 drift = slope * (.011 + .008 * wall);
  vec3 glass = texture(photograph,uv+drift).rgb;
  float strength = max(lamp.z, energy*.85) * coverage;
  vec3 colour = glass + (1.-glass)*shine * (1.19 + .32*lamp.w);
  colour *= 1. - .25*strip(pitch+.049,.022)*spread;
  frag = vec4(colour, strength * max(energy,min(1.,(glint+edge+.07)*3.)));
}
