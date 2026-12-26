// Turn the four street classes into a studio material. The engraving
// uses only projected line geometry. No place labels or street names.
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const dir = resolve('cook/checkpoints/local/street');
const streetDir = resolve('public/streets');
await mkdir(streetDir,{recursive:true});
const names = new Set(process.argv.slice(2));
const ids = (await readdir(dir)).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5));
for(const id of ids) {
  if(names.size && !names.has(id))continue;
  const data=JSON.parse(await readFile(resolve(dir,id+'.json'),'ascii'));
  const dense=['edmonton','saskatoon','regina'].includes(id);
  const widths = dense?[1.35,2.4,3.8,5.6]:[1.75,3.2,4.8,7.2];
  const colours=['#59697e','#95a4ba','#d4e3ef','#ff4b52'];
  const art=data.map((d,i)=>d?`<path stroke="${colours[i]}" stroke-width="${widths[i]}" d="${d}" />`:'').join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2000" width="3000" height="3000"><rect width="2000" height="2000" fill="#060911"/><g stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</g></svg>`;
  const map=sharp(Buffer.from(svg));
  await map.clone().resize(440).png().toFile(resolve(dir,id+'-proof.png'));
  await map.png({compressionLevel:3}).toFile(resolve(dir,id+'.png'));
  // The active site uses a flat, north-up print. Keep the four source
  // classes distinct even on the small preview in the city directory.
  for (const width of [180,480,800,1480]) {
    const height=width*.8;
    const stroke=dense?[1.7,2.9,4.4,5.9]:[2.1,3.8,5.6,7.7];
    const ink=['#354558','#6f849b','#c3cdd8','#f46568'];
    const factor=Math.max(1,Math.sqrt(1100/width));
    const roads=data.map((d,i)=>d?
      `<path stroke="${ink[i]}" stroke-width="${(stroke[i]*factor).toFixed(2)}" d="${d}"/>`:'').join('');
    const print=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 200 2000 1600" width="${width*2}" height="${height*2}">
      <rect y="200" width="2000" height="1600" fill="#0c1420"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">${roads}</g>
    </svg>`;
    const info=await sharp(Buffer.from(print)).resize(width).webp({quality:width<500?85:87,effort:5})
      .toFile(resolve(streetDir,id+'-'+width+'.webp'));
    console.log(id,width,info.size);
  }
}
