import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const root = 'cook/checkpoints/local/relief/'
await mkdir('public/dials',{recursive:true})
for (const name of ['key','wrench']) {
  for (const finish of ['','-lit']) {
    await sharp(root+name+finish+'.png').resize(352)
      .webp({quality:92,effort:6}).toFile('public/dials/'+name+finish+'.webp')
  }
}
