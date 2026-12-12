#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragment;
uniform sampler2D face;
uniform sampler2D reflector;
uniform vec2 pointer;
uniform float lamps;
uniform float reveal;
uniform float travel;
uniform float drift;
uniform float preview;

const float PI = 3.14159265;
const float GAP = 2.0 * PI / 18.0;

float bell(vec2 xy, vec2 size) {
  vec2 d = xy / size;
  return exp(-dot(d,d));
}

mat2 spin(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

void main() {
  // Coordinates are in the forward-facing optical plane of the Blender camera.
  vec2 p = uv - 0.5;
  float r = length(p);
  float angle = atan(p.y,p.x);
  float k = floor(angle / GAP + 0.5);
  vec2 axis = vec2(cos(k*GAP),sin(k*GAP));
  vec2 local = p - .3538 * axis;
  float d = length(local);
  float stepIndex = mod(k+4.0,18.);
  float on = smoothstep(0.,1.,lamps*18.0-stepIndex);
  float heat = 1.0+.39*(1.0-smoothstep(.6,2.25,lamps*18.-stepIndex));
  float open = smoothstep(0.0,.83,reveal);
  float turn = pointer.x*.17+pointer.y*.084;
  float beam = sin(PI*travel);
  // Two exposures of the same lens. Move the specular pass, never the housing.
  vec3 solid = texture(face,uv).rgb;
  vec2 lensUV = spin(turn+.47*beam)*p;
  float sweep = mix(-.54,.57,travel);
  float incidence = bell(vec2(p.x+.27*p.y-sweep,0.),vec2(.118,1.));
  vec3 silver = texture(reflector,lensUV+.5).rgb;
  float barrel = 1.-smoothstep(.275,.311,r);
  vec3 rim = texture(reflector,uv).rgb;
  float wrap = .5+.5*cos(angle+2.32-turn*4.3+drift*.23);
  vec3 body = solid*(.66+.34*wrap)+mix(rim,silver,barrel)*(.11+.22*wrap+.69*beam*incidence);
  // A narrow rectangular source reflected in the curved crown element.
  vec2 n = p/.152;
  float nz = sqrt(max(0.,1.-dot(n,n)));
  vec2 ref = spin(.57+turn) * n * (1.13-.38*nz);
  vec2 box = ref - vec2(-.33+pointer.x*.187+beam*.28,-.39+pointer.y*.144);
  float rimlight = bell(box,vec2(.208,.037)) + .42*bell(box-vec2(.0,.081),vec2(.19,.009));
  float glint = bell(box,vec2(.085,.019))+.12*bell(box,vec2(.43,.20));
  body += (rimlight*.37+glint*(.18+beam*.66))*vec3(.93,.96,1.)*(1.-smoothstep(.122,.144,r));
  float bloom = bell(vec2(p.x+.24*p.y-sweep,0.),vec2(.052,1.));
  body += (vec3(.88,.93,1.)*.17*bloom+.45*incidence*solid)*beam*(1.-smoothstep(.32,.49,r));
  float iris = (.23+.37*lamps)*(1.-smoothstep(.25,.325,r));
  body *= max(iris,.018+.982*open);
  // Each dome contains a die, a hot core, a refracted outer lip and a faint halo.
  float die = 1.-smoothstep(.011,.016,d);
  float core = 1.-smoothstep(.0015,.0087,length(local+vec2(.0028,.002)));
  float lip = exp(-pow(abs(d-.0186)*780.,2.));
  float red = .45*exp(-d*d*1670.)+.105*exp(-d*d*216.)+.11*lip;
  float scatter = .029*exp(-pow(abs(r-.274)*68.,2.))*open;
  vec3 light = red*vec3(1.,.012,.039)+die*vec3(.72,.022,.051)+core*vec3(.32,.38,.285);
  light += (scatter+(.24*die+.09*lip)*solid.r)*vec3(1.,.025,.052);
  light *= on * heat * (1.-.32*preview);
  vec3 color = body+light;
  color *= 1.-smoothstep(.407,.492,r);
  fragment=vec4(color,1.);
}
