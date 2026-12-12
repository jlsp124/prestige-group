/**
 * Export the original Blender lighting passes and a ready-to-use still.
 * node experiments/infrared/black-glass.mjs <render-folder> public/optics
 */
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const [source,output] = process.argv.slice(2);
await mkdir(output,{recursive:true});
const read = (file,size) => sharp(join(source,file)).resize(size).flatten({background:'#000'}).removeAlpha().raw().toBuffer();
const n = 2048;
const base=await read('noir-2048-0.png',n);
const strip=await read('strip-1536-0.png',n);
const still=Buffer.alloc(n*n*3);
const edge=(a,b,v)=>{
  const p=Math.min(1,Math.max(0,(v-a)/(b-a)));
  return p*p*(3-2*p);
};
const encode=x=>Math.min(255,Math.max(0,Math.round(x)));
for (let row=0;row<n;row++) {
  for (let col=0;col<n;col++) {
    const x=(col+.5)/n-.5,y=(row+.5)/n-.5;
    const d=Math.hypot(x,y);
    const fall=1-edge(.405,.491,d);
    const a=Math.round(Math.atan2(y,x)*9/Math.PI)*Math.PI/9;
    const u=x-.3538*Math.cos(a),v=y-.3538*Math.sin(a);
    const l=Math.hypot(u,v);
    const reflection=Math.max(0,(.32-x-y)*.6);
    const halo=111*Math.exp(-l*l*1380)+29*Math.exp(-l*l*182)+10*Math.exp(-((d-.282)**2)*3500);
    const led=1-edge(.013,.017,l);
    const hard=1-edge(.001,.009,Math.hypot(u+.0025,v+.002));
    const where=(row*n+col)*3;
    for(let j=0;j<3;j++) {
      const idx=where+j;
      const value=base[idx]*.85+strip[idx]*reflection*.54;
      base[idx]=encode(base[idx]*fall);
      strip[idx]=encode(strip[idx]*fall*(j===0?.98:1));
      still[idx]=encode(fall*(value+[1,.021,.044][j]*halo+led*[165,13,19][j]+hard*[83,102,84][j]));
    }
  }
}
async function pack(input,stem,widths,quality){
 for(const width of widths){
   const {size}=await sharp(input,{raw:{width:n,height:n,channels:3}}).resize(width).webp({quality,effort:5,smartSubsample:true}).toFile(join(output,stem+'-'+width+'.webp'));
   console.log(stem,width,size);
 }
}
await pack(base,'lens',[640,1024,1600],93);
await pack(strip,'light',[640,1120],89);
await pack(still,'still',[640,1024,1600],93);
