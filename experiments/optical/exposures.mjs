// Both exposures come from one scene at the same aspect and field of view.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const dir='public/entrance';
await mkdir(dir,{recursive:true});
for(const exposure of ['day','night']) {
  const frame=sharp('cook/checkpoints/local/entrance/'+exposure+'-final.png');
  const {width,height}=await frame.metadata();
  if (width!==1920 || height!==1200) throw new Error('Expected a full entrance view');
  for (const w of [560,1000,1760]) {
    const info=await frame.clone().resize(w)
      .webp({quality:88,smartSubsample:true,effort:6})
      .toFile(dir+'/'+exposure+'-'+w+'.webp');
    console.log(exposure,w,info.size);
  }
}
