// Supply local JPEGs from the two sources listed in assets/production-manifest.md.
// Keep downloaded originals out of public/ and out of the repository.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const folder = process.argv[2];
if (!folder) throw Error('Pass a local directory with the original 2400 px JPEG downloads.');

async function original(id, expected) {
  const bytes = await readFile(resolve(folder, id + '.jpg'));
  if (createHash('sha256').update(bytes).digest('hex') !== expected) throw Error('Unexpected source for ' + id);
  return sharp(bytes);
}
const valley = await original('sZXjKxZ2Diw', 'cd65de2fb7ee706de65bb89e37e17815f2793e10aaf9871d0f540a8a1d3640c6');
const building = await original('-ms0AAvyOS4', 'b4074ff494c513c887e27044683c15371288ef491d535895dc2139626ba4c850');
const detail = building.clone().extract({left:330,top:1920,width:1200,height:1280});

async function publish(photo, name, width, height, position='centre') {
  const crop = photo.clone().resize(width, height, {position});
  const path = 'public/images/' + name;
  const close = name.startsWith('window-');
  await crop.clone().webp({quality:close ? 84 : 85, effort:close || name.endsWith('portrait') ? 4 : 5}).toFile(path + '.webp');
  await crop.clone().avif({quality:close ? 62 : 61, effort:close || name.endsWith('portrait') ? 4 : 5}).toFile(path + '.avif');
}
for (const width of [640,960,1440,1920,2400]) await publish(valley, 'valley-' + width, width);
await publish(valley, 'valley-portrait', 884, 1326);
await publish(building, 'residence-wide', 1200, 1480, 'bottom');
await publish(building, 'residence-compact', 800, 610, 'bottom');
await publish(detail, 'window-wide', 1200, 1280);
await publish(detail, 'window-compact', 800, 540);
