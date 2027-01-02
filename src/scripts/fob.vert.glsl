#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in float surface;
uniform vec3 pose;
out vec3 P, N, local;
flat out int part;
mat2 rotate(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
  part=int(surface+.5);
  local=point;
  vec3 q=point;
  vec3 n=normal;
  mat2 thrust=rotate(pose.x);
  mat2 twist=rotate(-pose.y);
  mat2 tilt=rotate(pose.z);
  q.xz=twist*q.xz;
  n.xz=twist*n.xz;
  if (part<6) {
    q.y-=.61;
    q.yz=tilt*q.yz;
    n.yz=tilt*n.yz;
    q.xy=thrust*q.xy;
    n.xy=thrust*n.xy;
    q.y+=.61;
  }
  P=q;
  N=n;
  gl_Position=vec4(q.xy/1.16,-q.z*.6,1.-q.z*.115);
}
