// Existing cleared-for-review crops. Keep their original framing and stock credits.
import sharp from 'sharp';
for (const key of ['equipment','station','operator','worksite']) {
  for (const width of [224,288,366]) {
    const out = 'public/images/'+key+'-'+(width===366?'thumb':width)+'.webp';
    const info = await sharp('public/images/'+key+'-compact.webp').resize(width)
      .webp({quality:width===366?80:width===224?81:84,effort:6}).toFile(out);
    console.log(out,info.width,info.height,info.size);
  }
}
// Trim the invisible sides on the taller service window. Keep the original
// vertical resolution so the concrete and small fittings stay sharp.
console.log(await sharp('public/images/equipment-wide.webp')
  .extract({left:180,top:0,width:1080,height:980})
  .avif({quality:49,effort:6}).toFile('public/images/equipment-window.avif'));
for (const key of ['equipment-wide','night-wide','night-compact']) {
  const out = 'public/images/'+key+'.avif';
  const info = await sharp('public/images/'+key+'.webp').avif({quality:49,effort:6}).toFile(out);
  console.log(out,info.width,info.height,info.size);
}
