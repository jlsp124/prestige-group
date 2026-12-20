import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

const input = 'cook/checkpoints/local/water/'
const output = 'public/water/'
await mkdir(output,{recursive:true})
for (const width of [580,1000,1620]) {
  await sharp(input+'poster.png').resize(width).webp({quality:88,effort:6}).toFile(output+'impact-'+width+'.webp')
}
if (process.env.FFMPEG) {
  const job = spawnSync(process.env.FFMPEG,[
    '-y','-loglevel','error','-framerate','30','-i',input+'drop-%03d.png','-vf','scale=780:-2:flags=lanczos',
    '-c:v','libx264','-crf','22','-preset','slow','-pix_fmt','yuv420p','-an','-movflags','+faststart',output+'impact.mp4'
  ],{stdio:'inherit'})
  if (job.status!==0) throw new Error('Check the path to FFmpeg and the frame sequence.')
}
