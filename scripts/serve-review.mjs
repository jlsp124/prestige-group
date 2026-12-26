// Private loopback comparison tool. Never serve the project root.
// The local reference crops remain under ignored references/captures.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.webp':'image/webp', '.jpg':'image/jpeg', '.mp4':'video/mp4',
  '.svg':'image/svg+xml', '.woff2':'font/woff2'
};
const host = '127.0.0.1:4322';
const publicFiles = ['/public/fonts/geist.woff2','/public/fonts/manrope.woff2','/public/wordmark.svg'];
const files = /^\/docs\/optical\/(?:(?:index|motion)\.html|(?:motion|review)\.css|(?:motion|review|review-data|studies)\.js|(?:screens|openings)\/(?:desktop|phone)\/[a-z0-9-]+\.webp|(?:before|actions)\/(?:desktop|phone)\/[a-z0-9-]+\.jpg|sheets\/[a-z0-9-]+\.jpg|(?:gestures|films)\/[a-z0-9-]+\.mp4|revisions\/[a-z0-9-]+\.webp)$/;
const reference = /^\/references\/captures\/encore\/clips\/[a-z0-9-]+\.mp4$/;
const server = createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
  if(req.headers.host!==host) return res.writeHead(400).end();
  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  const path = req.url.split('?')[0];
  if(['/', '/docs/optical/', '/motion.html'].includes(path)){
    const dest = path === '/motion.html' ? 'motion' : 'index';
    return res.writeHead(302,{Location:'/docs/optical/'+dest+'.html'}).end();
  }
  if(!(publicFiles.includes(path)||files.test(path)||reference.test(path)))return res.writeHead(404).end();
  const file = fileURLToPath(new URL('..'+path,import.meta.url));
  const info = statSync(file,{throwIfNoEntry:false});
  if(!info?.isFile())return res.writeHead(404).end();
  const headers = {'Content-Type':types[extname(file)],'Content-Length':info.size};
  const opts = {};
  let status = 200;
  if(file.endsWith('.mp4')){
    headers['Accept-Ranges']='bytes';
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){
      opts.start = Number(range[1]);
      opts.end = Math.min(info.size-1, Number(range[2]||info.size-1));
      if(opts.start>opts.end)return res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end();
      status=206;
      headers['Content-Range']='bytes '+opts.start+'-'+opts.end+'/'+info.size;
      headers['Content-Length']=opts.end-opts.start+1;
    }
  }
  res.writeHead(status,headers);
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(file,opts);
  res.on('close',()=>stream.destroy());
  stream.on('error',err=>res.destroy(err)).pipe(res);
});
server.listen(4322,'127.0.0.1',()=>console.log('Private review on http://'+host+'/docs/optical/motion.html'));
