// Render local-only 1200 × 630 social images. Re-run if the wordmark or title lines change.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { shareLines } from '../../src/content/shares.ts';

const output = 'public/share';
await mkdir(output, {recursive:true});
const asset = async (file, type) => 'data:'+type+';base64,'+(await readFile('public/'+file)).toString('base64');
const face = await asset('fonts/onest.woff2','font/woff2');
const mark = await asset('shield.svg','image/svg+xml');
const arch = await asset('glass/arches-1920.avif','image/avif');
const end = await asset('glass/return-1440.webp','image/webp');
await sharp('public/shield.svg',{density:720}).resize(420,460).png().toFile(output+'/shield.png');

const browser = await chromium.launch({
  channel:process.platform==='win32' && !process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,
  executablePath:process.env.PRESTIGE_TEST_BROWSER,
});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:2});
  await page.route('**/*', route=>route.abort());
  for(const [key, lines] of Object.entries(shareLines)){
    const alternate = ['safety','locations','support'].includes(key);
    await page.setContent(`<!doctype html><html lang="en-CA"><style>
      @font-face{font-family:Onest;font-weight:100 900;src:url(${face})}
      body{margin:0;background:#070a10;color:#f7f6f3;font:440 80px/1.052 Onest;letter-spacing:-.048em}
      header{display:flex;align-items:center;position:absolute;top:69px;left:63px;font:565 34px/1.1 Onest;letter-spacing:-.037em;gap:13px}
      header img{width:54px;filter:drop-shadow(0 0 1px #f6faff)}
      main{position:absolute;left:66px;top:251px;font-size:${Math.max(...lines.map(l=>l.length))>13?76:93}px}
      main span{display:block;width:max-content}
      .photo{position:absolute;right:-85px;top:-52px;width:790px;height:790px;object-fit:cover;mask-image:linear-gradient(90deg,transparent 1%,#0002 19%,#000 52%)}
      .return{right:-104px;top:0;height:100%;object-position:18% 42%;width:854px}
      </style><body>
      <img class="photo${alternate?' return':''}" src="${alternate?end:arch}" alt="">
      <header><img src="${mark}" alt="">Prestige Group</header>
      <main>${lines.map(line=>'<span>'+line.replaceAll('&','&amp;')+'</span>').join('')}</main>
      </body></html>`);
    const extent=await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all(Array.from(document.images,img=>img.decode()));
      return Math.round(document.querySelector('main').getBoundingClientRect().right);
    });
    if(extent>740)throw new Error('Unexpected title width in '+key);
    const info=await sharp(await page.screenshot()).resize(1200).jpeg({quality:91,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(output+'/'+key+'.jpg');
    console.log(key,extent,info.size);
  }
} finally { await browser.close(); }
