import fragment from './glass.frag?raw';

const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(2.*p-1.,0.,1.);
}`;

export async function opticalLight(canvas: HTMLCanvasElement, lens: HTMLImageElement, light: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', {
    alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power',
    preserveDrawingBuffer:true, failIfMajorPerformanceCaveat:true
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  const parallel=gl.getExtension('KHR_parallel_shader_compile');
  gl.linkProgram(program);
  // Keep the progress lights and all controls responsive on a cold GPU.
  if (parallel) {
    while (!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)) {
      if (gl.isContextLost() || !canvas.isConnected) return;
      await new Promise<void>(resume=>requestAnimationFrame(()=>resume()));
    }
  }
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('The lens shader is unavailable.');
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program,name);
  [lens,light].forEach((image,i)=>{
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(uniform(i?'reflector':'face'),i);
  });
  const [pointer,lamps,reveal,travel,drift,preview]=['pointer','lamps','reveal','travel','drift','preview'].map(uniform);
  let size=0;
  return (scale:number,x:number,y:number,count:number,exposure:number,beam:number,scroll:number,peek:number) => {
    if (size!==scale) {
      size=scale;
      canvas.width=canvas.height=scale;
      gl.viewport(0,0,scale,scale);
    }
    gl.uniform2f(pointer,x,y);
    gl.uniform1f(lamps,count);
    gl.uniform1f(reveal,exposure);
    gl.uniform1f(travel,beam);
    gl.uniform1f(drift,scroll);
    gl.uniform1f(preview,peek);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
