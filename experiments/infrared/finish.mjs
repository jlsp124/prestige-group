// Grade original linear-light Blender studies for a dark surround. No site runtime dependencies.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const [source, folder, name, ...sizes] = process.argv.slice(2);
await mkdir(folder, { recursive: true });
const {data, info:{ width:n }}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const bloom=Buffer.alloc(n*n);
for(let i=0; i<n*n; i++){
  const j=i*4;
  bloom[i]=Math.max(0,data[j]-Math.max(data[j+1],data[j+2])*1.1);
}
async function glow(fraction){
  return sharp(bloom, {raw:{width:n,height:n,channels:1}}).greyscale().blur(n*fraction).raw().toBuffer();
}
const near=await glow(.011);
const far=await glow(.037);
for(let i=0; i<n*n; i++){
  const j=i*4;
  const y=Math.floor(i/n)/n;
  const shade=1-.43*Math.pow(Math.max(0,1-y*4),2);
  const strength=near[i]*.51+far[i]*1.57;
  for(let k=0;k<3;k++){
    const value=data[j+k]*shade;
    data[j+k]=Math.min(255,value+(255-value)/255*strength*[1,.026,.109][k]);
  }
}
for(const s of sizes){
  const size=Number(s);
  await sharp(data,{raw:{width:n,height:n,channels:4}}).resize(size)
    .webp({quality:91,alphaQuality:96,effort:5,smartSubsample:true})
    .toFile(join(folder,name+'-'+s+'.webp'));
}
