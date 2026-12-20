import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

const root='cook/checkpoints/local/identity/'
const plain={ background:'#070a10' }
const base='public/optics/'
await mkdir(base,{recursive:true})
sharp.concurrency(3)

if (process.argv.includes('stills')) {
  for (const width of [588,840,1260]) {
    const shot=await sharp(root+'face.png').flatten(plain).resize(width)
      .webp({quality:92,effort:6}).toFile(base+'shield-'+width+'.webp')
    console.log('cover',width,shot.size)
  }
}
if (process.argv.includes('turn')) {
  if (!process.env.FFMPEG) throw new Error('Set FFMPEG to the path of the local encoder.')
  for (let n=0;n<41;n++) {
    const id=String(n).padStart(3,'0')
    await sharp(root+'turn-'+id+'.png').flatten(plain).png().toFile(root+'navy-'+id+'.png')
  }
  const job=spawnSync(process.env.FFMPEG,[
    '-y','-v','error','-framerate','30','-i',root+'navy-%03d.png','-an','-c:v','libx264',
    '-g','3','-bf','0','-crf','21','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',base+'shield.mp4'
  ],{stdio:'inherit'})
  if(job.status!==0) throw new Error('Check the film sequence and encoder path.')
}
