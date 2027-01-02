#version 300 es
precision highp float;
in vec3 P,N,local;
flat in int part;
uniform sampler2D seal;
out vec4 colour;

float windowLight(vec3 r, vec3 axis, float width, float blur) {
  return 1.-smoothstep(width,width+blur,abs(dot(r,normalize(axis))));
}

vec3 studio(vec3 r,float rough) {
  vec3 sky=vec3(.033,.046,.069);
  float east=windowLight(r,vec3(1.,-.21,-.23),.12,.12+rough);
  float white=windowLight(r,vec3(-.5,1.,-.29),.07,.035+rough);
  float top=windowLight(r,vec3(.24,1.,.72),.24,.15+rough);
  float side=windowLight(r,vec3(.96,.2,.74),.045,.03+rough);
  sky+=east*vec3(.54,.68,.93)+white*vec3(1.)+top*vec3(.39,.53,.72)+side*vec3(.86,.94,1.);
  sky+=vec3(.19,.22,.28)*smoothstep(.23,.98,r.y);
  sky+=vec3(.8,.018,.047)*windowLight(r,vec3(.86,-.4,.26),.01,.015+rough);
  return sky;
}
void main() {
  vec3 n=normalize(N);
  vec3 view=normalize(vec3(0.,0.,8.7)-P);
  float edge=pow(1.-max(0.,dot(view,n)),4.);
  vec3 r=reflect(-view,n);
  vec3 sampleAt=fract(floor(local.xyz*345.)*vec3(.1531,.2137,.1871));
  sampleAt+=dot(sampleAt,sampleAt.yzx+32.71);
  float grain=fract((sampleAt.x+sampleAt.y)*sampleAt.z)-.5;
  vec3 chrome=studio(r,.025);
  vec3 c=chrome;
  if (part==0) {
    bool front=local.z>0.;
    vec2 p=vec2(front ? local.x : -local.x, -local.y-.27);
    vec2 uv=vec2(p.x*.988+.5,(p.y+1.)*.5);
    vec4 stamp=texture(seal,uv+vec2(0.,front?-.25:.25));
    float foil=(abs(p.y)<.497) ? stamp.a : 0.;
    vec3 plastic=vec3(.038,.052,.085)+vec3(.035,.059,.09)*smoothstep(-.97,.15,local.y);
    float shade=smoothstep(.2,.94,dot(n,normalize(vec3(-.39,.52,.85))));
    c=plastic*(.62+.48*shade)+studio(r,.25)*(.094+.33*edge)+grain*.038;
    c+=.055*windowLight(r,vec3(.17,1.,.08),.04,.16);
    c=mix(c,stamp.rgb*(.84+chrome*.52),foil);
  } else if(part==1) {
    c=vec3(.65,.006,.025)+chrome*vec3(.7,.18,.19);
  } else if(part==2 || part==5 || part==6) {
    c=vec3(.15,.17,.2)+.84*chrome+.18*edge+grain*.024;
  } else if(part==3) {
    c=vec3(.016,.022,.039)+chrome*.19;
  } else if(part==4) {
    c=vec3(.058,.095,.17)+chrome*(.3+.62*edge);
  }
  colour=vec4(c,1.);
}
