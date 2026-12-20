// A pierced optical fob and two interlocking rings. The surface travels in a
// continuous contour from the eyelet, over the face, and down to the band.
type P = [number,number,number];
const circle = Math.PI * 2;
const delta = (a:P,b:P):P=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const normal = ([x,y,z]:P,[a,b,c]:P):P=>{
  const l=y*c-z*b, m=z*a-x*c, n=x*b-y*a;
  const s=Math.hypot(l,m,n) || 1;
  return [l/s,m/s,n/s];
};

export function accessTag() {
  const verts:number[]=[];
  const faces:number[]=[];
  function lathe(steps:number,rows:number,material:number,fn:(u:number,v:number)=>P,flip=false) {
    const base=verts.length/7;
    for (let i=0;i<=rows;i++) for(let j=0;j<=steps;j++){
      const u=j/steps*circle, v=i/rows;
      const p=fn(u,v);
      const around=delta(fn(u+.0003,v),fn(u-.0003,v));
      const across=delta(fn(u,Math.min(1,v+.0002)),fn(u,Math.max(0,v-.0002)));
      const n=flip ? normal(across,around) : normal(around,across);
      verts.push(...p,...n,material);
      if(i>0 && j>0){
        const a=base+i*(steps+1)+j;
        faces.push(a-steps-2,a-steps-1,a, a,a-1,a-steps-2);
      }
    }
  }

  function outline(a:number,shrink:number,z:number):P{
    const s=Math.sin(a),c=Math.cos(a);
    return [(.495-shrink)*(1-.285*c)*s,-.233+(.756-shrink)*c,z];
  }
  function hole(a:number,r:number,z:number):P{
    return [r*Math.sin(a),.305+r*Math.cos(a),z];
  }

  // Centre seam, metal chassis and two hairline rebates.
  lathe(96,1,1,(u,v)=>outline(u,.002,-.023+.046*v),true);
  lathe(64,1,2,(u,v)=>hole(u,.064,-.077+.154*v));
  for (const side of [1,-1]) {
    const reverse=side<0;
    lathe(96,1,2,(u,v)=>outline(u,0,side*(.023+v*.017)),!reverse);
    lathe(96,1,3,(u,v)=>outline(u,0,side*(.04+v*.012)),!reverse);
    lathe(96,6,2,(u,v)=>{
      const a=v*Math.PI/2;
      return outline(u,.043*(1-Math.cos(a)),side*(.052+.043*Math.sin(a)));
    },!reverse);
    lathe(96,1,2,(u,v)=>outline(u,.043+.012*v,side*.095),!reverse);
    lathe(96,1,3,(u,v)=>outline(u,.055+.009*v,side*.095),!reverse);
    lathe(96,5,4,(u,v)=>{
      const a=v*Math.PI/2;
      return outline(u,.064+.026*(1-Math.cos(a)),side*(.095+.022*Math.sin(a)));
    },!reverse);
    lathe(96,8,0,(u,v)=>{
      const [a,b]=hole(u,.09,0),[x,y]=outline(u,.09,0);
      return [a+v*(x-a),b+v*(y-b),side*(.117+.008*Math.sin(Math.PI*v))];
    },reverse);
    lathe(64,5,2,(u,v)=>{
      const a=v*Math.PI/2;
      return hole(u,.064+.026*(1-Math.cos(a)),side*(.077+.04*Math.sin(a)));
    },reverse);
  }

  // A split steel keyring and a smaller perpendicular jump ring.
  lathe(196,12,6,(a,v)=>{
    const k=a*1.972+.45,b=v*circle;
    const r=.23+.015*Math.cos(b);
    return [r*Math.sin(k),.84+r*Math.cos(k),.015*Math.sin(b)+.064*(a/circle-.5)];
  },true);
  lathe(64,12,5,(a,v)=>{
    const b=v*circle,r=.175+.019*Math.cos(b);
    return [.019*Math.sin(b),.47+r*Math.sin(a),r*Math.cos(a)];
  },true);
  return {vertices:new Float32Array(verts),indices:new Uint16Array(faces)};
}
