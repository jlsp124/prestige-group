// Package deliberately selected screenshots and films for local review.
// This lives outside public/ and dist/. No reference or client files are copied.
import { mkdir, readFile, copyFile, writeFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { lab, routes } from './preview-audit.mjs';

const [edition='nine',film='premiere'] = process.argv.slice(2);
if (![edition,film].every(name=>/^[a-z0-9-]+$/.test(name))) throw Error('Expected local edition names');
const view = resolve(lab,'review',edition);
const movies = resolve(lab,'review',film,'films');
const folder = resolve('docs/optical');
const designs = [
  ['home','Home','home'],
  ['security','Security systems','security'],
  ['monitoring','Alarm and video monitoring','monitoring'],
  ['answering','Telephone answering','answering'],
  ['worker-safety','Workforce safety','safety'],
  ['support','Customer support','support'],
  ['contact','Contact','contact'],
  ['quote','Get a quote','quote'],
  ['our-companies','Our companies','companies'],
  ['answering-locations','Answering locations','directory'],
  ['security-alarm-systems','Alarm systems'],
  ['security-video-surveillance','Security cameras','detail'],
  ['security-access-control','Access control'],
  ['monitoring-alarm-monitoring','Alarm monitoring'],
  ['monitoring-remote-video-monitoring','Remote video monitoring'],
  ['monitoring-fire-flood','Fire and water detection'],
  ['answering-live-answering','Live answering'],
  ['worker-safety-industrial-monitoring','Industrial monitoring'],
  ['answering-locations-cobourg','Cobourg'],
  ['answering-locations-edmonton','Edmonton'],
  ['answering-locations-estevan','Estevan'],
  ['answering-locations-fort-st-john','Fort St. John'],
  ['answering-locations-kamloops','Kamloops'],
  ['answering-locations-kindersley','Kindersley'],
  ['answering-locations-lloydminster','Lloydminster'],
  ['answering-locations-prince-george','Prince George'],
  ['answering-locations-regina','Regina'],
  ['answering-locations-saskatoon','Saskatoon'],
  ['answering-locations-swift-current','Swift Current'],
  ['answering-locations-vernon','Vernon','market'],
  ['missing','Page not found','missing'],
];
const actions = [
  ['menu','Services menu','/','menu'],
  ['phones','Call sheet','/','call'],
  ['provider-result','Look up Replay','/support/','support'],
  ['quote-errors','Empty worksheet','/quote/','fields'],
  ['urgent','Answering introduction','/answering/','voice'],
  ['missed','Missed check-in','/worker-safety/#check-ins','shift'],
  ['station-alert','Alarm signal','/monitoring/#alarm-alert','earth'],
  ['station-review','Video check','/monitoring/#alarm-review','earth'],
  ['station-plan','Response plan','/monitoring/#alarm-plan','earth']
];
const pageStudies = {
  home:'opening',security:'plan',monitoring:'earth',answering:'voice','worker-safety':'shift',
  support:'support',contact:'places',quote:'quote','our-companies':'emblem',
  'answering-locations':'cities','security-video-surveillance':'exposure',
  'answering-locations-vernon':'city',missing:'fob'
};
const number = i => String(i+1).padStart(2,'0');
const item = i => i===30?'Recovery':i>=18?'Cities':i>=10?'Guides':i>=5?'Customer pages':'Main pages';
const html = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const read = async name=>JSON.parse(await readFile(name,'utf8'));
const {pages,errors} = await read(resolve(view,'pages.json'));
if(errors.length || designs.length!==routes.length || pages.length!==2*routes.length) throw Error('Incomplete screenshots');
const states=resolve(lab,'states');
const stateReport=await read(resolve(states,'qa.json'));
if (stateReport.status!=='pass' || stateReport.deviceScaleFactor!==2) throw Error('Incomplete or low-resolution state captures');
const originals=resolve(lab,'states-before');
const originalReport=await read(resolve(originals,'qa.json')).catch(error=>{
  if(error.code!=='ENOENT') throw error;
  return null;
});
if (originalReport && (originalReport.status!=='pass' || originalReport.deviceScaleFactor!==2)) {
  throw Error('Check the original capture report');
}
const catalog=designs.map(([id,title,old],i)=>{
  const page=pages.find(r=>r.id===id && r.width===1440);
  const phone=pages.find(r=>r.id===id && r.width===390);
  return {id,title,group:item(i),url:page.path,study:pageStudies[id],before:Boolean(old),desktop:page.full,phone:phone.full};
});
const media = {};
const copy = async (input,name) => {
  const to=resolve(folder,name);
  await mkdir(dirname(to),{recursive:true});
  await copyFile(input,to);
};
// The original workstation has the pre-redesign captures. A later local
// checkout already contains the selected comparison JPEGs in the gallery.
// Refreshing current views must not destroy the original side of a pair.
async function baseline(mode,width,id,sourceId=id) {
  const source=resolve(originals,width+'-'+sourceId+'.jpg');
  const name='before/'+mode+'/'+id+'.jpg';
  if (!originalReport) {
    const m=await sharp(resolve(folder,name)).metadata();
    if(m.format!=='jpeg'||m.width!==width)throw Error('Invalid comparison image '+name);
    return;
  }
  await copy(source,name);
}
for(const [mode,width] of [['desktop',1440],['phone',390]]){
  media[mode]=await read(resolve(movies,mode+'-film.json'));
  // The recorder marks the successful return after the last navigation.
  // Let playback start just before the final click, including the return.
  const last = media[mode].chapters.at(-1);
  if (last.what!=='Return to Prestige Group') throw Error('Check the end of the film');
  last.ms = Math.max(media[mode].chapters.at(-2).ms+1,last.ms-2200);
  const source=resolve(movies,mode+'.mp4');
  if((await stat(source)).size!==media[mode].bytes)throw Error('Check the walkthrough export');
  await copy(source,'films/'+mode+'.mp4');
  for(const [id] of actions) {
    const name=width+'-'+id+'.jpg';
    await baseline(mode,width,id);
    await copy(resolve(states,name),'actions/'+mode+'/'+id+'.jpg');
  }
  for (const [id,,old] of designs){
    const match=pages.find(row=>row.width===width && row.id===id);
    if (!match || !routes.includes(match.path)) throw Error('Missing '+id);
    const prefix=width+'-'+id;
    await copy(resolve(view,prefix+'-full.webp'),'screens/'+mode+'/'+id+'.webp');
    await copy(resolve(view,prefix+'.webp'),'openings/'+mode+'/'+id+'.webp');
    if (old) await baseline(mode,width,id,old);
  }
}

const bundle={catalog,media,actions};
await writeFile(resolve(folder,'review-data.js'),'// Selected local review material, generated by scripts/prepare-review.mjs.\nconst reviewData = '+JSON.stringify(bundle,null,2)+';\n');

const output=resolve(folder,'sheets');
await mkdir(output,{recursive:true});
for (const mode of ['desktop','phone']) {
  for(const kind of ['openings','screens','compare','actions']){
    const phone=mode==='phone', full=kind==='screens', states=kind==='actions', before=kind==='compare'||states;
    const list=states?actions:full?designs.slice(0,5):before?designs.filter(([, ,old])=>old):designs;
    const cols=before?2:full?5:4;
    const width=full?(phone?228:333):phone?286:434;
    const pair=before?width*2+6:width;
    const gap=phone?22:26, edge=40, ww=edge*2+cols*pair+(cols-1)*gap;
    const h=phone?Math.round(width*844/390):Math.round(width*900/1440);
    const top=155, buffer=[], text=[];
    let row=top;
    function add(x,y,title,px=19,fill='#f1f0ed',weight='normal'){
      text.push(`<text x="${x}" y="${y}" font-family="Arial" font-weight="${weight}" font-size="${px}" fill="${fill}">${html(title)}</text>`);
    }
    add(edge,44,'PRESTIGE GROUP     /     PRIVATE DESIGN REVIEW     /     20 DEC 2026',16,'#b6bfce');
    const heading=states?'Menus and controls':full?'Five service and group pages':before?'Before and after':'All 31 opening views';
    add(edge,102,heading,43);
    add(ww-edge,96,phone?'Phone':'Desktop',26,'#f1f0ed');
    text[text.length-1]=text.at(-1).replace('<text ','<text text-anchor="end" ');
    for (let i=0;i<list.length;i+=cols) {
      let tallest=0;
      for (const [j,el] of list.slice(i,i+cols).entries()) {
        const [id,caption]=el;
        const left=edge+j*(pair+gap);
        const img=async (file,x)=>{
          const {data,info}=await sharp(resolve(folder,file)).resize(width).png().toBuffer({resolveWithObject:true});
          if (!full && Math.abs(info.height-h)>2) throw Error('Unmatched capture '+file);
          tallest=Math.max(tallest,info.height);
          buffer.push({input:data,left:x,top:row+21});
        };
        add(left,row, number(states?actions.indexOf(el):designs.indexOf(el)),15,'#adb9cc');
        add(left+31,row,caption,phone?17:19);
        if (before) {
          add(left+pair-154,row,'Before   /   After',16,'#c5cddc');
          await img('before/'+mode+'/'+id+'.jpg',left);
        }
        const current=states?'actions/'+mode+'/'+id+'.jpg':(full?'screens/':'openings/')+mode+'/'+id+'.webp';
        await img(current,left+(before?width+6:0));
      }
      row+=tallest+77;
    }
    const height=row-14;
    buffer.push({input:Buffer.from(`<svg width="${ww}" height="${height}" xmlns="http://www.w3.org/2000/svg">${text.join('')}</svg>`),left:0,top:0});
    const name=kind+'-'+mode+'.jpg';
    await sharp({create:{width:ww,height,channels:3,background:'#151d29'}}).composite(buffer).jpeg({quality:91,chromaSubsampling:'4:4:4'}).toFile(resolve(output,name));
    console.log(name,ww,height);
  }
}
