// Render local-only 1200 × 630 social images. Re-run if the wordmark or title lines change.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { shareLines } from '../../src/content/shares.ts';

const output = 'public/share';
await mkdir(output, {recursive:true});
const asset = async (file, type) => 'data:'+type+';base64,'+(await readFile('public/'+file)).toString('base64');
const face = await asset('fonts/geist.woff2','font/woff2');
const backdrop = await asset('images/valley-1920.avif','image/avif');

const browser = await chromium.launch({
  channel:process.platform==='win32' && !process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,
  executablePath:process.env.PRESTIGE_TEST_BROWSER,
});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:2});
  await page.route('**/*', route=>route.abort());
  for(const [key, lines] of Object.entries(shareLines)){
    await page.setContent(`<!doctype html><html lang="en-CA"><style>
      @font-face{font-family:Geist;font-weight:100 900;src:url(${face})}
      body{margin:0;background:#07090d;color:#faf9f6;font:435 80px/1.062 Geist;letter-spacing:-.044em}
      header{display:flex;align-items:center;position:absolute;top:69px;left:63px;font:675 34px/1.1 Geist;letter-spacing:-.055em;gap:13px}
      main{position:absolute;left:66px;top:251px;font-size:${Math.max(...lines.map(l=>l.length))>13?76:93}px}
      main span{display:block;width:max-content}
      .photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      body::after{content:'';position:absolute;inset:0;background:linear-gradient(85deg,#050811ef,#060811a0 43%,transparent 88%)}
      header,main{z-index:1}
      </style><body>
      <img class="photo" src="${backdrop}" alt="">
      <header><span>Prestige <span style="font-weight:405;letter-spacing:-.042em">Group</span></span></header>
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
