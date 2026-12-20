// Inspect pairs side by side. The summary points to places to review, without
// treating a changed image as either a success or a failure.
import {readFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import sharp from 'sharp';
import {lab,routes,save} from './preview-audit.mjs';

const [before='draft',after='one'] = process.argv.slice(2);
if (![before,after].every(s=>/^[a-z0-9-]+$/.test(s))) throw Error('Unknown editions');
const root=resolve(lab,'review');
const get=async id=>JSON.parse(await readFile(resolve(root,id,'pages.json'),'utf8')).pages;
const a=await get(before), b=await get(after);
if(a.length!==b.length || a.length!==routes.length*2)throw Error('Capture both sizes of all pages first');
const out=resolve(root,before+'-'+after);
await mkdir(out,{recursive:true});
const report=[];
async function panel(edition,page,width) {
  const name=page.width+'-'+page.id+'-full.webp';
  return sharp(resolve(root,edition,name)).resize(width).removeAlpha().raw().toBuffer({resolveWithObject:true});
}
for(const next of b){
  const old=a.find(p=>p.id===next.id && p.width===next.width);
  const w=next.width===390?228:520;
  const [left,right]=await Promise.all([panel(before,old,w),panel(after,next,w)]);
  const diff=[];
  for(let j=0;j<Math.min(left.info.height,right.info.height);j++){
    let changed=0;
    for(let x=0;x<w;x++){
      const i=3*(j*w+x);
      const distance=[0,1,2].reduce((d,k)=>d+Math.abs(left.data[i+k]-right.data[i+k]),0);
      if(distance>60)changed++;
    }
    if(changed>w*.01)diff.push(Math.round(j*next.width/w));
  }
  const name=next.width+'-'+next.id;
  const row={name,hBefore:old.full,hAfter:next.full,changedRows:diff.length,first:diff[0],last:diff.at(-1)};
  report.push(row);
  if (diff.length || next.full!==old.full) {
    console.log(name,next.full-old.full,'px height change. Inspect y',row.first,'to',row.last);
    const clips=[left,right].map(({data,info},i)=>({input:data,raw:{width:w,height:info.height,channels:3},left:(w+6)*i,top:0}));
    await sharp({create:{width:w*2+6,height:Math.max(left.info.height,right.info.height),channels:3,background:'#6e717b'}})
      .composite(clips).webp({quality:89}).toFile(resolve(out,name+'.webp'));
  }
}
await save(resolve(out,'sweep.json'),report);
console.log(report.length,'paired views. Inspect individual pages at 1:1 from the original folders.');
