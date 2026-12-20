// Run after staging the unmodified Fontsource files described in README.md.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';

const families = [
  'instrument-sans', 'geist', 'manrope', 'onest', 'ibm-plex-sans', 'dm-sans',
  'hanken-grotesk', 'schibsted-grotesk', 'figtree', 'albert-sans', 'plus-jakarta-sans',
];
const dir = 'cook/checkpoints/local/type';
await mkdir(dir, { recursive: true });
await mkdir('docs/optical/studies', { recursive: true });
const shield = await readFile('experiments/infrared/retired/review-mark.svg', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ deviceScaleFactor: 2 });
const table = [];
try {
  for (const id of families) {
    const root = 'references/captures/faces/' + id;
    const file = await readFile(root + '/files/' + id + '-latin-wght-normal.woff2');
    const {family,variable} = JSON.parse(await readFile(root + '/metadata.json', 'utf8'));
    const trial = { id, family, bytes: file.length };
    for (const width of [990, 390]) {
      await page.setViewportSize({ width, height: 380 });
      await page.setContent(`<!doctype html><html lang="en-CA"><meta charset="utf-8"><title>Type comparison</title><style>
      @font-face{font-family:Trial;src:url('data:font/woff2;base64,${file.toString('base64')}') format('woff2');font-weight:${variable.wght.min} ${variable.wght.max}}
      *{box-sizing:border-box;margin:0}
      body{background:#090c13;color:#f6f5f1;font:400 18px/1.44 Trial,sans-serif}
      header,nav,footer,div{display:flex;gap:24px;align-items:center}
      header,footer{justify-content:space-between;padding:22px 30px}
      header{font-size:16px;border-bottom:1px solid #343843}
      div{font-size:24px;gap:9px;font-weight:570;letter-spacing:-.035em}svg{width:32px;height:35px}
      main{padding:26px 30px;display:grid;grid-template-columns:1fr 320px;gap:26px;align-items:center}
      h1,h2{font-weight:450;letter-spacing:-.047em;font-size:77px;line-height:1.035}
      h2{font-size:32px;line-height:1.11;letter-spacing:-.03em;margin-bottom:16px;font-weight:540}
      p{color:#c7cbd5} b{font-weight:650;color:#fff}
      span{display:inline-block;border-radius:42px;padding:13px 22px;font-size:16px;line-height:1.4;font-weight:570;color:#0c0e12;background:#f4f3ee;margin-top:20px}
      footer{background:#e8e8e6;color:#0d1017;font-size:16px}footer strong{font-size:22px;font-weight:510;letter-spacing:-.01em}
      @media(max-width:700px){header,main,footer{padding:16px 20px}header{gap:10px}nav i{display:none}main{display:block}div{font-size:21px}
      h1{font-size:48px}span{margin-top:15px;padding:9px 16px}aside{margin-top:18px}h2{font-size:23px;margin-bottom:6px}
      footer{font-size:14px}footer strong{font-size:17px}footer em{display:none}p{font-size:16px}}
      </style><header><div>${shield}Prestige Group</div><nav><i style="font-style:normal">Services　　　 Our companies　　　 Contact</i>Support</nav></header>
      <main><section><h1>Security and<br>live answering</h1><span>Explore services</span></section>
      <aside><h2>Alarm and video monitoring</h2><p><b>A tenant calls</b><br>The office is closed. A tenant calls the building manager’s usual number to report water coming through the ceiling.</p></aside></main>
      <footer><strong>${family}</strong> <em style="font-style:normal">Prestige Monitoring Station</em> 250-374-0916</footer></html>`);
      await page.evaluate(() => document.fonts.ready);
      trial[width] = await page.evaluate(() => {
        const h = document.querySelector('h1'), p = document.querySelector('p');
        const range = document.createRange();
        range.selectNodeContents(h.lastChild);
        const lines = el => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
        return {face:document.fonts.check('450 40px Trial'), headlineLines:lines(h), lastWidth:Math.round(range.getBoundingClientRect().width), bodyLines:lines(p), overflow:document.documentElement.scrollWidth - innerWidth};
      });
      const capture = await page.screenshot({fullPage:true});
      await sharp(capture).resize(width).png().toFile(dir + '/' + id + '-' + width + '.png');
    }
    table.push(trial);
  }
} finally { await browser.close(); }
await writeFile(dir+'/data.json',JSON.stringify(table,null,2));
for (let i = 0; i < families.length; i+=4) {
  const layers = [];
  let top = 0;
  for (const id of families.slice(i,i+4)) {
    const a = dir+'/'+id+'-990.png', b=dir+'/'+id+'-390.png';
    const height=Math.max((await sharp(a).metadata()).height,(await sharp(b).metadata()).height);
    layers.push({input:a,left:0,top},{input:b,left:1002,top});
    top+=height+12;
  }
  await sharp({create:{width:1392,height:top-12,channels:3,background:'#333947'}})
    .composite(layers).webp({quality:89}).toFile('docs/optical/studies/type-'+(1+i/4)+'.webp');
}
console.table(table.map(f=>[f.id,f.bytes,f[990].lastWidth,f[390].lastWidth,f[390].bodyLines,f[390].headlineLines]));
