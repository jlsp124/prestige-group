import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
const shots = [
  "stack --label s1",
  "arc --light rim --tilt 38 --roll 26 --label a1",
  "halo --light haze --tilt 32 --roll -58 --label h1",
  "vault --light east --tilt 26 --roll 74 --label v1 --size 550 --samples 6 --signal .7",
  "fin --light north --tilt 28 --roll 67 --label f1 --size 550 --samples 6 --signal .7",
  "pane --light east --tilt 28 --roll 110 --label p1 --size 550 --samples 6 --signal .7",
  "portal --light gallery --roll 85 --tilt 37 --label t1 --size 540 --samples 6 --signal .67 --fog .07 --bloom .095 --rough .012",
  "signal --light gallery --roll 75 --tilt 64 --turn 26 --scale 3.6 --dz .65 --label t4 --size 540 --samples 6 --signal .67 --fog .07 --bloom .095 --rough .012",
  "wave --light gallery-low --roll 110 --tilt 41 --scale 4 --dz .5 --label t5 --size 540 --samples 6 --signal .67 --fog .07 --bloom .095 --rough .012",
  "signal --light east --roll 117 --tilt 65 --turn -7 --scale 4.4 --dz .4 --dx -.58 --label q3 --lens 52 --size 628 --samples 8 --rough .012 --fog .033 --signal 1.05 --bloom .134",
  "wave --light gallery-low --roll 123 --tilt 45 --turn -5 --scale 4.65 --dz .4 --dx -.3 --dof .4 --focus -.7 --label q6 --lens 52 --size 628 --samples 8 --rough .012 --fog .033 --signal 1.05 --bloom .134",
  "wave --light north --roll 112 --tilt 32 --turn -10 --scale 4.9 --dz .22 --dx -.53 --label q8 --lens 52 --size 628 --samples 8 --rough .012 --fog .033 --signal 1.05 --bloom .134"
];
const labels = ['A · Parallel lenses', 'B · Annular step', 'C · Four rings', 'D · Round ends', 'E · Fan', 'F · Soft corners', 'G · Portal', 'H · Nested bend', 'I · Offset guides', 'J · Side light', 'K · Defocus', 'L · North light'];
const layers = [];
const folder = 'cook/checkpoints/local/studio';
const blender = process.argv[2];
const width = 400;
const height = 458;
await mkdir('docs/optical/studies',{recursive:true});
for(const [index,shot] of shots.entries()) {
  const parts = shot.split(' ');
  const id = parts[parts.indexOf('--label')+1];
  const filename = folder+'/'+id+'.png';
  if (blender) execFileSync(blender,['-b','--factory-startup','--disable-autoexec','--python-exit-code','1','--python','experiments/optical/studio.py','--', ...parts],{stdio:'inherit'});
  const left=(index%3)*width,top=Math.floor(index/3)*height;
  const light=parts.includes('--light')?parts[parts.indexOf('--light')+1]:'north';
  const heading=Buffer.from(`<svg width="${width}" height="58" xmlns="http://www.w3.org/2000/svg"><text x="20" y="34" font-family="Arial" font-size="18" fill="#f4f3f2">${labels[index]}</text><text x="380" y="34" text-anchor="end" fill="#a9b2bc" font-size="15" font-family="Arial">${light}</text></svg>`);
  layers.push({input:heading,left,top},{input:await sharp(filename).resize(width,width).png().toBuffer(),left,top:top+58});
}
await sharp({create:{width:width*3,height:height*4,channels:3,background:'#0d1016'}}).composite(layers).webp({quality:91}).toFile('docs/optical/studies/light.webp');
