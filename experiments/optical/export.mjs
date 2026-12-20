// Repackage local art for the browser. No external services, credentials or uploads.
import sharp from 'sharp';
import { mkdir, copyFile, stat } from 'node:fs/promises';
import { resolve, relative } from 'node:path';

const finalDir = resolve('cook/checkpoints/local/final-studio');
const images = resolve('public/images');
const glass = resolve('public/glass');
const flags = new Set(process.argv.slice(2));
const use = flag => flags.size===0 || flags.has(flag);
sharp.concurrency(3);

async function encode(source, dest, width, quality, avif = false) {
  const path = dest + (avif ? '.avif' : '.webp');
  const image = sharp(source).resize({width, withoutEnlargement:true});
  const options = avif
    ? image.avif({quality, effort:6, chromaSubsampling:'4:4:4'})
    : image.webp({quality,effort:6,smartSubsample:true});
  const {width:w, height:h, size} = await options.toFile(path);
  console.log(relative('.',path), w, h, size);
}
if (use('plan')) {
  const folder=resolve('public/plan');
  await mkdir(folder,{recursive:true});
  for (const id of ['cable','camera','door','base']) {
    const source=resolve('cook/checkpoints/local/plan',id+'-final.png');
    // Composite the Cycles shadow catcher against the site's paper colour.
    // The uncompressed RGBA plates stay in the private render directory.
    for(const w of [750,1400]) {
      const info=await sharp(source).flatten({background:'#f0f0ec'})
        .resize(w,Math.round(w*.84)).webp({quality:82,effort:5,smartSubsample:true})
        .toFile(resolve(folder,id+'-'+w+'.webp'));
      console.log(id,w,info.size);
    }
  }
}
if (use('identity')) {
  const masters = resolve('cook/checkpoints/local/identity');
  await mkdir(glass,{recursive:true});
  await mkdir('public/share',{recursive:true});
  await mkdir('assets/identity/optical',{recursive:true});
  const master = resolve(masters,'master.png');
  await sharp(master).resize(420).png().toFile('public/share/shield.png');
  await sharp(master).png().toFile('assets/identity/optical/Prestige-glass.png');
  for (const [id,name] of [['master','shield'],['second','shield-lit']]) {
    const {size} = await sharp(resolve(masters,id+'.png')).resize(126).webp({quality:93,alphaQuality:100,effort:6}).toFile(resolve(glass,name+'.webp'));
    console.log(name,size);
  }
}
if (use('scenes')) {
  for(const id of ['day','operator']) {
    for(const crop of ['wide','compact']) {
      const file=id+'-'+crop+'.webp';
      await copyFile(resolve('experiments/infrared/retired',file), resolve(images,file));
    }
  }
  const after = resolve('cook/checkpoints/local/after-hours.png');
  await encode(after,resolve(images,'apartment-wide'),1536,88);
  await encode(after,resolve(images,'apartment-compact'),852,88);
  await encode(after,resolve(images,'apartment-wide'),1536,63,true);
  await encode(after,resolve(images,'apartment-compact'),852,62,true);
  await encode(resolve('public/optics/property.webp'),resolve(images,'property-compact'),800,86);
}
if (use('intercom')) {
  const source = resolve('cook/checkpoints/local/intercom/turn-still.png');
  for(const [label,width] of [['wide',1584],['compact',792]]) {
    await encode(source,resolve(images,'intercom-'+label),width,84);
    await encode(source,resolve(images,'intercom-'+label),width,59,true);
  }
}
if (use('reflection')) {
  await mkdir(glass,{recursive:true});
  for (const id of ['arches','turn']) {
    const source = resolve('cook/checkpoints/local/bake',id+'-reflect.png');
    // Store directions in the first two channels. Chroma subsampling would
    // bleed values between opposing faces along the roll of the bevel.
    const info=await sharp(source).resize(1080).avif({quality:80,chromaSubsampling:'4:4:4',effort:5})
      .toFile(resolve(glass,id+'-reflect.avif'));
    console.log(id,info.size);
  }
}
if (use('lights')) {
  await mkdir(glass,{recursive:true});
  for(const id of ['infrared','glint']) {
    const source=resolve(finalDir,id+'.png');
    await encode(source,resolve(glass,id),id==='infrared'?650:900,85);
  }
}
if (use('return')) {
  await mkdir(glass,{recursive:true});
  const source=resolve(finalDir,'turn.png');
  for(const width of [720,1080,1440,1920,2400]) {
    await encode(source,resolve(glass,'return-'+width),width,width<1080?82:80);
    await encode(source,resolve(glass,'return-'+width),width,67,true);
  }
}
if (use('arches')) {
  await mkdir(glass,{recursive:true});
  const source=resolve(finalDir,'arches.png');
  await stat(source);
  for(const width of [640,960,1440,1920,2400]) {
    await encode(source,resolve(glass,'arches-'+width),width,91);
    await encode(source,resolve(glass,'arches-'+width),width,69,true);
  }
}
