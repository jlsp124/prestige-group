import { accessTag } from './fob-geometry';
import fragment from './fob.frag.glsl?raw';
import vertex from './fob.vert.glsl?raw';

// Ink for the front and back, in two square regions of a single sheet.
function print() {
  const sheet=document.createElement('canvas');
  sheet.width=512; sheet.height=1024;
  const ctx=sheet.getContext('2d');
  if(!ctx) return;
  ctx.save();
  ctx.translate(256,260);
  ctx.scale(6.8,6.8);
  ctx.translate(-21,-23);
  for (const path of document.querySelectorAll('.masthead .brand__shield svg path')){
    ctx.fillStyle=path.getAttribute('fill') || '#fff';
    ctx.fill(new Path2D(path.getAttribute('d') || ''));
  }
  ctx.restore();
  ctx.textAlign='center';
  ctx.fillStyle='#e2e7f2';
  ctx.font='490 107px Onest, sans-serif';
  ctx.fillText('404',256,833);
  ctx.lineWidth=9;
  ctx.strokeStyle='#f73945';
  ctx.lineCap='round';
  for (const r of [39,65,91]){
    ctx.beginPath();
    ctx.arc(256,747,r,-2.19,-.952);
    ctx.stroke();
  }
  return sheet;
}

export function createFob(canvas:HTMLCanvasElement) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
  if (!gl) return;
  const program=gl.createProgram();
  if (!program) return;
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const coords=gl.getUniformLocation(program,'pose');
  const {vertices,indices}=accessTag();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  for (let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12);
  }
  const surface=print();
  if(!surface) return;
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST);
  if(gl.getError()!==gl.NO_ERROR) return;
  return (angle:number,twist:number,tilt:number)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    gl.uniform3f(coords,angle,twist,tilt);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
}
