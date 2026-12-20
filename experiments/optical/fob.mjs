// Start the local Astro dev server first. The two static fallback poses
// come from the same WebGL mesh, lights and surface print as the live page.
import {chromium} from 'playwright'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'

const base=new URL(process.argv[2] ?? 'http://127.0.0.1:4321/')
if (!['127.0.0.1','localhost'].includes(base.hostname)) throw Error('Use a local preview.')
const browser=await chromium.launch(process.platform==='win32'?{channel:'chrome'}:{})
try {
  const page=await browser.newPage({reducedMotion:'reduce'})
  await page.route('**/*',route=>new URL(route.request().url()).origin===base.origin?route.continue():route.abort())
  // Wait for Vite to finish its first dependency pass.
  await page.goto(base.href,{waitUntil:'networkidle'})
  const captures=await page.evaluate(async()=>{
    const {createFob}=await import('/src/scripts/fob-render.ts')
    await document.fonts.load('490 107px Onest')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1320
    const draw=createFob(canvas)
    if(!draw) throw Error('This render requires WebGL2.')
    return [0,Math.PI].map(y=>{
      draw(0,.29+y,-.068)
      return canvas.toDataURL()
    })
  })
  await mkdir('public/optics',{recursive:true})
  for(const [i,data] of captures.entries()) {
    await sharp(Buffer.from(data.split(',')[1],'base64')).resize(880)
      .webp({quality:92,alphaQuality:100,effort:6})
      .toFile('public/optics/key'+(i?'-back':'')+'.webp')
  }
} finally { await browser.close() }
