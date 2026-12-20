import fragment from './specular.glsl?raw';
import {Pressure,pressureSize} from './pressure';

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 pos = vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
  gl_Position = vec4(pos * 2. - 1.,0.,1.);
  uv = vec2(pos.x,1.-pos.y);
}`;

function material(gl:WebGL2RenderingContext, image:HTMLImageElement, map:HTMLImageElement) {
  const program=gl.createProgram();
  if (!program) return;
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const lamp=gl.getUniformLocation(program,'lamp');
  const plates=[image,map];
  const textures: WebGLTexture[]=[];
  for (const [index,key] of ['photograph','reflectMap','pressure'].entries()) {
    const texture=gl.createTexture();
    if (!texture) return;
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    textures.push(texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if (index<2) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plates[index]);
    } else {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,pressureSize,pressureSize,0,gl.RG,gl.UNSIGNED_BYTE,null);
    }
    gl.uniform1i(gl.getUniformLocation(program,key),index);
  }
  if (gl.getError()!==gl.NO_ERROR) return;
  return {
    draw(waves:Pressure,x:number,y:number,power:number,speed:number) {
      waves.upload(gl,textures[2]);
      gl.uniform4f(lamp,x,y,power,speed);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    destroy() {
      textures.forEach(texture=>gl.deleteTexture(texture));
      gl.deleteProgram(program);
    },
  };
}

// Keep the developed, sharp still underneath the material for every frame.
// Only the changed light is composited during the short life of a stroke.
export async function prepareLight(piece: HTMLElement, signal: AbortSignal, fallback: () => void) {
  if (signal.aborted) return;
  const canvas=document.createElement('canvas');
  canvas.className='reflected-light';
  // Check the renderer before paying for the reflection map or a large surface.
  canvas.width=canvas.height=1;
  const gl=canvas.getContext('webgl2',{
    alpha:true, antialias:false, depth:false, stencil:false,
    premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power',
  });
  if (!gl) return;
  const img=piece.querySelector('img')!;
  const map=new Image();
  map.fetchPriority='low';
  map.src='/glass/arches-reflect.avif';
  await Promise.all([map.decode(),img.decode()]);
  if (signal.aborted || gl.isContextLost()) return;
  const size=Math.max(480,Math.min(1280,Math.round(piece.offsetWidth*Math.min(1.25,devicePixelRatio))));
  canvas.width=canvas.height=size;
  gl.viewport(0,0,size,size);
  const surface=material(gl,img,map);
  if (!surface) return;
  const waves=new Pressure();
  let x=.6, y=.52, u=x, v=y;
  let frame=0, time=0, last=0, accumulator=0;
  let energy=0, speed=0, delta=0, pending=false, alive=true;
  let samples=0, slow=0;
  const stop=()=>{
    if (!alive) return;
    if (frame) cancelAnimationFrame(frame);
    frame=0;
    alive=false;
    signal.removeEventListener('abort',stop);
    piece.removeAttribute('data-lit');
    canvas.remove();
    surface.destroy();
  };
  signal.addEventListener('abort',stop,{once:true});
  canvas.addEventListener('webglcontextlost',()=>{
    stop();
    fallback();
  },{once:true,signal});
  piece.append(canvas);
  const draw=(now:number)=>{
    const dt=Math.min(50,Math.max(1,now-time));
    time=now;
    const age=Math.max(0,now-last);
    if (!alive || age>1420) {
      frame=0;
      canvas.hidden=true;
      piece.removeAttribute('data-lit');
      waves.clear();
      return;
    }
    // Watch the actual presentation interval. Reduce only this layer if a
    // hardware or software driver struggles to keep up.
    if (++samples>6 && dt>34) slow++;
    if (samples===26 && slow>8) {
      const next=Math.min(680,size);
      canvas.width=canvas.height=next;
      gl!.viewport(0,0,next,next);
    }
    const ease=1-Math.exp(-dt/85);
    if(pending) {
      const strength=Math.min(.52,delta*4.4);
      waves.press(u,v,strength);
      speed=Math.min(1,speed+strength);
      delta=0;
      pending=false;
    }
    // Fixed simulation steps with a three-step ceiling for a suspended frame.
    accumulator+=dt;
    while(accumulator>=1000/60) {
      accumulator-=1000/60;
      waves.step();
    }
    x+=(u-x)*ease;
    y+=(v-y)*ease;
    speed*=Math.exp(-dt/170);
    energy+=((age<220 ? .94 : 0)-energy)*(1-Math.exp(-dt/(age<220?85:216)));
    const reach=1-Math.exp(-Math.min(1100,age)*.003);
    surface.draw(waves,x+.071*reach,y-.06*reach,energy,speed);
    frame=requestAnimationFrame(draw);
  };
  return (nextX:number,nextY:number,press=false)=>{
    if(!alive || signal.aborted) return;
    last=performance.now();
    if (!frame) {
      canvas.hidden=false;
      piece.setAttribute('data-lit','');
      energy=0;
      time=last-16;
      accumulator=0;
      x=nextX-.13;
      y=nextY-.072;
      delta=.056;
      u=nextX;
      v=nextY;
      frame=requestAnimationFrame(draw);
    }
    delta+=press ? .154:Math.hypot(nextX-u,nextY-v);
    pending=true;
    u=nextX;
    v=nextY;
  };
}
