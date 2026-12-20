// A small alpha preview can sit on the paper in the directory.
// The full plate follows the dark background of the city heading.
import { mkdir, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
const input = resolve('cook/checkpoints/local/street');
const dir = resolve('public/streets');
const selected=new Set(process.argv.slice(2));
const list=(await readdir(input)).filter(f=>f.endsWith('-final.png'));
await mkdir(dir,{recursive:true});
sharp.concurrency(2);
for (const file of list) {
  const name=file.replace('-final.png','');
  if(selected.size && !selected.has(name)) continue;
  const frame=sharp(resolve(input,file));
  const sizes=[];
  for (const width of [180,480,800,1480]) {
    const scaled=frame.clone().resize(width);
    const info=await scaled.webp({quality:width<=480?84:88,smartSubsample:true,effort:6})
      .toFile(resolve(dir,name+'-'+width+'.webp'));
    sizes.push(info.size);
  }
  console.log(name,sizes);
}
