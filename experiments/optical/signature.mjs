// The footer crops five existing original renders for the lettering.
// Keep every frame the same size and pad edges to avoid bleeding.
import sharp from 'sharp';
const stack=[
  ['glass/arches-1440.webp',.41],
  ['glass/return-1440.webp',.32],
  ['water/impact-1620.webp',.53],
  ['glass/worksheet-1520.webp',.49],
  ['optics/shield-1260.webp',.52],
];
for (const [width,height,name] of [[1176,216,'signature'],[480,88,'signature-small']]) {
  const layers=await Promise.all(stack.map(async ([file,center], i)=>{
    const {width:w,height:h}=await sharp('public/'+file).metadata();
    const crop=Math.round(w*height/width);
    const input=await sharp('public/'+file)
      .extract({width:w,height:crop,left:0,top:Math.round(center*h-crop/2)})
      .resize(width,height)
      .modulate({brightness:1.14,saturation:1.32})
      .png().toBuffer();
    return {input,left:0,top:i*height};
  }));
  const view=sharp({create:{width,height:height*layers.length,channels:3,background:'#070a10'}}).composite(layers);
  console.log(await view.clone().avif({quality:50,effort:6}).toFile('public/glass/'+name+'.avif'));
}

for(const [source,name] of [['master','shield'],['second','shield-lit']]) {
  const image='cook/checkpoints/local/identity/'+source+'.png';
  console.log(await sharp(image).resize(336).webp({quality:86,alphaQuality:95,effort:6})
    .toFile('public/glass/'+name+'-large.webp'));
}
