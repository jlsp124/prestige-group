// Transparent orthographic studio plates. Text and choices stay in HTML.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const out='public/passes';
await mkdir(out,{recursive:true});
for(const face of ['tenant','staff','contractor']) {
  for(const w of [240,520]){
    const frame=sharp('cook/checkpoints/local/badge/'+face+'-final.png');
    const info=await frame.resize(w).webp({quality:88,effort:6,smartSubsample:true})
      .toFile(out+'/'+face+'-'+w+'.webp');
    console.log(face,w,info.size);
  }
}
