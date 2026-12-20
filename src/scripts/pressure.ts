// A small damped wave field carries the change in reflected light beyond
// the last pointer event. No fluid buffers at display resolution.
const N = 84;
const cells = N*N;

export class Pressure {
  private field = new Float32Array(cells);
  private previous = new Float32Array(cells);
  readonly normals = new Uint8Array(2*cells).fill(128);

  clear() {
    this.field.fill(0);
    this.previous.fill(0);
    this.normals.fill(128);
  }

  press(x:number,y:number,amount:number) {
    const u=x*N, v=y*N;
    for (let j=Math.max(1,Math.floor(v-8)); j<=Math.min(v+8,N-2); j++) {
      for (let i=Math.max(1,Math.floor(u-8)); i<=Math.min(u+8,N-2); i++) {
        const d2=(i-u)**2+(j-v)**2;
        this.field[j*N+i]+=amount*Math.exp(-d2/16);
      }
    }
  }

  step() {
    const a=this.field, b=this.previous;
    for(let y=1;y<N-1;y++) {
      const end=(y+1)*N-1;
      for(let i=y*N+1;i<end;i++) {
        const laplacian=a[i-1]+a[i+1]+a[i-N]+a[i+N]-4*a[i];
        b[i]=(a[i]+(a[i]-b[i])*.84+.36*laplacian)*.995;
      }
    }
    this.previous=a;
    this.field=b;
  }

  upload(gl:WebGL2RenderingContext,texture:WebGLTexture) {
    const f=this.field;
    const pack=(a:number)=>Math.min(255,Math.max(1,128+Math.round(74*a)));
    for(let y=1;y<N-1;y++) {
      const end=(y+1)*N-1;
      for(let i=y*N+1;i<end;i++) {
        this.normals[i*2]=pack(f[i-1]-f[i+1]);
        this.normals[i*2+1]=pack(f[i-N]-f[i+N]);
      }
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RG,gl.UNSIGNED_BYTE,this.normals);
  }
}
export const pressureSize=N;
