// Existing cleared-for-review crops. Keep their original framing and stock credits.
import sharp from 'sharp';
for (const key of ['equipment','station','operator','worksite']) {
  const out = 'public/images/'+key+'-thumb.webp';
  const info = await sharp('public/images/'+key+'-compact.webp').resize(366).webp({quality:80,effort:6}).toFile(out);
  console.log(out,info.width,info.height,info.size);
}
for (const key of ['equipment-wide','night-wide','night-compact']) {
  const out = 'public/images/'+key+'.avif';
  const info = await sharp('public/images/'+key+'.webp').avif({quality:49,effort:6}).toFile(out);
  console.log(out,info.width,info.height,info.size);
}
