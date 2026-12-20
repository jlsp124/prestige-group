// Assemble the optional HQ capture locally at its original speed. No interpolation,
// pauses, music or customer recordings. Run after FILM_FORMAT=jpeg walkthrough.
import { readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { lab, save } from './preview-audit.mjs';

const edition = process.argv[2] || 'final';
if (!/^[a-z0-9-]+$/.test(edition)) throw Error('Expected simple local name');
const root = resolve(lab,'review',edition,'films');
const json = async name => JSON.parse(await readFile(resolve(root,name+'.json'),'utf8'));
const ffmpeg = process.env.FFMPEG || 'ffmpeg';

for (const label of ['desktop','phone']) {
  const {end,events,errors,width,height} = await json(label);
  if (errors.length || events.at(-1)?.what !== 'Return to Prestige Group') throw Error('Incomplete walkthrough');
  const raw = await json(label+'/times');
  if (raw.some(r=>!/^\d+\.jpg$/.test(r.name) || !Number.isSafeInteger(r.t))) throw Error('Invalid local frame');
  // Parallel JPEG encoding occasionally delivers two scroll frames in reverse.
  const ordered = [...raw].sort((a,b)=>a.t-b.t);
  const frames = ordered.filter((frame,i)=>frame.t!==ordered[i+1]?.t);
  const file = frame => resolve(root,label,frame.name);
  // Only a completely blank white browser surface preceding the first paint.
  while (frames.length>1) {
    const stats = await sharp(file(frames[0])).stats();
    if (stats.channels.some(c=>c.min < 252)) break;
    frames.shift();
  }
  const first = frames[0].t;
  const image = await sharp(file(frames[0])).metadata();
  const dpr = label==='desktop' ? 1 : 2;
  if (image.width!==width*dpr || image.height!==height*dpr) throw Error('Check browser pixel density');
  // Match the millisecond clock. The default image time base would round
  // each change to a multiple of 40 ms, including the 60 fps scroll.
  const entry = name => "file '"+name+"'\noption framerate 1000";
  const lines = frames.map(({name,t},i)=>entry(name)+"\nduration "+Math.max(.001,((frames[i+1]?.t??end)-t)*.001).toFixed(3));
  const input = resolve(root,label,'frames.txt');
  const output = resolve(root,label+'.mp4');
  await writeFile(input,lines.join('\n')+"\n"+entry(frames.at(-1).name)+"\n");
  const proc = spawnSync(ffmpeg,[
    '-hide_banner','-loglevel','error','-nostdin','-y','-f','concat','-safe','0','-i',input,
    '-vf','fps=60:round=near,scale=iw:ih:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1',
    // Clamp to captured wall time. Otherwise a muxer can extend the last hold twice.
    '-frames:v',String(Math.round((end-first)*60/1000)),
    '-an','-c:v','libx264','-threads','6','-preset','medium','-crf','17','-g','120',
    '-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-movflags','+faststart',
    '-metadata','title=Prestige Group | '+label+' walkthrough',output
  ],{stdio:'inherit',windowsHide:true});
  if (proc.error) throw proc.error;
  if (proc.status!==0) throw Error('Local video encoding failed');
  const summary = {
    width:image.width,height:image.height,first,milliseconds:end-first,
    bytes:(await stat(output)).size,frames:frames.length,omitted:raw.length-frames.length,
    outOfOrder:raw.filter((r,i)=>r.t<raw[i-1]?.t).length,
    chapters:events.map(({t,what,page})=>({ms:Math.max(0,t-first),what,page}))
  };
  await save(resolve(root,label+'-film.json'),summary);
  console.log(label,summary.width,summary.height,summary.milliseconds,summary.bytes,summary.omitted,summary.outOfOrder);
}
